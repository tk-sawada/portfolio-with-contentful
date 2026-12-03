import type { MetadataRoute } from "next";
import { contentfulClient } from "@/lib/contentful";
import { toContentfulImageUrl } from "@/lib/contentful-image";
import { toPathSegment } from "@/lib/contentful-values";
import { toAbsoluteSiteUrl } from "@/lib/seo";
import type { NewsSkeleton, WorksSkeleton } from "@/types/contentful";

export const revalidate = 3600;

const PAGE_SIZE = 1000;

function validLastModified(value: string | undefined): string | undefined {
  return value && !Number.isNaN(Date.parse(value)) ? value : undefined;
}

type SitemapWorksItems = Awaited<
  ReturnType<typeof contentfulClient.withoutUnresolvableLinks.getEntriesWithCursor<WorksSkeleton>>
>["items"];

async function getAllWorks(): Promise<SitemapWorksItems> {
  const items: SitemapWorksItems = [];
  let pageNext: string | undefined;

  try {
    do {
      const response = await contentfulClient.withoutUnresolvableLinks.getEntriesWithCursor<WorksSkeleton>({
        content_type: "works",
        limit: PAGE_SIZE,
        ...(pageNext ? { pageNext } : {}),
      });
      items.push(...response.items);
      pageNext = response.pages.next;
    } while (pageNext);
  } catch (error) {
    console.error("Failed to load Works entries for sitemap", error);
  }

  return items;
}

async function getAllNews() {
  const items: Awaited<
    ReturnType<typeof contentfulClient.getEntriesWithCursor<NewsSkeleton>>
  >["items"] = [];
  let pageNext: string | undefined;

  try {
    do {
      const response = await contentfulClient.getEntriesWithCursor<NewsSkeleton>({
        content_type: "news",
        limit: PAGE_SIZE,
        ...(pageNext ? { pageNext } : {}),
      });
      items.push(...response.items);
      pageNext = response.pages.next;
    } while (pageNext);
  } catch (error) {
    console.error("Failed to load News entries for sitemap", error);
  }

  return items;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = [
    { url: toAbsoluteSiteUrl("/"), priority: 1 },
    { url: toAbsoluteSiteUrl("/works"), priority: 0.9 },
    { url: toAbsoluteSiteUrl("/news"), priority: 0.8 },
    { url: toAbsoluteSiteUrl("/biography"), priority: 0.6 },
    { url: toAbsoluteSiteUrl("/about"), priority: 0.6 },
  ];

  const [works, news] = await Promise.all([getAllWorks(), getAllNews()]);
  const worksEntries: MetadataRoute.Sitemap = works.flatMap((entry) => {
    const slug = toPathSegment(entry.fields.slug);
    if (!slug) return [];

    const images = (entry.fields.photos ?? []).flatMap((photo) => {
      const imageUrl = toContentfulImageUrl(photo?.fields.file?.url);
      // Next.js writes image URLs into XML without escaping them.
      return imageUrl ? [imageUrl.replaceAll("&", "&amp;")] : [];
    });
    const lastModified = validLastModified(entry.sys.updatedAt);

    return [{
      url: toAbsoluteSiteUrl(`/works/${slug}`),
      ...(lastModified ? { lastModified } : {}),
      ...(images.length > 0 ? { images: [...new Set(images)] } : {}),
      priority: 0.8,
    }];
  });

  const newsEntries: MetadataRoute.Sitemap = news.flatMap((entry) => {
    const id = toPathSegment(entry.sys.id);
    if (!id) return [];
    const lastModified = validLastModified(entry.sys.updatedAt);

    return [{
      url: toAbsoluteSiteUrl(`/news/${id}`),
      ...(lastModified ? { lastModified } : {}),
      priority: 0.7,
    }];
  });

  return [...new Map(
    [...staticEntries, ...worksEntries, ...newsEntries].map((entry) => [entry.url, entry]),
  ).values()];
}
