import { contentfulClient } from "./contentful";
import { toContentfulImageUrl } from "./contentful-image";
import { normalizeSeoText } from "./seo";
import type { AboutSkeleton } from "@/types/contentful";

export type ArtistProfile = {
  name: string;
  description?: string;
  instagram?: string;
};

export async function getArtistProfile(): Promise<ArtistProfile> {
  const res = await contentfulClient.getEntries<AboutSkeleton>({
    content_type: "about",
    limit: 1,
    locale: "ja-JP",
  });
  const fields = res.items[0]?.fields;
  const name = normalizeSeoText(fields?.name) || "Portfolio";
  const description = normalizeSeoText(fields?.description);
  const instagram = normalizeSeoText(fields?.instagram);

  return {
    name,
    ...(description ? { description } : {}),
    ...(instagram ? { instagram } : {}),
  };
}

export async function getArtistName(): Promise<string> {
  return (await getArtistProfile()).name;
}

export function toOgImage(fileUrl: string): { url: string; width: number; height: number }[] {
  const url = toContentfulImageUrl(fileUrl, {
    w: 1200,
    h: 630,
    fit: "fill",
    fm: "jpg",
    q: 85,
  });
  if (!url) return [];
  return [{
    url,
    width: 1200,
    height: 630,
  }];
}
