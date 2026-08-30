import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import NavLinks from "./components/nav-links";
import HeaderName from "./components/header-name";
import JsonLd from "./components/json-ld";
import { contentfulClient } from "@/lib/contentful";
import { getArtistProfile } from "@/lib/meta";
import { getSiteUrl } from "@/lib/env";
import { normalizeSeoText, toAbsoluteSiteUrl, toMetaDescription } from "@/lib/seo";
import { toInstagramHandle, toSafeAccentColor } from "@/lib/contentful-values";
import type { AboutSkeleton } from "@/types/contentful";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { name, description: profileDescription } = await getArtistProfile();
  const description = toMetaDescription(
    profileDescription
      ? `${name} — ${profileDescription}。写真作品、経歴、最新情報を掲載しています。`
      : undefined,
    `${name}の写真ポートフォリオ。作品、経歴、最新情報を掲載しています。`,
  );
  return {
    title: {
      default: name,
      template: `%s | ${name}`,
    },
    description,
    metadataBase: getSiteUrl(),
    openGraph: {
      title: name,
      description,
      siteName: name,
      type: "website",
      locale: "ja_JP",
    },
    twitter: {
      card: "summary_large_image",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const [jaRes, enRes] = await Promise.all([
    contentfulClient.getEntries<AboutSkeleton>({
      content_type: "about",
      limit: 1,
      locale: "ja-JP",
    }),
    contentfulClient.getEntries<AboutSkeleton>({
      content_type: "about",
      limit: 1,
      locale: "en-US",
    }),
  ]);

  const jaAbout = jaRes.items[0];
  const enAbout = enRes.items[0];
  const color = toSafeAccentColor(jaAbout?.fields.color);
  const jaName = jaAbout?.fields.name ?? "";
  const enName = enAbout?.fields.name ?? "";
  const artistName = normalizeSeoText(jaName) || normalizeSeoText(enName) || "Portfolio";
  const instagram = toInstagramHandle(jaAbout?.fields.instagram);
  const homeUrl = toAbsoluteSiteUrl("/");
  const aboutUrl = toAbsoluteSiteUrl("/about");
  const profileDescription = normalizeSeoText(jaAbout?.fields.description);
  const description = toMetaDescription(
    profileDescription
      ? `${artistName} — ${profileDescription}。写真作品、経歴、最新情報を掲載しています。`
      : undefined,
    `${artistName}の写真ポートフォリオ。作品、経歴、最新情報を掲載しています。`,
  );
  const personId = `${homeUrl}#person`;

  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-dvh bg-white antialiased dark:bg-zinc-950`}
      >
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": `${homeUrl}#website`,
                url: homeUrl,
                name: artistName,
                description,
                inLanguage: "ja",
              },
              {
                "@type": "Person",
                "@id": personId,
                url: aboutUrl,
                name: artistName,
                description,
                ...(instagram
                  ? { sameAs: [`https://www.instagram.com/${instagram}/`] }
                  : {}),
              },
            ],
          }}
        />
        <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex flex-col gap-3 px-8 py-4 sm:flex-row sm:items-center sm:justify-between sm:py-5 sm:px-12 lg:px-16">
            <Link
              href="/"
              aria-label="Home"
              className="flex items-center gap-3 transition-opacity hover:opacity-60"
            >
              <div
                className="h-4 w-4 shrink-0"
                style={{ backgroundColor: color }}
              />
              <HeaderName jaName={jaName} enName={enName} />
            </Link>
            <NavLinks />
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
