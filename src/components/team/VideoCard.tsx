"use client";
import { useState } from "react";

/** Click-to-load YouTube card (same behaviour as the old site's js/main.js). */
export default function VideoCard({ id, title, lang }: { id: string; title: string; lang: "zh" | "en" }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div data-yt={id} className="relative aspect-video overflow-hidden rounded border border-line bg-panel">
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube.com/embed/${id}?autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`${lang === "zh" ? "播放" : "Play"} ${title}`}
          className="group absolute inset-0 block h-full w-full cursor-pointer"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
          <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-xl transition group-hover:scale-110">
            &#9658;
          </span>
          <span className="absolute inset-x-0 bottom-0 bg-black/70 px-3 py-2 text-left text-sm text-white">{title}</span>
        </button>
      )}
    </div>
  );
}
