/**
 * Converts a string to base64 encoding (UTF-8)
 * Works in both Node.js and browser environments
 */
export function convertToBase64(input: string): string {
  // Node.js environment - use dynamic access to avoid type issues
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const g = globalThis as any;

  if (g.Buffer !== undefined) {
    return g.Buffer.from(input).toString("base64");
  }

  // Browser environment. btoa only accepts Latin-1, so encode as UTF-8 first
  // (identical output for ASCII, and no exception for other characters).
  if (g.btoa !== undefined) {
    const bytes: Uint8Array = new g.TextEncoder().encode(input);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    return g.btoa(binary);
  }

  throw new Error("No base64 encoding method available");
}

// Characters encodeURIComponent escapes that are safe to leave readable in a
// quoted data URI. Keeping them unescaped makes the URI noticeably shorter.
const READABLE_ESCAPES: Record<string, string> = {
  "%20": " ",
  "%3D": "=",
  "%3A": ":",
  "%2F": "/",
  "%2C": ",",
  "%3B": ";",
  "%40": "@",
};

/**
 * Creates a URL-encoded (non-base64) SVG data URI.
 * Double quotes become single quotes when the SVG has none, which avoids
 * escaping every attribute and lets the URI sit inside a double-quoted
 * HTML attribute or CSS `url("...")`.
 */
function createUtf8DataUri(svgContent: string): string {
  const quoted = svgContent.includes("'") ? svgContent : svgContent.replaceAll('"', "'");
  const encoded = encodeURIComponent(quoted).replace(
    /%(?:20|3D|3A|2F|2C|3B|40)/g,
    (match) => READABLE_ESCAPES[match] ?? match
  );
  return `data:image/svg+xml,${encoded}`;
}

/**
 * Creates a data URI from SVG content
 * @param svgContent - The SVG markup
 * @param encoding - `"base64"` (default) or `"utf8"` (URL-encoded, usually smaller)
 */
export function createDataUri(svgContent: string, encoding: "base64" | "utf8" = "base64"): string {
  if (encoding === "utf8") {
    return createUtf8DataUri(svgContent);
  }
  return `data:image/svg+xml;base64,${convertToBase64(svgContent)}`;
}
