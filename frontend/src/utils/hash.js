// SHA-256 hash of a string, returned as a lowercase hex string.
// Uses the browser's built-in Web Crypto API (requires a secure context:
// https or localhost).
export async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
