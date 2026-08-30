import {
  createPageMetadata,
  normalizeSeoText,
  richTextToPlainText,
  serializeJsonLd,
  toAbsoluteSiteUrl,
  toMetaDescription,
} from "@/lib/seo";

describe("SEO helpers", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      NODE_ENV: "test",
      NEXT_PUBLIC_SITE_URL: "https://portfolio.example",
    };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  test("whitespace is normalized", () => {
    expect(normalizeSeoText("  hello\n  world  ")).toBe("hello world");
    expect(normalizeSeoText(undefined)).toBe("");
  });

  test("descriptions use a fallback and are safely truncated", () => {
    expect(toMetaDescription("", "fallback")).toBe("fallback");
    expect(toMetaDescription("abcdef", "fallback", 5)).toBe("abcd…");
  });

  test("Contentful Rich Text is converted to plain text", () => {
    const document = {
      nodeType: "document",
      content: [
        { nodeType: "paragraph", content: [{ nodeType: "text", value: "First" }] },
        { nodeType: "paragraph", content: [{ nodeType: "text", value: "Second" }] },
      ],
    };

    expect(richTextToPlainText(document)).toBe("First Second");
  });

  test("site paths cannot replace the configured origin", () => {
    expect(toAbsoluteSiteUrl("/works/example")).toBe(
      "https://portfolio.example/works/example",
    );
    expect(toAbsoluteSiteUrl("//evil.example/path")).toBe(
      "https://portfolio.example/evil.example/path",
    );
  });

  test("JSON-LD serialization cannot close the script element", () => {
    expect(serializeJsonLd({ name: "</script>" })).toContain("\\u003c/script>");
    expect(serializeJsonLd({ name: "</script>" })).not.toContain("</script>");
  });

  test("page metadata consistently uses its canonical URL", () => {
    const metadata = createPageMetadata({
      title: "Works",
      openGraphTitle: "Works | Artist",
      description: "Artist works",
      path: "/works",
      siteName: "Artist",
      images: [{ url: "https://images.example/cover.jpg" }],
    });

    expect(metadata.alternates).toEqual({
      canonical: "https://portfolio.example/works",
    });
    expect(metadata.openGraph).toEqual(expect.objectContaining({
      url: "https://portfolio.example/works",
      title: "Works | Artist",
      description: "Artist works",
    }));
    expect(metadata.twitter).toEqual(expect.objectContaining({
      card: "summary_large_image",
      title: "Works | Artist",
    }));
  });
});
