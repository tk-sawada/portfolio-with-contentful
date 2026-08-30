import type { Metadata } from "next";
import { getSiteUrl } from "./env";

const DEFAULT_DESCRIPTION = "Photography Portfolio";
const DEFAULT_DESCRIPTION_LENGTH = 160;

export function normalizeSeoText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim();
}

export function toMetaDescription(
  value: unknown,
  fallback = DEFAULT_DESCRIPTION,
  maxLength = DEFAULT_DESCRIPTION_LENGTH,
): string {
  const normalized = normalizeSeoText(value) || normalizeSeoText(fallback) || DEFAULT_DESCRIPTION;
  const characters = Array.from(normalized);

  if (characters.length <= maxLength) return normalized;
  if (maxLength <= 1) return characters.slice(0, Math.max(0, maxLength)).join("");

  return `${characters.slice(0, maxLength - 1).join("").trimEnd()}…`;
}

export function richTextToPlainText(value: unknown): string {
  if (!value || typeof value !== "object") return "";

  const node = value as {
    nodeType?: unknown;
    value?: unknown;
    content?: unknown;
  };

  if (node.nodeType === "text") {
    return normalizeSeoText(node.value);
  }

  if (!Array.isArray(node.content)) return "";
  return normalizeSeoText(node.content.map(richTextToPlainText).filter(Boolean).join(" "));
}

export function toAbsoluteSiteUrl(path = "/"): string {
  const normalizedPath = `/${path.replace(/^\/+/, "")}`;
  return new URL(normalizedPath, getSiteUrl()).toString();
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

type SeoImage = {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
};

export function createPageMetadata({
  title,
  openGraphTitle,
  description,
  path,
  siteName,
  images = [],
}: {
  title: Metadata["title"];
  openGraphTitle: string;
  description: string;
  path: string;
  siteName: string;
  images?: SeoImage[];
}): Metadata {
  const url = toAbsoluteSiteUrl(path);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: openGraphTitle,
      description,
      url,
      siteName,
      type: "website",
      locale: "ja_JP",
      ...(images.length > 0 ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: openGraphTitle,
      description,
      ...(images.length > 0 ? { images } : {}),
    },
  };
}
