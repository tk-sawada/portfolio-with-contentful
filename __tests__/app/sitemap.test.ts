jest.mock("@/lib/contentful", () => ({
  contentfulClient: {
    getEntriesWithCursor: jest.fn(),
    withoutUnresolvableLinks: {
      getEntriesWithCursor: jest.fn(),
    },
  },
}));

import sitemap from "@/app/sitemap";
import { contentfulClient } from "@/lib/contentful";

describe("sitemap metadata route", () => {
  const originalEnv = process.env;
  const worksGetEntries = jest.mocked(
    contentfulClient.withoutUnresolvableLinks.getEntriesWithCursor,
  );
  const newsGetEntries = jest.mocked(contentfulClient.getEntriesWithCursor);

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      NODE_ENV: "test",
      NEXT_PUBLIC_SITE_URL: "https://portfolio.example",
      CTF_SPACE_ID: "space",
    };
    jest.clearAllMocks();
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  test("lists static and published Contentful URLs with image metadata", async () => {
    worksGetEntries.mockResolvedValueOnce({
      pages: {},
      items: [{
        sys: { id: "work-id", updatedAt: "2026-08-01T00:00:00.000Z" },
        fields: {
          slug: "sample-work",
          photos: [{ fields: { file: { url: "//images.ctfassets.net/space/a/photo&test.jpg" } } }],
        },
      }],
    } as never);
    newsGetEntries.mockResolvedValueOnce({
      pages: {},
      items: [{
        sys: { id: "news-id", updatedAt: "2026-08-02T00:00:00.000Z" },
        fields: {},
      }],
    } as never);

    const result = await sitemap();

    expect(result).toEqual(expect.arrayContaining([
      { url: "https://portfolio.example/", priority: 1 },
      expect.objectContaining({
        url: "https://portfolio.example/works/sample-work",
        lastModified: "2026-08-01T00:00:00.000Z",
        images: ["https://images.ctfassets.net/space/a/photo&amp;test.jpg"],
      }),
      expect.objectContaining({
        url: "https://portfolio.example/news/news-id",
        lastModified: "2026-08-02T00:00:00.000Z",
      }),
    ]));
  });

  test("continues pagination and ignores invalid path values", async () => {
    worksGetEntries
      .mockResolvedValueOnce({
        pages: { next: "next-page" },
        items: [{ sys: { id: "one" }, fields: { slug: "first" } }],
      } as never)
      .mockResolvedValueOnce({
        pages: {},
        items: [{ sys: { id: "two" }, fields: { slug: "bad/slug" } }],
      } as never);
    newsGetEntries.mockResolvedValueOnce({ pages: {}, items: [] } as never);

    const result = await sitemap();

    expect(worksGetEntries).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ pageNext: "next-page" }),
    );
    expect(result.some((entry) => entry.url.endsWith("/works/first"))).toBe(true);
    expect(result.some((entry) => entry.url.includes("bad"))).toBe(false);
  });

  test("returns static URLs when Contentful is temporarily unavailable", async () => {
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => undefined);
    worksGetEntries.mockRejectedValueOnce(new Error("temporary failure"));
    newsGetEntries.mockRejectedValueOnce(new Error("temporary failure"));

    const result = await sitemap();

    expect(result).toHaveLength(5);
    expect(result.every((entry) => entry.url.startsWith("https://portfolio.example/"))).toBe(true);
    expect(consoleError).toHaveBeenCalledTimes(2);
    consoleError.mockRestore();
  });
});
