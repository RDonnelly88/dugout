/** What went wrong in words, from anything thrown or handed back as an error, or `fallback` if it doesn't say. */
export function errorMessage(error: unknown, fallback: string): string {
  const message =
    typeof error === "object" && error !== null && "message" in error ? error.message : error;
  return typeof message === "string" && message ? message : fallback;
}
