// contentful クライアントをモックして env vars 不要にする
jest.mock("@/lib/contentful", () => ({
  contentfulClient: {
    getEntries: jest.fn().mockResolvedValue({ items: [] }),
  },
}));

process.env.CTF_SPACE_ID = "space";

import { getArtistProfile, toOgImage } from "@/lib/meta";
import { contentfulClient } from "@/lib/contentful";

describe("toOgImage", () => {
  test("Contentful の相対 URL を絶対 URL に変換する", () => {
    const result = toOgImage("//images.ctfassets.net/space/asset/photo.jpg");
    expect(result).toHaveLength(1);
    expect(result[0].url).toBe(
      "https://images.ctfassets.net/space/asset/photo.jpg?w=1200&h=630&fit=fill&fm=jpg&q=85"
    );
  });

  test("幅・高さが OGP 推奨サイズである", () => {
    const result = toOgImage("//images.ctfassets.net/space/asset/photo.jpg");
    expect(result[0].width).toBe(1200);
    expect(result[0].height).toBe(630);
  });

  test("クエリパラメータが正しく付与される", () => {
    const result = toOgImage("//images.ctfassets.net/space/y/z.png");
    const url = new URL(result[0].url);
    expect(url.searchParams.get("w")).toBe("1200");
    expect(url.searchParams.get("h")).toBe("630");
    expect(url.searchParams.get("fit")).toBe("fill");
    expect(url.searchParams.get("fm")).toBe("jpg");
    expect(url.searchParams.get("q")).toBe("85");
  });

  test("配列を返す", () => {
    const result = toOgImage("//images.ctfassets.net/space/y/z.jpg");
    expect(Array.isArray(result)).toBe(true);
  });

  test("別ドメインまたは別 Space の画像を拒否する", () => {
    expect(toOgImage("//evil.example/space/asset/photo.jpg")).toEqual([]);
    expect(toOgImage("//images.ctfassets.net/other/asset/photo.jpg")).toEqual([]);
  });
});

describe("getArtistProfile", () => {
  test("Contentful values are normalized", async () => {
    jest.mocked(contentfulClient.getEntries).mockResolvedValueOnce({
      items: [{
        fields: {
          name: "  Artist Name  ",
          description: " Photographer\nTokyo ",
          instagram: " artist ",
        },
      }],
    } as never);

    await expect(getArtistProfile()).resolves.toEqual({
      name: "Artist Name",
      description: "Photographer Tokyo",
      instagram: "artist",
    });
  });

  test("missing Contentful values use a stable fallback", async () => {
    jest.mocked(contentfulClient.getEntries).mockResolvedValueOnce({ items: [] } as never);
    await expect(getArtistProfile()).resolves.toEqual({ name: "Portfolio" });
  });
});
