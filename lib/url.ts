/**
 * Public HTTPS URLs only. Credentials and executable/non-network schemes are
 * rejected before a CMS-provided URL reaches an anchor element.
 */
export function isSafeExternalUrl(url: string | undefined | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      !!parsed.hostname &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
}
