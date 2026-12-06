// ดึงข้อมูลจาก backend ฝั่ง server เพื่อให้ HTML ที่ส่งออกไปมีเนื้อหาจริง
// (Googlebot และ AI crawler อย่าง GPTBot / ClaudeBot / PerplexityBot อ่านเนื้อหาจาก HTML นี้)
import { backendFetch } from "./backend";

const DAY = 86400;

async function getJson(endpoint, options = {}) {
  try {
    const response = await backendFetch(endpoint, {
      next: { revalidate: DAY },
      ...options,
    });

    if (!response.ok) {
      console.error(`Backend ${endpoint} returned ${response.status}`);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error(`Backend ${endpoint} failed:`, error);
    return null;
  }
}

export async function getAllProjects() {
  const result = await getJson("/api/projects");
  const projects = Array.isArray(result) ? result : result?.data;
  return Array.isArray(projects) ? projects : [];
}

export async function getProjectsByIds(ids) {
  const result = await getJson("/api/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  });
  return Array.isArray(result?.data) ? result.data : [];
}

export async function getAbout() {
  const result = await getJson("/api/about");
  return result?.data ?? null;
}

// คืนค่าทั้งก้อน ({ data: {...} }) ให้ตรงกับที่ HomeClient ใช้อยู่
export async function getHomeland() {
  return getJson("/api/homeland");
}

// วันที่จาก backend อยู่ในรูป dd/mm/yyyy แปลงเป็น ISO (yyyy-mm-dd)
export function toIsoDate(date) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(date ?? "").trim());
  if (!match) return undefined;
  const [, d, m, y] = match;
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

// ชื่อโปรเจกต์มีรูปแบบ "Name  |  Category"
export function cleanTitle(title) {
  return String(title ?? "")
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" | ");
}
