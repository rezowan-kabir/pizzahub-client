"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "cn";
import { PizzaIcon } from "lucide-react";

// ---------------------------------------------------------------------------
// Multi-image gallery for the item detail page. Thumbnail selection is the
// only client state; images come from the API (3 per seeded item).
// ---------------------------------------------------------------------------

interface ImageGalleryProps {
  images: string[];
  name: string;
}

export function ImageGallery({ images, name }: ImageGalleryProps) {
  const [active, setActive] = React.useState(0);

  if (images.length === 0) {
    return (
      <div
        className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-border bg-muted text-muted-foreground"
        aria-hidden="true"
      >
        <PizzaIcon className="size-10" />
      </div>
    );
  }

  const safeIndex = active < images.length ? active : 0;

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-muted">
        <Image
          src={images[safeIndex]}
          alt={`${name} — photo ${safeIndex + 1} of ${images.length}`}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="flex gap-2" role="group" aria-label={`${name} photos`}>
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-current={index === safeIndex}
              className={cn(
                "relative size-16 overflow-hidden rounded-lg border-2 transition-opacity sm:size-20",
                index === safeIndex
                  ? "border-primary"
                  : "border-transparent opacity-70 hover:opacity-100"
              )}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
