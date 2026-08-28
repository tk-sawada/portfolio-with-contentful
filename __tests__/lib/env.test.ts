import {
  getContentfulAccessToken,
  getContentfulSpaceId,
  getSiteUrl,
} from "@/lib/env";

describe("server environment", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  test("Contentful credentials must be present", () => {
    delete process.env.CTF_SPACE_ID;
    delete process.env.CTF_CDA_ACCESS_TOKEN;
    expect(() => getContentfulSpaceId()).toThrow("CTF_SPACE_ID");
    expect(() => getContentfulAccessToken()).toThrow("CTF_CDA_ACCESS_TOKEN");
  });

  test("invalid Contentful space IDs are rejected", () => {
    process.env.CTF_SPACE_ID = "space/other";
    expect(() => getContentfulSpaceId()).toThrow("Invalid CTF_SPACE_ID");
  });

  test("site URLs are normalized to an origin", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "portfolio.example";
    expect(getSiteUrl().toString()).toBe("https://portfolio.example/");
  });

  test("site URLs with a path are rejected", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://portfolio.example/path";
    expect(() => getSiteUrl()).toThrow("without a path");
  });

  test("site URLs with credentials are rejected", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://user:pass@example.com";
    expect(() => getSiteUrl()).toThrow("Invalid NEXT_PUBLIC_SITE_URL");
  });

  test("production requires HTTPS except for loopback hosts", () => {
    process.env = { ...process.env, NODE_ENV: "production" };
    process.env.NEXT_PUBLIC_SITE_URL = "http://portfolio.example";
    expect(() => getSiteUrl()).toThrow("must use HTTPS");

    process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
    expect(getSiteUrl().toString()).toBe("http://localhost:3000/");
  });
});
