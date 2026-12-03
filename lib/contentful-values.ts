const DEFAULT_ACCENT_COLOR = "#a1a1aa";

export function toSafeAccentColor(value: string | undefined) {
  return value && /^#[0-9a-f]{6}$/i.test(value) ? value : DEFAULT_ACCENT_COLOR;
}

export function toInstagramHandle(value: string | undefined): string | null {
  const handle = value?.trim().replace(/^@/, "");
  return handle && /^[a-z0-9._]{1,30}$/i.test(handle) ? handle : null;
}

/** Return a URL-safe segment; reject separators, dot segments, and control characters. */
export function toPathSegment(value: string | undefined): string | null {
  if (
    !value ||
    value === "." ||
    value === ".." ||
    value.length > 128 ||
    value !== value.trim() ||
    /[\/\\?#\u0000-\u001f\u007f]/.test(value)
  ) {
    return null;
  }
  return encodeURIComponent(value);
}
