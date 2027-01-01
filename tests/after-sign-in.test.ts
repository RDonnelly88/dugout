import { describe, expect, it } from "vitest";

import { afterSignIn } from "@/lib/after-sign-in";

describe("afterSignIn", () => {
  it.each(["/matches", "/players/42?tab=form", "/seasons/7#wrapped"])("follows %s", (next) => {
    expect(afterSignIn(next)).toBe(next);
  });

  it.each([
    null,
    "",
    "matches",
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "/\t/example.com",
    "/.//example.com",
    "javascript:alert(1)",
  ])("goes home instead of to %j", (next) => {
    expect(afterSignIn(next)).toBe("/");
  });
});
