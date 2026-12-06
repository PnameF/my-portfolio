// src/lib/seo.js

const siteName = "Patcharadol";
const siteUrl = "https://www.patcharadol-portfolio.com";

export const DEFAULT_OG_IMAGE =
  "https://res.cloudinary.com/dlt9egtdv/image/upload/v1783119848/%E0%B8%9B%E0%B8%81cover_qeeizc.png";

// openGraph ของแต่ละหน้าจะแทนที่ของ layout ทั้งก้อน จึงต้องใส่ค่าพื้นฐานซ้ำ
export function pageOpenGraph({ title, description, url }) {
  return {
    type: "website",
    siteName: "Patcharadol Portfolio",
    locale: "en_US",
    alternateLocale: ["th_TH"],
    title,
    description,
    url,
    images: [{ url: DEFAULT_OG_IMAGE }],
  };
}

// Page keywords replace the root layout's list instead of merging with it,
// so every page repeats the name keywords.
export const baseKeywords = [
  "พัชรดล",
  "สร้อยมะณี",
  "พัชรดล สร้อยมะณี",
  "Patcharadol",
  "Soimanee",
  "Patcharadol Soimanee",
  "Portfolio",
];

const SEO_DESCRIPTIONS = {
  project:
    "Selected projects by Patcharadol Soimanee: graphic design, motion graphics, 3D modeling and web development work.",
  about:
    "About Patcharadol Soimanee, a graphic designer, motion designer, 3D modeler and web developer based in Bangkok, Thailand.",
  contact:
    "Contact Patcharadol Soimanee for freelance graphic design, motion graphics, 3D modeling and web development projects.",
};

export const SEO = {

  project: {
    title: "Projects",
    description: SEO_DESCRIPTIONS.project,
    keywords: [
      ...baseKeywords,
      "Projects",
      "ผลงาน",
      "Graphic Design",
      "Motion Graphic",
      "3D Modeling",
      "Web Development",
      "Line Sticker",
      "UI/UX",
    ],

    alternates: {
      canonical: "/projects",
    },

    openGraph: pageOpenGraph({
      title: "Projects | Patcharadol",
      description: SEO_DESCRIPTIONS.project,
      url: "/projects",
    }),
  },

  about: {
    title: "About",
    description: SEO_DESCRIPTIONS.about,
    keywords: [
      ...baseKeywords,
      "About",
      "ประวัติ",
      "Resume",
      "Experience",
      "Certificates",
      "Graphic Designer",
      "Motion Designer",
      "3D Modeler",
      "Web Developer",
      "Bangkok",
    ],

    alternates: {
      canonical: "/about",
    },

    openGraph: pageOpenGraph({
      title: "About | Patcharadol",
      description: SEO_DESCRIPTIONS.about,
      url: "/about",
    }),
  },
  contact: {
    title: "Contact",
    description: SEO_DESCRIPTIONS.contact,
    keywords: [
      ...baseKeywords,
      "Contact",
      "ติดต่อ",
      "Hire",
      "Freelance",
      "ฟรีแลนซ์",
      "Graphic Designer Freelance",
      "Motion Designer Freelance",
      "Bangkok",
    ],

    alternates: {
      canonical: "/contact",
    },

    openGraph: pageOpenGraph({
      title: "Contact | Patcharadol",
      description: SEO_DESCRIPTIONS.contact,
      url: "/contact",
    }),
  },
};

// ---------------------------------------------------------------------------
// Structured data (JSON-LD) ให้ Google และ AI เข้าใจว่าเว็บนี้เป็นของใคร ทำอะไร
// ---------------------------------------------------------------------------

export const SITE_URL = siteUrl;
export const SITE_NAME = `${siteName} Portfolio`;

export const PERSON_ID = `${siteUrl}/#person`;
export const WEBSITE_ID = `${siteUrl}/#website`;

export const SOCIAL_LINKS = [
  "https://www.linkedin.com/in/patcharadol-soimanee",
  "https://www.behance.net/Patcharadol",
  "https://www.instagram.com/friendaly.stu",
  "https://www.facebook.com/Fxrd.dd/",
];

export const personSchema = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Patcharadol Soimanee",
  alternateName: ["พัชรดล สร้อยมะณี", "Patcharadol"],
  url: `${siteUrl}/about`,
  image: DEFAULT_OG_IMAGE,
  email: "mailto:patcharadol.soimanee@gmail.com",
  jobTitle: [
    "Graphic Designer",
    "Motion Designer",
    "3D Modeler",
    "Web Developer",
  ],
  description:
    "Freelance graphic designer, motion designer, 3D modeler and front-end web developer based in Bangkok, Thailand.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bangkok",
    addressCountry: "TH",
  },
  knowsAbout: [
    "Graphic Design",
    "Motion Graphics",
    "3D Modeling",
    "Web Development",
    "UI/UX Design",
    "Branding",
    "LINE Stickers",
    "Adobe Photoshop",
    "Adobe Illustrator",
    "Adobe After Effects",
    "Adobe Premiere Pro",
    "Blender",
    "Maya",
    "Procreate",
  ],
  sameAs: SOCIAL_LINKS,
};

export const websiteSchema = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: siteUrl,
  name: SITE_NAME,
  inLanguage: ["en", "th"],
  author: { "@id": PERSON_ID },
  publisher: { "@id": PERSON_ID },
};

export function breadcrumbSchema(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.path}`,
    })),
  };
}
