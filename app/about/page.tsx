import Image from "next/image";
import type { Metadata } from "next";
import JsonLd from "@/app/components/json-ld";
import { contentfulClient } from "@/lib/contentful";
import { getArtistProfile } from "@/lib/meta";
import { toInstagramHandle, toSafeAccentColor } from "@/lib/contentful-values";
import {
  createPageMetadata,
  normalizeSeoText,
  toAbsoluteSiteUrl,
  toMetaDescription,
} from "@/lib/seo";
import type { AboutSkeleton } from "@/types/contentful";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getArtistProfile();
  const description = toMetaDescription(
    profile.description
      ? `${profile.name} — ${profile.description}。プロフィールと活動情報。`
      : undefined,
    `${profile.name}のプロフィールと活動情報。`,
  );
  return createPageMetadata({
    title: "About",
    openGraphTitle: `About | ${profile.name}`,
    description,
    path: "/about",
    siteName: profile.name,
  });
}

export default async function AboutPage() {
  const entries = await contentfulClient.getEntries<AboutSkeleton>({
    content_type: "about",
    limit: 1,
  });

  const about = entries.items[0];
  const instagram = toInstagramHandle(about?.fields.instagram);
  const artistName = normalizeSeoText(about?.fields.name) || "Portfolio";
  const profileDescription = normalizeSeoText(about?.fields.description);
  const description = toMetaDescription(
    profileDescription
      ? `${artistName} — ${profileDescription}。プロフィールと活動情報。`
      : undefined,
    `${artistName}のプロフィールと活動情報。`,
  );
  const aboutUrl = toAbsoluteSiteUrl("/about");

  return (
    <>
      {about && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            "@id": `${aboutUrl}#profilepage`,
            url: aboutUrl,
            name: `About | ${artistName}`,
            mainEntity: {
              "@type": "Person",
              "@id": `${toAbsoluteSiteUrl("/")}#person`,
              name: artistName,
              description,
              ...(instagram
                ? { sameAs: [`https://www.instagram.com/${instagram}/`] }
                : {}),
            },
          }}
        />
      )}
      <main className="">
        <header className="px-8 pt-10 pb-14 sm:px-12 lg:px-16">
          <h1 className="font-mono text-sm uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-500">
            About
          </h1>
        </header>

        {about && (
          <div className="border-t border-zinc-200 dark:border-zinc-800">
            <div className="px-8 py-16 sm:px-12 lg:px-16">

              {/* Name */}
              <p className="font-mono text-3xl font-light tracking-[0.05em] text-zinc-900 dark:text-zinc-100">
                {about.fields.name}
              </p>

              {/* Description */}
              {about.fields.description && (
                <p className="mt-3 font-mono text-[10px] tracking-widest text-zinc-500 dark:text-zinc-400">
                  {about.fields.description}
                </p>
              )}

              {/* Color swatch */}
              {about.fields.color && (
                <div
                  className="mt-6 h-1 w-12"
                  style={{ backgroundColor: toSafeAccentColor(about.fields.color) }}
                />
              )}

              {/* Instagram */}
              {instagram && (
                <a
                  href={`https://www.instagram.com/${instagram}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-10 inline-flex items-center gap-3 transition-opacity hover:opacity-60"
                >
                  {/* Light mode: black logo */}
                  <Image
                    src="/Instagram_Glyph_Black.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="dark:hidden"
                  />
                  {/* Dark mode: white logo */}
                  <Image
                    src="/Instagram_Glyph_White.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="hidden dark:block"
                  />
                  <span className="font-mono text-[10px] tracking-widest text-zinc-500 dark:text-zinc-400">
                    @{instagram}
                  </span>
                </a>
              )}

            </div>
          </div>
        )}
      </main>
    </>
  );
}
