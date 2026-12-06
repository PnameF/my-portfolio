// อ่านขนาดจริง (กว้าง x สูง) ของรูปจาก header ของไฟล์ ฝั่ง server
// เพื่อจองพื้นที่ skeleton ให้ตรง aspect-ratio รูปจริงก่อนรูปโหลดเสร็จ (ไม่ให้หน้ากระตุก)
// โหลดแค่ส่วนต้นของไฟล์ (Range) และ cache ไว้ 30 วัน

// บาง JPEG มี metadata (ICC/EXIF/XMP) ยาว ข้อมูลขนาดอยู่ลึก จึงลองอ่านเพิ่มถ้ารอบแรกไม่เจอ
const PROBE_STEPS = [128 * 1024, 1024 * 1024];
const memoryCache = new Map();

function readPng(b) {
  // 89 50 4E 47 ... IHDR: width @16, height @20
  if (b.length >= 24 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) {
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  return null;
}

function readGif(b) {
  if (b.length >= 10 && b.toString("ascii", 0, 3) === "GIF") {
    return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
  }
  return null;
}

function readWebp(b) {
  if (b.length < 30 || b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WEBP") {
    return null;
  }
  const chunk = b.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  }
  if (chunk === "VP8 ") {
    return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  }
  if (chunk === "VP8L") {
    const bits = b.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}

function readJpeg(b) {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;

  let offset = 2;
  while (offset + 9 < b.length) {
    if (b[offset] !== 0xff) {
      offset++;
      continue;
    }
    const marker = b[offset + 1];
    // SOF0..SOF15 ยกเว้น DHT(C4), JPG(C8), DAC(CC)
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: b.readUInt16BE(offset + 5), width: b.readUInt16BE(offset + 7) };
    }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0xff) {
      offset += marker === 0xff ? 1 : 2;
      continue;
    }
    offset += 2 + b.readUInt16BE(offset + 2);
  }
  return null;
}

// EXIF orientation 5-8 = รูปหมุน 90° (เบราว์เซอร์จะหมุนให้ ต้องสลับกว้าง/สูง)
function jpegIsRotated(b) {
  const exif = b.indexOf("Exif\0\0", 0, "latin1");
  if (exif < 0 || exif > 64 * 1024) return false;
  const tiff = exif + 6;
  if (tiff + 8 > b.length) return false;
  const le = b.toString("ascii", tiff, tiff + 2) === "II";
  const u16 = (o) => (le ? b.readUInt16LE(o) : b.readUInt16BE(o));
  const u32 = (o) => (le ? b.readUInt32LE(o) : b.readUInt32BE(o));
  const ifd = tiff + u32(tiff + 4);
  if (ifd + 2 > b.length) return false;
  const count = u16(ifd);
  for (let i = 0; i < count; i++) {
    const entry = ifd + 2 + i * 12;
    if (entry + 10 > b.length) return false;
    if (u16(entry) === 0x0112) return u16(entry + 8) >= 5;
  }
  return false;
}

export function readImageSize(buffer) {
  const size = readPng(buffer) || readGif(buffer) || readWebp(buffer) || readJpeg(buffer);
  if (!size || !size.width || !size.height) return null;
  if (readJpeg(buffer) && jpegIsRotated(buffer)) {
    return { width: size.height, height: size.width };
  }
  return size;
}

async function probe(url) {
  try {
    for (const bytes of PROBE_STEPS) {
      const response = await fetch(url, {
        headers: { Range: `bytes=0-${bytes - 1}` },
        next: { revalidate: 60 * 60 * 24 * 30 },
      });
      if (!response.ok) return null;

      const buffer = Buffer.from(await response.arrayBuffer());
      const size = readImageSize(buffer);
      // เจอขนาด หรืออ่านครบทั้งไฟล์แล้วก็หยุด
      if (size || buffer.length < bytes) return size;
    }
    return null;
  } catch (error) {
    console.error("Image size probe failed:", url, error?.message);
    return null;
  }
}

// คืนค่า { width, height } หรือ null ถ้าอ่านไม่ได้ (component จะใช้สัดส่วนสำรองแทน)
export function getImageSize(url) {
  if (typeof url !== "string" || !/^https?:\/\//.test(url)) {
    return Promise.resolve(null);
  }
  if (!memoryCache.has(url)) {
    memoryCache.set(url, probe(url));
  }
  return memoryCache.get(url);
}

// ---------------------------------------------------------------------------
// เติมขนาดรูปลงในข้อมูลจาก backend
// ---------------------------------------------------------------------------

export async function withProjectImageSizes(project) {
  if (!project) return project;

  const sections = Array.isArray(project.section) ? project.section : [];

  const [thumbnailSize, sizedSections] = await Promise.all([
    getImageSize(project.thumbnail),
    Promise.all(
      sections.map(async (section) => {
        if (section?.type !== "gallery" || !Array.isArray(section.images)) {
          return section;
        }
        const images = await Promise.all(
          section.images.map(async (image) => ({
            ...image,
            size: await getImageSize(image?.src),
          }))
        );
        return { ...section, images };
      })
    ),
  ]);

  return { ...project, thumbnailSize, section: sizedSections };
}

export async function withAboutImageSizes(about) {
  if (!about) return about;

  const experiences = Array.isArray(about.experiences) ? about.experiences : [];
  const certificates = Array.isArray(about.certificates) ? about.certificates : [];

  const [sizedExperiences, sizedCertificates] = await Promise.all([
    Promise.all(
      experiences.map(async (exp) => ({
        ...exp,
        imgSizes: await Promise.all((exp.img ?? []).map(getImageSize)),
      }))
    ),
    Promise.all(
      certificates.map(async (cert) => ({
        ...cert,
        imgSize: await getImageSize(cert.img),
      }))
    ),
  ]);

  return { ...about, experiences: sizedExperiences, certificates: sizedCertificates };
}
