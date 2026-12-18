/** Returns `path` only if it stays on this origin, otherwise "/". */
export function safePath(path: string | null) {
  const base = "http://local.invalid";
  if (!path?.startsWith("/")) return "/";
  const url = new URL(path, base);
  return url.origin === base ? url.pathname + url.search + url.hash : "/";
}
