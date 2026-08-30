import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import JsonLd from "@/app/components/json-ld";
import { contentfulClient } from "@/lib/contentful";
import { getArtistName, toOgImage } from "@/lib/meta";
import { toContentfulImageUrl } from "@/lib/contentful-image";
import { toPathSegment } from "@/lib/contentful-values";
import { createPageMetadata, toAbsoluteSiteUrl, toMetaDescription } from "@/lib/seo";
import type { WorksSkeleton } from "@/types/contentful";
import WorksPhotoList, { type WorksPhotoData } from "@/app/components/works-photo-list";

export async function generateStaticParams() {
  const entries = await contentfulClient.getEntries<WorksSkeleton>({
    content_type: "works",
    select: ["fields.slug"],
  });
  return entries.items
    .filter((entry) => !!toPathSegment(entry.fields.slug))
    .map((entry) => ({ slug: entry.fields.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const safeSlug = toPathSegment(slug);
  if (!safeSlug) return {};
  const [entries, artistName] = await Promise.all([
    contentfulClient.withoutUnresolvableLinks.getEntries<WorksSkeleton>({
      content_type: "works",
      "fields.slug": slug,
      limit: 1,
      locale: "ja-JP",
    }),
    getArtistName(),
  ]);
  const entry = entries.items[0];
  if (!entry) return { title: artistName };

  const cover = (entry.fields.photos ?? [])
    .filter((p): p is NonNullable<typeof p> => p !== undefined)[0];
  const coverUrl = cover?.fields.file?.url;

  const ogImages = coverUrl ? toOgImage(coverUrl) : [];
  const description = toMetaDescription(
    cover?.fields.description
      ? `${entry.fields.title} — ${cover.fields.description}`
      : undefined,
    `${entry.fields.title} — ${artistName}の写真作品。`,
  );
  return createPageMetadata({
    title: entry.fields.title,
    openGraphTitle: `${entry.fields.title} | ${artistName}`,
    description,
    path: `/works/${safeSlug}`,
    siteName: artistName,
    images: ogImages,
  });
}

export default async function WorksDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const safeSlug = toPathSegment(slug);
  if (!safeSlug) notFound();

  const fetchEntries = (locale: string) =>
    contentfulClient.withoutUnresolvableLinks.getEntries<WorksSkeleton>({
      content_type: "works",
      "fields.slug": slug,
      limit: 1,
      locale,
    });

  const [jaRes, enRes, artistName] = await Promise.all([
    fetchEntries("ja-JP"),
    fetchEntries("en-US"),
    getArtistName(),
  ]);

  const entry = jaRes.items[0];
  if (!entry) notFound();

  const dateParts = entry.fields.date?.split("T")[0].split("-") ?? [];
  const [year, month, day] = dateParts;

  const toPhotos = (res: typeof jaRes) =>
    (res.items[0]?.fields.photos ?? []).filter(
      (p): p is NonNullable<typeof p> => p !== undefined,
    );

  const jaPhotos = toPhotos(jaRes);
  const enPhotos = toPhotos(enRes);

  const photos: WorksPhotoData[] = jaPhotos.flatMap((p, i) => {
    const imageUrl = toContentfulImageUrl(p.fields.file?.url, {
      w: 2400,
      fm: "webp",
      q: 85,
    });
    return imageUrl
      ? [{
          id: p.sys.id,
          imageUrl,
          width: p.fields.file!.details?.image?.width ?? 3,
          height: p.fields.file!.details?.image?.height ?? 2,
          jaTitle: p.fields.title,
          jaDescription: p.fields.description,
          enTitle: enPhotos[i]?.fields.title,
          enDescription: enPhotos[i]?.fields.description,
        }]
      : [];
  });
  const workUrl = toAbsoluteSiteUrl(`/works/${safeSlug}`);
  const description = toMetaDescription(
    jaPhotos[0]?.fields.description
      ? `${entry.fields.title} — ${jaPhotos[0].fields.description}`
      : undefined,
    `${entry.fields.title} — ${artistName}の写真作品。`,
  );
  const structuredImages = photos.map((photo) => ({
    "@type": "ImageObject",
    contentUrl: photo.imageUrl,
    width: photo.width,
    height: photo.height,
    ...(photo.jaTitle ? { name: photo.jaTitle } : {}),
    ...(photo.jaDescription ? { caption: photo.jaDescription } : {}),
  }));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          "@id": `${workUrl}#creativework`,
          url: workUrl,
          name: entry.fields.title,
          description,
          creator: { "@id": `${toAbsoluteSiteUrl("/")}#person` },
          ...(entry.fields.date ? { dateCreated: entry.fields.date } : {}),
          dateModified: entry.sys.updatedAt,
          ...(structuredImages.length > 0 ? { image: structuredImages } : {}),
        }}
      />
      <main className="">
        <header className="px-8 pt-10 pb-16 sm:px-12 lg:px-16">
          <Link
            href="/works"
            className="font-mono text-[10px] tracking-widest text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-300"
          >
            ← Works
          </Link>
          <div className="mt-8">
            {year && month && day && (
              <p className="font-mono text-[10px] tracking-widest text-zinc-500 dark:text-zinc-400">
                {`${year}.${month}.${day}`}
              </p>
            )}
            <h1 className={`font-mono text-2xl font-light tracking-[0.05em] text-zinc-900 dark:text-zinc-100 ${year ? "mt-3" : ""}`}>
              {entry.fields.title}
            </h1>
            {photos.length > 0 && (
              <p className="mt-2 font-mono text-[10px] tracking-widest text-zinc-500 dark:text-zinc-500">
                {photos.length} {photos.length === 1 ? "photo" : "photos"}
              </p>
            )}
          </div>
        </header>

        <WorksPhotoList photos={photos} />
      </main>
    </>
  );
}
