"use client";

import Image from "next/image";
import { useState } from "react";

/** Phone gallery: full-width photos to swipe through, with a running count. */
export function PhotoSwiper({ photos, name }: { photos: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  return (
    <div className="relative sm:hidden">
      <ul
        aria-label={`Photos of ${name}`}
        tabIndex={0}
        onScroll={(event) => {
          const el = event.currentTarget;
          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
      >
        {photos.map((src, i) => (
          <li key={src} className="relative aspect-[4/3] w-full shrink-0 snap-center bg-steel">
            <Image src={src} alt={`${name}, photo ${i + 1}`} fill preload={i === 0} sizes="100vw" className="object-cover" />
          </li>
        ))}
      </ul>
      {photos.length > 1 ? (
        <span className="absolute bottom-3 right-3 rounded-full bg-ink/75 px-2.5 py-1 text-tiny font-semibold text-white">
          {index + 1} / {photos.length}
        </span>
      ) : null}
    </div>
  );
}
