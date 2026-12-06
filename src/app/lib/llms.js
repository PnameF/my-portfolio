// สร้างเนื้อหา llms.txt (มาตรฐาน https://llmstxt.org) ให้ AI อ่านสรุปเว็บได้ง่าย
import { getAbout, getAllProjects, cleanTitle } from "./data";
import { SITE_URL, SOCIAL_LINKS, personSchema } from "./seo";

const oneLine = (text) => String(text ?? "").replace(/\s+/g, " ").trim();

function intro() {
  return [
    "# Patcharadol Soimanee (พัชรดล สร้อยมะณี) — Portfolio",
    "",
    `> ${personSchema.description} This site showcases graphic design, motion graphics, 3D modeling, branding, LINE sticker and web development projects, and is the official place to hire Patcharadol for freelance work.`,
    "",
    "- Name: Patcharadol Soimanee (Thai: พัชรดล สร้อยมะณี)",
    `- Roles: ${personSchema.jobTitle.join(", ")}`,
    "- Location: Bangkok, Thailand",
    "- Available for: freelance projects",
    "- Email: patcharadol.soimanee@gmail.com",
    `- Tools: ${personSchema.knowsAbout.filter((s) => /Adobe|Blender|Maya|Procreate/.test(s)).join(", ")}`,
    "",
  ];
}

function pages() {
  return [
    "## Pages",
    "",
    `- [Home](${SITE_URL}/home): Introduction, showreel, skills and featured projects`,
    `- [Projects](${SITE_URL}/projects): Full list of portfolio projects, filterable by category and skill`,
    `- [About](${SITE_URL}/about): Biography, work experience, skills and certificates`,
    `- [Contact](${SITE_URL}/contact): Contact form, email and social links for hiring`,
    "",
  ];
}

function profiles() {
  return ["## Profiles", "", ...SOCIAL_LINKS.map((url) => `- ${url}`), ""];
}

function projectLine(project, maxLength) {
  const parts = [`[${cleanTitle(project.title)}](${SITE_URL}/projects/${project.slug})`];
  const meta = [...(project.tags ?? []), ...(project.skills ?? [])].join(", ");
  let description = oneLine(project.description);
  if (maxLength && description.length > maxLength) {
    description = `${description.slice(0, maxLength - 1).trimEnd()}…`;
  }
  const detail = [meta && `(${meta})`, description].filter(Boolean).join(" ");
  return `- ${parts[0]}${detail ? `: ${detail}` : ""}`;
}

export async function buildLlmsTxt() {
  const projects = (await getAllProjects()).filter((p) => p?.slug);

  return [
    ...intro(),
    ...pages(),
    "## Projects",
    "",
    ...projects.map((p) => projectLine(p, 200)),
    "",
    ...profiles(),
    "## Optional",
    "",
    `- [Full content for LLMs](${SITE_URL}/llms-full.txt): Complete project descriptions, work experience and certificates`,
    `- [Privacy Policy](${SITE_URL}/privacy-policy)`,
    "",
  ].join("\n");
}

export async function buildLlmsFullTxt() {
  const [projects, about] = await Promise.all([getAllProjects(), getAbout()]);

  const lines = [...intro(), ...pages(), ...profiles()];

  const experiences = Array.isArray(about?.experiences) ? about.experiences : [];
  if (experiences.length) {
    lines.push("## Work experience", "");
    for (const exp of experiences) {
      lines.push(
        `### ${oneLine(exp.position)} — ${oneLine(exp.title)} (${oneLine(exp.years)})`,
        "",
        oneLine(exp.details),
        ""
      );
    }
  }

  const skills = Array.isArray(about?.skills) ? about.skills : [];
  if (skills.length) {
    lines.push("## Software skills", "", skills.map((s) => s.Sname).filter(Boolean).join(", "), "");
  }

  const certificates = Array.isArray(about?.certificates) ? about.certificates : [];
  if (certificates.length) {
    lines.push("## Certificates", "");
    for (const cert of certificates) {
      lines.push(`- ${oneLine(cert.title)}${cert.description ? `: ${oneLine(cert.description)}` : ""}`);
    }
    lines.push("");
  }

  lines.push("## Projects", "");
  for (const project of projects.filter((p) => p?.slug)) {
    const tags = [...(project.tags ?? [])].join(", ");
    const skillList = [...(project.skills ?? [])].join(", ");
    lines.push(
      `### ${cleanTitle(project.title)}`,
      "",
      `- URL: ${SITE_URL}/projects/${project.slug}`,
      ...(project.date ? [`- Date: ${project.date}`] : []),
      ...(tags ? [`- Category: ${tags}`] : []),
      ...(skillList ? [`- Tools: ${skillList}`] : []),
      "",
      oneLine(project.description),
      ""
    );
  }

  return lines.join("\n");
}

export function textResponse(body) {
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
