import { expect, test } from "@playwright/test";
import { casePaths, PAGES, WIDTHS } from "./support";

for (const path of PAGES) {
  for (const width of WIDTHS) {
    test(`${path} has no horizontal scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

// The width ratio is an average over a page's own words, and a case study has too few of them to
// average out. Those pages use the same fonts, so the longer pages cover them.
for (const path of PAGES.filter((page) => !casePaths.includes(page))) {
  test(`${path} sets its body text in a fallback with Inter Tight's metrics`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(
      /^"Inter Tight Variable", "Inter Tight Fallback",/,
    );
    const weights = await page.evaluate(async () => {
      const used = new Set(
        [...document.querySelectorAll("body *")]
          .filter((element) => getComputedStyle(element).fontFamily.startsWith('"Inter Tight'))
          .map((element) => getComputedStyle(element).fontWeight),
      );
      const text = document.body.innerText.replace(/\s+/g, " ");
      const probe = document.createElement("span");
      probe.style.cssText = "position: absolute; white-space: nowrap; visibility: hidden";
      probe.textContent = text;
      document.body.append(probe);
      const canvas = document.createElement("canvas").getContext("2d")!;
      const measure = async (family: string, weight: string) => {
        await document.fonts.load(`${weight} 1000px ${family}`, text);
        // Linux rounds each letter's width to a whole pixel, which adds up at small sizes.
        probe.style.font = `${weight} 1000px ${family}`;
        canvas.font = `${weight} 1000px ${family}`;
        const metrics = canvas.measureText("H");
        return {
          width: probe.getBoundingClientRect().width,
          ascent: metrics.fontBoundingBoxAscent,
          descent: metrics.fontBoundingBoxDescent,
        };
      };
      const results = [];
      for (const weight of used) {
        const font = await measure('"Inter Tight Variable"', weight);
        const fallback = await measure('"Inter Tight Fallback"', weight);
        results.push({ weight, font, fallback });
      }
      return results;
    });
    expect(weights.length).toBeGreaterThan(0);
    for (const { weight, font, fallback } of weights) {
      expect(Math.abs(fallback.width / font.width - 1), `${path} width at ${weight}`).toBeLessThan(
        0.01,
      );
      expect(Math.abs(fallback.ascent - font.ascent), `${path} ascent at ${weight}`).toBeLessThan(
        3,
      );
      expect(
        Math.abs(fallback.descent - font.descent),
        `${path} descent at ${weight}`,
      ).toBeLessThan(3);
    }
  });
}

for (const width of [768, 1024]) {
  test(`results and session links stay with their descriptions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    for (const [description, supporting] of [
      [".study h3", ".study .figure"],
      [".talk h4", ".talk .how"],
    ]) {
      const main = await page.locator(description).first().boundingBox();
      const details = await page.locator(supporting).first().boundingBox();
      expect(main).not.toBeNull();
      expect(details).not.toBeNull();
      expect(Math.abs(main!.x - details!.x)).toBeLessThanOrEqual(1);
    }
  });
}

test("nav, hero, and contact links are at least 44px tall on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  const selector =
    '.wordmark, nav[aria-label="Primary"] a:visible, .hero .links a, #contact .emails a, #contact .socials a, #builds a.name';
  const heights = await page
    .locator(selector)
    .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height));
  expect(heights).toHaveLength(16);
  for (const height of heights) expect(height).toBeGreaterThanOrEqual(44);
});

for (const width of [320, 390, 768, 1100, 1440]) {
  test(`case study figures fit inside their cards at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const spills = await page.locator(".study").evaluateAll((cards) =>
      cards.flatMap((card) => {
        const value = card.querySelector(".value");
        if (!value) return [];
        const edge = card.getBoundingClientRect().right - 16;
        return value.getBoundingClientRect().right > edge ? [value.textContent] : [];
      }),
    );
    expect(spills).toEqual([]);
  });
}

test.describe("sticky header on wide screens", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("stays in view and leaves anchor targets uncovered", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    // A body font that arrives after the jump can rewrap the hero bio by a line, which moves
    // #work up by that line. The fonts load first so the check measures the settled page.
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    for (const hash of ["#work", "#on-stage-title", "#builds-title", "#contact"]) {
      await page.goto(`/${hash}`);
      const header = await page.locator(".site-header").boundingBox();
      const target = await page.locator(hash).boundingBox();
      expect(await page.evaluate(() => scrollY), `${hash}: scrolled`).toBeGreaterThan(0);
      expect(header?.y, `${hash}: header top`).toBe(0);
      expect(target?.y ?? 0, `${hash}: target top`).toBeGreaterThanOrEqual(header?.height ?? 0);
    }
  });

  test("scrolls away on phones", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#contact");
    const header = await page.locator(".site-header").boundingBox();
    expect(header?.y ?? 0).toBeLessThan(0);
  });
});
