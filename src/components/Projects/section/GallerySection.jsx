import SkeletonImage from '../../SkeletonImage'

function hasAspectClass(className) {
  return /(^|\s)([a-z0-9-]+:)*aspect-/.test(className ?? "");
}

export default function GallerySection({ section }) {
  return (
    <section className={`${section.layout} px-15 mx-1 mt-5 py-12`}>
      {section.images?.map((image, index) => (
        // <img
        //   key={index}
        //   src={image}
        //   alt={`${section.title || "Gallery"} ${index + 1}`}
        //   className="w-full rounded-xl object-cover"
        // />
        // ถ้า className จาก backend กำหนด aspect-* ไว้ ใช้กรอบนั้น (ครอปรูป)
        // ถ้าไม่ได้กำหนด ใช้ aspect-ratio ของรูปจริง (เดิมกล่องสูง 0 รูปไม่แสดง)
        hasAspectClass(image.className) ? (
          <div key={index}
            className={`${image.className} rounded-xl overflow-hidden group relative`}>
            <SkeletonImage fill sizes="(max-width: 768px) 100vw, 50vw"
              alt={`${image.title || section.title || "Gallery"} ${index + 1}`}
              src={image.src}
              loading="lazy" />
          </div>
        ) : (
          <SkeletonImage key={index}
            wrapperClassName={`${image.className || ""} rounded-xl group`}
            width={image.size?.width} height={image.size?.height}
            fallbackRatio="1 / 1"
            sizes="(max-width: 768px) 100vw, 50vw"
            alt={`${image.title || section.title || "Gallery"} ${index + 1}`}
            src={image.src}
            loading="lazy" />
        )
      ))}
    </section>
  );
}