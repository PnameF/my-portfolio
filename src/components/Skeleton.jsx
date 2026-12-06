import { cn } from "../app/lib/utils";

// แท่ง skeleton พื้นฐาน: tone "dark" สำหรับพื้นหลังเข้ม (bg-primary), "light" สำหรับพื้นสว่าง
export default function Skeleton({ className, tone = "dark", style, ...props }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "skeleton rounded-md",
        tone === "light" ? "skeleton-light" : "skeleton-dark",
        className
      )}
      style={style}
      {...props}
    />
  );
}
