import { NextResponse } from "next/server";

// Next.js 16: ไฟล์นี้ (src/proxy.ts) คือ middleware เดิม ใส่ security headers ให้ทุกหน้า
//
// ไม่ใช้ nonce ใน CSP เพราะ nonce บังคับให้ทุกหน้า render ใหม่ทุก request
// (เสีย static/ISR cache ทำให้เว็บช้าลงและกระทบ SEO) จึงใช้ allowlist แทน
// 'unsafe-inline' ใน script-src จำเป็นสำหรับ inline script ของ Next.js และ gtag

const isDev = process.env.NODE_ENV === "development";

// Google Analytics 4 (gtag.js) ตามที่ Google แนะนำ:
// https://developers.google.com/tag-platform/security/guides/csp
const googleAnalytics = {
  script: ["https://*.googletagmanager.com"],
  connect: [
    "https://*.googletagmanager.com",
    "https://*.google-analytics.com",
    "https://*.analytics.google.com",
  ],
  img: [
    "https://*.googletagmanager.com",
    "https://*.google-analytics.com",
  ],
};

const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  [
    "script-src 'self' 'unsafe-inline'",
    ...googleAnalytics.script,
    isDev ? "'unsafe-eval'" : "",
  ]
    .filter(Boolean)
    .join(" "),
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  ["img-src 'self' data: blob: https:", ...googleAnalytics.img].join(" "),
  "media-src 'self' https://res.cloudinary.com",
  [
    "connect-src 'self' https://res.cloudinary.com https://api.cloudinary.com",
    ...googleAnalytics.connect,
    isDev ? "ws: wss:" : "",
  ]
    .filter(Boolean)
    .join(" "),
  [
    "frame-src 'self'",
    "https://www.youtube.com",
    "https://www.youtube-nocookie.com",
    "https://sketchfab.com",
  ].join(" "),
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  isDev ? "" : "upgrade-insecure-requests",
]
  .filter(Boolean)
  .join("; ");

const securityHeaders: Record<string, string> = {
  "Content-Security-Policy": csp,
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(), gyroscope=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Origin-Agent-Cluster": "?1",
  "X-Permitted-Cross-Domain-Policies": "none",
};

export function proxy() {
  const response = NextResponse.next();

  for (const [key, value] of Object.entries(securityHeaders)) {
    response.headers.set(key, value);
  }

  return response;
}

export const config = {
  matcher: [
    {
      // ข้าม API, ไฟล์ static และไฟล์ที่ bot อ่าน (robots, sitemap, llms)
      source:
        "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|llms.txt|llms-full.txt|.*\\.(?:png|jpg|jpeg|svg|webp|ico|json)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
