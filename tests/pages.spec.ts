import { expect, test } from "@playwright/test";
import { groupByTitle, groupByYear } from "@/lib/dates.mjs";
import { notePaths, posts, talks } from "./support";

test.describe("/talks/", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/talks/");
  });

  test("lists every session, with repeats under the newest delivery", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Talks");
    await expect(page.locator(".talk")).toHaveCount(groupByTitle(talks).length);
    await expect(page.locator(".talk .when, .talk .earlier li")).toHaveCount(talks.length);
    await expect(page.locator(".pick")).toHaveCount(3);
    await expect(page.locator("h2.year")).toHaveText(
      groupByYear(groupByTitle(talks)).map((g) => g.year),
    );
  });

  test("labels links with their talk", async ({ page }) => {
    const row = page
      .locator(".talk", { hasText: "Postgres Conference 2026" })
      .filter({ has: page.getByRole("heading", { name: /^Hybrid Search in PostgreSQL/ }) });
    const names = row.getByRole("link", { name: /^Session page for Hybrid Search/ });
    await expect(names).toHaveCount(3);
    await expect(names.last()).toHaveAccessibleName(/, Postgres Conference 2026$/);
  });

  test("credits no co-presenters, since the site is about one speaker", async ({ page }) => {
    await expect(page.locator(".talk .what .meta", { hasText: /, with / })).toHaveCount(0);
  });

  test("shows session codes on their own, not inside the location line", async ({ page }) => {
    const row = page.locator(".talk", { hasText: "DAT314" });
    await expect(row.locator(".links .session")).toHaveText("DAT314");
    await expect(row.locator(".what .place")).not.toContainText("DAT314");
  });

  test("marks Talks as the current page in the nav", async ({ page }) => {
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav.getByRole("link", { name: "Talks" })).toHaveAttribute("aria-current", "page");
  });
});

test.describe("/blog/", () => {
  test("opens with the notebook, each entry a page on this site", async ({ page }) => {
    await page.goto("/blog/");
    await expect(page.locator("h2").first()).toHaveText("Notebook");
    const rows = page.locator(".note-row a");
    expect(
      await rows.evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    ).toEqual(notePaths);
    const title = await rows.first().locator(".title").innerText();
    await rows.first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await page.getByRole("link", { name: "Notebook" }).click();
    await expect(page).toHaveURL("/blog/#notebook");
  });

  test("lists every post grouped by year with https links", async ({ page }) => {
    await page.goto("/blog/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Writing");
    await expect(page.locator(".post")).toHaveCount(posts.length);
    const hrefs = await page
      .locator(".post a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
    expect(hrefs.every((href) => href.startsWith("https://"))).toBe(true);
  });
});

test.describe("404", () => {
  test("explains and offers the main pages, home last", async ({ page }) => {
    await page.goto("/404.html");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
    const hrefs = await page
      .getByRole("navigation", { name: "Pages to try" })
      .getByRole("link")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toEqual(["/#work", "/talks/", "/blog/", "/"]);
  });
});
