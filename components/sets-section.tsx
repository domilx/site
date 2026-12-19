"use client";

import { useState } from "react";
import type { DjSet, SetMedia } from "@/lib/sets";

function Player({ media, title }: { media: SetMedia; title: string }) {
  switch (media.kind) {
    case "audio":
      return <audio controls preload="none" src={media.src} />;
    case "video":
      return <video controls preload="metadata" src={media.src} />;
    case "youtube":
      return (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${media.id}`}
          title={title}
          allow="encrypted-media; picture-in-picture"
          allowFullScreen
        />
      );
    case "soundcloud":
      return (
        <iframe
          src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(
            media.url,
          )}&color=%23ffffff&show_teaser=false`}
          title={title}
          style={{ aspectRatio: "auto", height: 166 }}
          allow="encrypted-media"
        />
      );
  }
}

export default function SetsSection({ sets }: { sets: DjSet[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="sets" className="section">
      <h2>DJ sets</h2>
      <div>
        {sets.map((set, index) => (
          <div key={set.date + set.title}>
            <button
              type="button"
              className="set"
              aria-expanded={open === index}
              onClick={() => setOpen(open === index ? null : index)}
            >
              <span>
                {open === index ? "−" : "+"} {set.title}
              </span>
              <span>
                {set.style} · {set.date} · {set.length}
              </span>
            </button>
            {open === index && <Player media={set.media} title={set.title} />}
          </div>
        ))}
      </div>
    </section>
  );
}
