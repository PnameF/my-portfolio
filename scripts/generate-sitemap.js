const fs = require("fs");
const path = require("path");

const { loadEnvConfig } = require("@next/env");

loadEnvConfig(process.cwd());

const BASE_URL = "https://www.patcharadol-portfolio.com";

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// dd/mm/yyyy -> yyyy-mm-dd
function toIsoDate(date) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(date ?? "").trim());
  if (!match) return undefined;
  const [, d, m, y] = match;
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

function cleanTitle(title) {
  return String(title).split("|").map((p) => p.trim()).filter(Boolean).join(" | ");
}

async function generateSitemap() {
  try {
    console.log("Generating sitemap...");

    const response = await fetch(
      `${process.env.BACKEND_API_URL}/api/projects`,
      {
        headers: {
          Authorization: `Bearer ${process.env.BACKEND_API_KEY}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        `Backend returned ${response.status} ${response.statusText}`
      );
    }

    const result = await response.json();

    const projects = Array.isArray(result)
      ? result
      : result.data ?? [];

    console.log(`Found ${projects.length} projects`);

    // Static pages
    const urls = [
      {
        // / ถูก redirect ไป /home จึงใส่ /home (หน้าที่ canonical ชี้ไป)
        loc: `${BASE_URL}/home`,
        priority: "1.0",
        changefreq: "monthly",
      },
      {
        loc: `${BASE_URL}/projects`,
        priority: "0.9",
        changefreq: "weekly",
      },
      {
        loc: `${BASE_URL}/about`,
        priority: "0.8",
        changefreq: "monthly",
      },
      {
        loc: `${BASE_URL}/contact`,
        priority: "0.8",
        changefreq: "monthly",
      },
      {
        loc: `${BASE_URL}/privacy-policy`,
        priority: "0.3",
        changefreq: "yearly",
      },

      // Dynamic project pages
      ...projects
        .filter((project) => project?.slug)
        .map((project) => ({
          loc: `${BASE_URL}/projects/${encodeURIComponent(project.slug)}`,
          lastmod: toIsoDate(project.date),
          image: project.thumbnail,
          title: project.title,
          priority: "0.8",
          changefreq: "monthly",
        })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    ({ loc, lastmod, image, title, priority, changefreq }) => `  <url>
    <loc>${escapeXml(loc)}</loc>${lastmod ? `
    <lastmod>${lastmod}</lastmod>` : ""}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>${image ? `
    <image:image>
      <image:loc>${escapeXml(image)}</image:loc>${title ? `
      <image:title>${escapeXml(cleanTitle(title))}</image:title>` : ""}
    </image:image>` : ""}
  </url>`
  )
  .join("\n")}
</urlset>
`;

    const outputPath = path.join(
      process.cwd(),
      "public",
      "sitemap.xml"
    );

    fs.writeFileSync(outputPath, xml, "utf8");

    console.log(`Sitemap generated: ${outputPath}`);
    console.log(`Total URLs: ${urls.length}`);
  } catch (error) {
    console.error("Sitemap generation failed:");
    console.error(error);

    process.exit(1);
  }
}

generateSitemap();