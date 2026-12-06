import HomeClient from "../HomeClient";
import JsonLd from "../../components/JsonLd";
import { getHomeland, getProjectsByIds } from "../lib/data";
import { HOME_PROJECT_IDS } from "../lib/homeConfig";
import { baseKeywords, pageOpenGraph, PERSON_ID, SITE_URL, WEBSITE_ID } from "../lib/seo";

const description =
  "Patcharadol Soimanee (พัชรดล สร้อยมะณี) is a freelance graphic designer, motion designer, 3D modeler and web developer based in Bangkok, Thailand. Explore selected projects, skills and showreel.";

// หน้าแรกจริงอยู่ที่ /home (/ ถูก redirect มาที่นี่)
export const metadata = {
  title: {
    absolute:
      "Patcharadol Soimanee | Graphic Designer, Motion Designer, 3D & Web Developer",
  },
  description,
  keywords: [
    ...baseKeywords,
    "Graphic Designer",
    "Motion Designer",
    "3D Modeler",
    "Web Developer",
    "Freelance",
    "ฟรีแลนซ์",
    "กราฟิกดีไซเนอร์",
    "Bangkok",
  ],
  alternates: {
    canonical: "/home",
  },
  openGraph: pageOpenGraph({
    title: "Patcharadol Soimanee | Portfolio",
    description,
    url: "/home",
  }),
};

export default async function Home() {
  const [projects, homedata] = await Promise.all([
    getProjectsByIds(HOME_PROJECT_IDS),
    getHomeland(),
  ]);

  return (
    <>
      <JsonLd
        data={{
          "@type": "ProfilePage",
          "@id": `${SITE_URL}/home#webpage`,
          url: `${SITE_URL}/home`,
          name: "Patcharadol Soimanee | Portfolio",
          description,
          isPartOf: { "@id": WEBSITE_ID },
          mainEntity: { "@id": PERSON_ID },
        }}
      />
      <HomeClient initialProjects={projects} initialHomedata={homedata} />
    </>
  );
}
