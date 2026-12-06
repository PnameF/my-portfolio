"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Skeleton from "./Skeleton";
import { cn } from "../app/lib/utils";

// รูปที่แสดง skeleton ระหว่างโหลด
//
// - ส่ง width/height (ขนาดจริงจาก server) มา: กล่องจองพื้นที่ตาม aspect-ratio รูปจริง
//   ตั้งแต่ก่อนโหลด หน้าจึงไม่กระตุกตอนรูปโหลดเสร็จ
// - ไม่รู้ขนาด: ใช้ fallbackRatio ไปก่อน แล้วปรับเป็นสัดส่วนจริงเมื่อรูปโหลดเสร็จ
// - fill: ใช้ขนาดของกล่องแม่ (แม่ต้องเป็น relative และมีขนาด) เหมือน next/image fill
export default function SkeletonImage({
  src,
  alt = "",
  width,
  height,
  fill = false,
  fallbackRatio = "16 / 9",
  tone = "dark",
  className,
  wrapperClassName,
  skeletonClassName,
  sizes = "100vw",
  onLoad,
  ...imageProps
}) {
  const [loaded, setLoaded] = useState(false);
  const [naturalRatio, setNaturalRatio] = useState(null);
  const imgRef = useRef(null);

  const hasSize = Number(width) > 0 && Number(height) > 0;
  const ratio = hasSize ? `${width} / ${height}` : naturalRatio || fallbackRatio;

  function markLoaded(img) {
    if (!hasSize && img.naturalWidth && img.naturalHeight) {
      setNaturalRatio(`${img.naturalWidth} / ${img.naturalHeight}`);
    }
    setLoaded(true);
  }

  function handleLoad(event) {
    markLoaded(event.currentTarget);
    onLoad?.(event);
  }

  // รูปที่โหลดเสร็จก่อน React hydrate จะไม่ยิง onLoad ให้ เช็กเองตอน mount
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth) {
      markLoaded(img);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  const image = src ? (
    <Image
      ref={imgRef}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized={typeof src === "string" && src.endsWith(".gif")}
      onLoad={handleLoad}
      onError={() => setLoaded(true)}
      className={cn(
        "object-cover transition-opacity duration-500",
        loaded ? "opacity-100" : "opacity-0",
        className
      )}
      {...imageProps}
    />
  ) : null;

  const skeleton = (
    <Skeleton
      tone={tone}
      className={cn(
        "absolute inset-0 rounded-none transition-opacity duration-500",
        loaded && "opacity-0",
        skeletonClassName
      )}
    />
  );

  if (fill) {
    return (
      <>
        {skeleton}
        {image}
      </>
    );
  }

  return (
    <div
      className={cn("relative w-full overflow-hidden", wrapperClassName)}
      style={{ aspectRatio: ratio }}
    >
      {skeleton}
      {image}
    </div>
  );
}
