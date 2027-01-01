import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Every page in the menus, light and dark, against the accessibility rules a machine can check. */
const PAGES = [
  "/",
  "/players",
  "/matches",
  "/seasons",
  "/ratings",
  "/compare",
  "/lineups",
  "/web",
  "/team",
  "/settings",
  "/matches/create",
  "/players/add",
  "/seasons/create",
];

async function problems(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${v.help} ${n.target.join(" ")}`));
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    for (const path of PAGES) {
      test(`${path} has nothing for a screen reader or a keyboard to trip on`, async ({ page }) => {
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await page.waitForLoadState("networkidle");
        expect(await problems(page)).toEqual([]);
      });
    }

    test.describe("signed out", () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test("/login has nothing for a screen reader or a keyboard to trip on", async ({ page }) => {
        await page.goto("/login");
        await expect(page.getByRole("heading").first()).toBeVisible();
        expect(await problems(page)).toEqual([]);
      });
    });
  });
}
