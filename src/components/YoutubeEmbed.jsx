
"use client";

function getYouTubeId(value) {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  const input = value.trim();

  // รองรับ ID ที่เก็บไว้โดยตรง
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    return input;
  }

  try {
    const url = new URL(
      /^https?:\/\//i.test(input)
        ? input
        : `https://${input}`
    );

    let id = null;

    if (
      url.hostname === "youtu.be" ||
      url.hostname === "www.youtu.be"
    ) {
      id = url.pathname.split("/").filter(Boolean)[0];
    } else if (
      [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "youtube-nocookie.com",
        "www.youtube-nocookie.com",
      ].includes(url.hostname)
    ) {
      if (url.pathname === "/watch") {
        id = url.searchParams.get("v");
      } else {
        const match = url.pathname.match(
          /^\/(?:embed|shorts|live)\/([^/]+)/
        );
        id = match?.[1] ?? null;
      }
    }

    return id && /^[a-zA-Z0-9_-]{11}$/.test(id)
      ? id
      : null;
  } catch {
    return null;
  }
}

export default function YouTubeEmbed({ video, title = "Portfolio project video" }) {
  const videoId = getYouTubeId(video);

  if (!videoId) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-neutral-900 p-6 text-center text-white">
        ไม่พบ YouTube Video ID ที่ถูกต้อง
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-neutral-900">
      <iframe
        key={videoId}
        className="absolute inset-0 h-full w-full"
        src={`https://www.youtube.com/embed/${videoId}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="eager"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}
