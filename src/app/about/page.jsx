import AboutClient from "./AboutClient";
import JsonLd from "../../components/JsonLd";
import { getAbout } from "../lib/data";
import { withAboutImageSizes } from "../lib/imageSize";
import {
  SEO,
  PERSON_ID,
  SITE_URL,
  WEBSITE_ID,
  breadcrumbSchema,
} from "../lib/seo";

export const metadata = SEO.about;

export default async function AboutPage() {
  // ใส่ขนาดจริงของรูป ให้ skeleton จองพื้นที่ตาม aspect-ratio รูปจริง
  const about = await withAboutImageSizes(await getAbout());

  const certificates = Array.isArray(about?.certificates)
    ? about.certificates
    : [];

  return (
    <>
      <JsonLd
        data={[
          {
            "@type": "AboutPage",
            "@id": `${SITE_URL}/about#webpage`,
            url: `${SITE_URL}/about`,
            name: "About Patcharadol Soimanee",
            description: SEO.about.description,
            isPartOf: { "@id": WEBSITE_ID },
            mainEntity: { "@id": PERSON_ID },
          },
          {
            "@type": "Person",
            "@id": PERSON_ID,
            ...(about?.Profiles?.image && { image: about.Profiles.image }),
            ...(certificates.length > 0 && {
              hasCredential: certificates.map((cert) => ({
                "@type": "EducationalOccupationalCredential",
                name: cert.title,
                ...(cert.description && { description: cert.description }),
              })),
            }),
          },
          breadcrumbSchema([
            { name: "Home", path: "/home" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
      <AboutClient initialData={about} />
    </>
  );
}
