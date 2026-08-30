import robots from "@/app/robots";

describe("robots metadata route", () => {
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

  test("allows crawling and advertises the sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://portfolio.example/sitemap.xml",
      host: "https://portfolio.example",
    });
  });
});
