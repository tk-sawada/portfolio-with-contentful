import { test, expect } from "@playwright/test";

const staticPages = ["/", "/works", "/news", "/biography", "/about"];

test.describe("SEO metadata", () => {
  for (const path of staticPages) {
    test(`${path} has a description and self-referencing canonical URL`, async ({ page }) => {
      await page.goto(path);
      const expectedCanonical = new URL(path, page.url()).href;

      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        /\S+/,
      );
      // Next.js renders the root canonical as the bare origin (no trailing
      // slash), so compare normalized URLs rather than raw attribute strings.
      const canonical = page.locator('link[rel="canonical"]');
      await expect.poll(async () => {
        const href = await canonical.getAttribute("href");
        return href ? new URL(href).href : null;
      }).toBe(expectedCanonical);
    });
  }

  test("the home page exposes WebSite and Person structured data", async ({ page }) => {
    await page.goto("/");
    const jsonLd = page.locator('script[type="application/ld+json"]').first();
    const data = JSON.parse(await jsonLd.textContent() ?? "{}");

    expect(data["@context"]).toBe("https://schema.org");
    expect(data["@graph"]).toEqual(expect.arrayContaining([
      expect.objectContaining({ "@type": "WebSite" }),
      expect.objectContaining({ "@type": "Person" }),
    ]));
  });
});

test.describe("SEO discovery files", () => {
  test("robots.txt allows crawling and points to the sitemap", async ({ request }) => {
    const response = await request.get("/robots.txt");
    const body = await response.text();
    const origin = new URL(response.url()).origin;

    expect(response.status()).toBe(200);
    expect(body).toContain("User-Agent: *");
    expect(body).toContain("Allow: /");
    expect(body).toContain(`Sitemap: ${origin}/sitemap.xml`);
  });

  test("sitemap.xml contains every static page", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    const body = await response.text();
    const origin = new URL(response.url()).origin;

    expect(response.status()).toBe(200);
    for (const path of staticPages) {
      expect(body).toContain(`<loc>${new URL(path, origin).toString()}</loc>`);
    }
  });
});
