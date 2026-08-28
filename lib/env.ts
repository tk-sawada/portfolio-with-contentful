const getRequiredEnv = (name: "CTF_SPACE_ID" | "CTF_CDA_ACCESS_TOKEN") => {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

export function getContentfulSpaceId() {
  const spaceId = getRequiredEnv("CTF_SPACE_ID");
  if (!/^[a-z0-9]+$/i.test(spaceId)) {
    throw new Error("Invalid CTF_SPACE_ID format");
  }
  return spaceId;
}

export function getContentfulAccessToken() {
  return getRequiredEnv("CTF_CDA_ACCESS_TOKEN");
}

export function getSiteUrl() {
  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!rawUrl) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Missing required environment variable: NEXT_PUBLIC_SITE_URL");
    }
    return new URL("http://localhost:3000");
  }

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
  } catch {
    throw new Error("Invalid NEXT_PUBLIC_SITE_URL");
  }

  if (url.username || url.password || !url.hostname) {
    throw new Error("Invalid NEXT_PUBLIC_SITE_URL");
  }
  if (url.pathname !== "/" || url.search || url.hash) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be an origin without a path");
  }
  const isLoopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    process.env.NODE_ENV === "production" &&
    url.protocol !== "https:" &&
    !isLoopback
  ) {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTPS in production");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Invalid NEXT_PUBLIC_SITE_URL protocol");
  }

  return url;
}
