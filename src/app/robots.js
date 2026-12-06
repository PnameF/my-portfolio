const baseUrl = "https://www.patcharadol-portfolio.com";

// AI crawler ที่อนุญาตให้อ่านเว็บ เพื่อให้ ChatGPT, Claude, Perplexity, Gemini ฯลฯ
// หาและอ้างอิงผลงานได้ (ลบชื่อออกได้ถ้าไม่ต้องการให้ bot ไหนเข้า)
const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "meta-externalagent",
  "Amazonbot",
  "CCBot",
  "DuckAssistBot",
  "MistralAI-User",
];

const disallow = ["/api/", "/admin/"];

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow,
      },
      {
        userAgent: aiCrawlers,
        allow: ["/", "/llms.txt", "/llms-full.txt"],
        disallow,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
