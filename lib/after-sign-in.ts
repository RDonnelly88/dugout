import type { Route } from "next";

/** Nowhere real: only there so an address with no site of its own can be read. */
const HERE = "https://here.invalid";

/**
 * Where to go once signed in. It comes out of the address, so a link from
 * anybody could hold anything: only a page of this site is followed, and
 * everything else goes home.
 */
export function afterSignIn(next: string | null): Route {
  if (!next?.startsWith("/") || !URL.canParse(next, HERE)) return "/";
  const { origin, pathname, search, hash } = new URL(next, HERE);
  // Two slashes at the start are how another site's address begins
  if (origin !== HERE || pathname.startsWith("//")) return "/";
  return `${pathname}${search}${hash}` as Route;
}
