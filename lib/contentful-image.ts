import { getContentfulSpaceId } from "./env";

type ImageParameter = string | number;

/** Build an allow-listed Contentful Images API URL for this Contentful space. */
export function toContentfulImageUrl(
  fileUrl: string | undefined,
  parameters: Record<string, ImageParameter> = {},
): string | null {
  if (!fileUrl) return null;

  let url: URL;
  try {
    url = new URL(fileUrl.startsWith("//") ? `https:${fileUrl}` : fileUrl);
  } catch {
    return null;
  }

  const expectedPathPrefix = `/${getContentfulSpaceId()}/`;
  if (
    url.protocol !== "https:" ||
    url.hostname !== "images.ctfassets.net" ||
    url.username ||
    url.password ||
    !url.pathname.startsWith(expectedPathPrefix)
  ) {
    return null;
  }

  url.search = "";
  url.hash = "";
  for (const [key, value] of Object.entries(parameters)) {
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}
