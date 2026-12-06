import { SEO, SITE_URL, WEBSITE_ID, PERSON_ID, breadcrumbSchema } from "../lib/seo";
import { getAllProjects, cleanTitle } from "../lib/data";
import JsonLd from "../../components/JsonLd";
import ProjectsClient from "./ProjectsClient";

export const metadata = SEO.project;

export default async function ProjectsPage({ searchParams }) {
  // อ่าน searchParams ที่นี่เพื่อให้หน้า render บน server พร้อม filter
  // (ไม่งั้น useSearchParams ใน client จะทำให้ HTML แรกว่างเปล่า)
  await searchParams;

  const projects = await getAllProjects();

  return (
    <>
      <JsonLd
        data={[
          {
            "@type": "CollectionPage",
            "@id": `${SITE_URL}/projects#webpage`,
            url: `${SITE_URL}/projects`,
            name: "Projects by Patcharadol Soimanee",
            description: SEO.project.description,
            isPartOf: { "@id": WEBSITE_ID },
            author: { "@id": PERSON_ID },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: projects.length,
              itemListElement: projects
                .filter((project) => project?.slug)
                .map((project, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  url: `${SITE_URL}/projects/${project.slug}`,
                  name: cleanTitle(project.title),
                })),
            },
          },
          breadcrumbSchema([
            { name: "Home", path: "/home" },
            { name: "Projects", path: "/projects" },
          ]),
        ]}
      />
      <ProjectsClient initialProjects={projects} />
    </>
  );
}
