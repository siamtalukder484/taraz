"use client";

import { useState } from "react";
import Image from "next/image";
import type { ImageAsset } from "@/lib/types";

// `children` is the shelf edge with the price, right under the main image.
export default function Gallery({ images, name, children }: { images: ImageAsset[]; name: string; children: React.ReactNode }) {
  const [selected, setSelected] = useState(0);
  const image = images[selected] ?? images[0];

  return (
    <div>
      <div className="relative aspect-[6/5] bg-stage">
        {image && (
          <Image
            src={image.url}
            alt={name}
            fill
            preload
            sizes="(min-width: 1152px) 536px, (min-width: 768px) 50vw, 100vw"
            className="object-contain"
          />
        )}
      </div>
      <div className="bg-rail px-4 py-3">{children}</div>
      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {images.map((img, i) => (
            <button
              key={img.publicId}
              type="button"
              onClick={() => setSelected(i)}
              aria-label={`Show image ${i + 1} of ${images.length}`}
              aria-pressed={i === selected}
              className="rounded-xs border-2 border-line bg-stage hover:border-muted aria-pressed:border-brand"
            >
              <Image src={img.url} alt="" width={64} height={64} className="h-14 w-14 object-contain sm:h-16 sm:w-16" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
