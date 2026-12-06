// แทรก structured data (schema.org JSON-LD) ลงใน HTML
// รับ object เดียวหรือ array ก็ได้ ถ้าเป็น array จะรวมเป็น @graph
export default function JsonLd({ data }) {
  const json = Array.isArray(data)
    ? { "@context": "https://schema.org", "@graph": data }
    : { "@context": "https://schema.org", ...data };

  return (
    <script
      type="application/ld+json"
      // escape "<" กันไม่ให้ข้อความใน data ปิดแท็ก script ได้
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(json).replace(/</g, "\\u003c"),
      }}
    />
  );
}
