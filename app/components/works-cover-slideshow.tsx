"use client";

import Image from "next/image";
import { useState, useEffect } from "react";

type SlideshowPhoto = {
  id: string;
  url: string;
  width: number;
  height: number;
  title: string;
};

export default function WorksCoverSlideshow({
  photos,
  aspectRatio,
  sizes,
}: {
  photos: SlideshowPhoto[];
  aspectRatio: string;
  sizes: string;
}) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (photos.length <= 1) return;
    let fadeTimeout: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      setVisible(false);
      fadeTimeout = setTimeout(() => {
        setIndex((i) => (i + 1) % photos.length);
        setVisible(true);
      }, 500);
    }, 5000);
    return () => {
      clearInterval(interval);
      if (fadeTimeout) clearTimeout(fadeTimeout);
    };
  }, [photos.length]);

  const photo = photos.length > 0 ? photos[index % photos.length] : undefined;
  if (!photo) return <div className="aspect-[3/2] w-full bg-zinc-100 dark:bg-zinc-900" />;

  return (
    <div
      className="relative w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900"
      style={{ aspectRatio }}
    >
      <Image
        src={photo.url}
        alt={photo.title}
        fill
        sizes={sizes}
        className={`object-cover transition-opacity duration-500 ${visible ? "opacity-100" : "opacity-0"}`}
        priority
      />
    </div>
  );
}
