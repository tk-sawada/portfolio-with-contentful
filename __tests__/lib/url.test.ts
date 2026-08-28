import { isSafeExternalUrl } from "@/lib/url";

describe("isSafeExternalUrl", () => {
  describe("安全な URL を許可する", () => {
    test("https URL を受け入れる", () => {
      expect(isSafeExternalUrl("https://example.com")).toBe(true);
    });

    test("http URL を拒否する", () => {
      expect(isSafeExternalUrl("http://example.com")).toBe(false);
    });

    test("クエリパラメータ付きの URL を受け入れる", () => {
      expect(isSafeExternalUrl("https://example.com/path?foo=bar")).toBe(true);
    });
  });

  describe("危険な URL を拒否する", () => {
    test("javascript: スキームを拒否する", () => {
      expect(isSafeExternalUrl("javascript:alert(1)")).toBe(false);
    });

    test("javascript: スキーム（大文字）を拒否する", () => {
      expect(isSafeExternalUrl("JAVASCRIPT:alert(1)")).toBe(false);
    });

    test("data: スキームを拒否する", () => {
      expect(isSafeExternalUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    });

    test("vbscript: スキームを拒否する", () => {
      expect(isSafeExternalUrl("vbscript:msgbox(1)")).toBe(false);
    });

    test("認証情報を含む URL を拒否する", () => {
      expect(isSafeExternalUrl("https://user:pass@example.com")).toBe(false);
    });
  });

  describe("空・不正な値を拒否する", () => {
    test("空文字列を拒否する", () => {
      expect(isSafeExternalUrl("")).toBe(false);
    });

    test("undefined を拒否する", () => {
      expect(isSafeExternalUrl(undefined)).toBe(false);
    });

    test("null を拒否する", () => {
      expect(isSafeExternalUrl(null)).toBe(false);
    });

    test("不正な URL 文字列を拒否する", () => {
      expect(isSafeExternalUrl("not-a-url")).toBe(false);
    });

    test("プロトコルなし URL を拒否する", () => {
      expect(isSafeExternalUrl("//example.com")).toBe(false);
    });
  });
});
