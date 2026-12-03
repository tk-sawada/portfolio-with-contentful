import {
  toInstagramHandle,
  toPathSegment,
  toSafeAccentColor,
} from "@/lib/contentful-values";

describe("Contentful values", () => {
  test("only six-digit hex colors are accepted", () => {
    expect(toSafeAccentColor("#493759")).toBe("#493759");
    expect(toSafeAccentColor("red; background:url(x)")).toBe("#a1a1aa");
  });

  test("Instagram handles are normalized and validated", () => {
    expect(toInstagramHandle("@safe.name_1")).toBe("safe.name_1");
    expect(toInstagramHandle("name/../../path")).toBeNull();
  });

  test("path segments are encoded and separators are rejected", () => {
    expect(toPathSegment("日本語 title")).toBe("%E6%97%A5%E6%9C%AC%E8%AA%9E%20title");
    expect(toPathSegment("../admin")).toBeNull();
    expect(toPathSegment(".")).toBeNull();
    expect(toPathSegment("..")).toBeNull();
    expect(toPathSegment("item?redirect=https://evil.example")).toBeNull();
  });
});
