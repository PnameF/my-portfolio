import { notFound } from "next/navigation";
import ProjectClient from "./ProjectClient";
import {backendFetch} from '../../lib/backend';
import { baseKeywords, DEFAULT_OG_IMAGE, PERSON_ID, SITE_URL, WEBSITE_ID, breadcrumbSchema } from '../../lib/seo';
import { cleanTitle, toIsoDate } from '../../lib/data';
import JsonLd from '../../../components/JsonLd';
import { withProjectImageSizes } from '../../lib/imageSize';

function isValidProjectSlug(slug) {
  if (!slug) return false;

  // กัน source map / asset / path แปลก ๆ
  if (
    slug.endsWith(".map") ||
    slug.endsWith(".css") ||
    slug.endsWith(".js") ||
    slug.includes("root-of-the-server") ||
    slug.startsWith("_next")
  ) {
    return false;
  }

  return true;
}

async function getProject(slug) {
  if (!isValidProjectSlug(slug)) {
    return null;
  }

  const response = await backendFetch(
    `/api/projects/${(slug)}`,
    {
      
      next: {
        revalidate: 86400,
      },
    }
  );

  if (response.status === 404 || response.status === 400) {
    return null;
  }

  if (!response.ok) {
    const error = await response.text();

    console.error("Project API Error:", {
      slug,
      status: response.status,
      error,
    });

    return null;
  }

  const result = await response.json();

  return result.data ?? null;
}

// ใช้รายการ tag/skill ทั้งหมดเพื่อแจกสีให้ตรงกับหน้า Projects
async function getAllTagNames() {
  try {
    const response = await backendFetch("/api/projects", {
      next: {
        revalidate: 86400,
      },
    });

    if (!response.ok) {
      return { allTags: [], allSkills: [] };
    }

    const result = await response.json();
    const projects = Array.isArray(result.data) ? result.data : [];

    return {
      allTags: projects.flatMap((p) => Object.values(p.tags || {})),
      allSkills: projects.flatMap((p) => Object.values(p.skills || {})),
    };
  } catch (error) {
    console.error("Projects API Error:", error);
    return { allTags: [], allSkills: [] };
  }
}

function projectDescription(project) {
  if (project.seoDescription) return project.seoDescription;

  const text = String(project.description ?? "").replace(/\s+/g, " ").trim();
  if (!text) return `${cleanTitle(project.title)} — a project by Patcharadol Soimanee.`;

  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text;
}

function projectSchema(project) {
  const url = `${SITE_URL}/projects/${project.slug}`;
  const name = cleanTitle(project.title);
  const date = toIsoDate(project.date);

  return [
    {
      "@type": "CreativeWork",
      "@id": `${url}#work`,
      url,
      name,
      headline: name,
      description: String(project.description ?? "").trim() || undefined,
      image: project.thumbnail || undefined,
      ...(date && { dateCreated: date, datePublished: date }),
      keywords: [...(project.tags ?? []), ...(project.skills ?? [])].join(", ") || undefined,
      genre: project.tags?.length ? project.tags : undefined,
      creator: { "@id": PERSON_ID },
      author: { "@id": PERSON_ID },
      isPartOf: { "@id": WEBSITE_ID },
    },
    breadcrumbSchema([
      { name: "Home", path: "/home" },
      { name: "Projects", path: "/projects" },
      { name, path: `/projects/${project.slug}` },
    ]),
  ];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;

  const project = await getProject(slug);

  if (!project) {
    return {
      title: "Project Not Found",
      description: "The requested project could not be found.",

      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = project.seoTitle || cleanTitle(project.title);
  const description = projectDescription(project);

  // Titles look like "Name | Category", so each part is a keyword too.
  const titleParts =
    project.title?.split("|").map((part) => part.trim()) ?? [];

  const keywords = [
    ...new Set(
      [
        ...titleParts,
        ...(project.tags ?? []),
        ...(project.skills ?? []),
        ...baseKeywords,
      ].filter(Boolean)
    ),
  ];

  const image =
    project.thumbnail ||
    DEFAULT_OG_IMAGE;

  return {
    title,

    description,

    keywords,

    alternates: {
      canonical: `/projects/${project.slug}`,
    },

    openGraph: {
      type: "article",
      title,
      description,

      url: `/projects/${project.slug}`,

      images: [
        {
          url: image,
          alt: project.title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function ProjectPages({ params }) {
  const { slug } = await params;
   if (!isValidProjectSlug(slug)) {
    notFound();}

  const [rawProject, { allTags, allSkills }] = await Promise.all([
    getProject(slug),
    getAllTagNames(),
  ]);

  if (!rawProject) {
    notFound();
  }

  // ใส่ขนาดจริงของรูป ให้ skeleton จองพื้นที่ตาม aspect-ratio รูปจริง
  const project = await withProjectImageSizes(rawProject);

  return (
    <>
    <JsonLd data={projectSchema(project)} />
    <ProjectClient
      product={project}
      allTags={allTags}
      allSkills={allSkills}
    />
    </>
  );
}