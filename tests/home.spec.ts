import { expect, test } from "@playwright/test";
import { newestFirst } from "@/lib/dates.mjs";
import { caseStudies, casePaths, notePaths, posts, talks } from "./support";

test.describe("home hero", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("has the title, a single h1, and the hero copy", async ({ page }) => {
    await expect(page).toHaveTitle("Shayon Sanyal | PostgreSQL, Data & AI");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("Agents, retrieval, evals and PostgreSQL.");
  });

  test("states the role once and closes the bio with linked counts", async ({ page }) => {
    const hero = (await page.locator(".hero").textContent()) ?? "";
    expect(hero.match(/Principal Solutions Architect/g)).toHaveLength(1);
    expect(hero.match(/tech lead/g)).toHaveLength(1);
    await expect(page.locator(".hero .proof")).toHaveText(
      "I work at the intersection of AI and databases, helping teams turn ambitious ideas into production systems. From retrieval across hundreds of billions of embeddings to stateful AI agents and human-approved database operations, my focus is on building systems that are reliable, measurable, and safe to operate.",
    );
    await expect(page.locator(".hero .bio-copy")).toContainText(
      `I’ve given ${talks.length} talks and workshops and written ${posts.length} posts for AWS blogs.`,
    );
    const counts = page.locator(".hero .bio-copy a");
    await expect(counts).toHaveText([
      `${talks.length} talks and workshops`,
      `${posts.length} posts for AWS blogs`,
    ]);
    expect(await counts.evaluateAll((links) => links.map((l) => l.getAttribute("href")))).toEqual([
      "/talks/",
      "/blog/",
    ]);
  });

  test("shows the portrait with alt text and modern formats", async ({ page }) => {
    const picture = page.locator(".hero picture");
    await expect(picture.locator('source[type="image/avif"]')).toHaveCount(1);
    await expect(picture.locator("img")).toHaveAttribute("alt", "Portrait of Shayon Sanyal");
  });

  for (const width of [1280, 1440, 1920]) {
    test(`the portrait ends level with the buttons at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      const portrait = (await page.locator(".hero picture").boundingBox())!;
      const buttons = (await page.locator(".hero .links").boundingBox())!;
      const gap = portrait.y + portrait.height - (buttons.y + buttons.height);
      expect(Math.abs(gap)).toBeLessThan(20);
    });
  }

  test("primary nav links use trailing slashes", async ({ page }) => {
    const nav = page.getByRole("navigation", { name: "Primary" });
    const hrefs = await nav
      .getByRole("link")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toEqual(["/#work", "/#builds", "/blog/", "/talks/", "/#contact"]);
  });

  test("the page runs work, builds, writing, talks, then contact", async ({ page }) => {
    const ids = await page
      .locator("main > section[id]")
      .evaluateAll((sections) => sections.map((section) => section.id));
    expect(ids).toEqual(["work", "builds", "writing", "on-stage", "contact"]);
  });

  test("the skip link moves focus to the main content", async ({ page }) => {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
  });

  test("the primary action responds to hover", async ({ page }) => {
    const action = page.locator(".hero .primary-link");
    const background = () => action.evaluate((element) => getComputedStyle(element).background);
    const idle = await background();
    await action.hover();
    await expect.poll(background).not.toBe(idle);
  });
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`hero headline and intro leave no word alone on a last line at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const stranded = await page.evaluate(() =>
      [...document.querySelectorAll(".hero h1 span, .hero .lede")]
        .filter((element) => {
          // Words share a line when their vertical centres sit within half a line of each
          // other. Comparing tops would split a line whose words mix roman and italic faces.
          const lineOfEachWord: number[] = [];
          let previousCentre = Number.NEGATIVE_INFINITY;
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            for (const word of (node.textContent ?? "").matchAll(/\S+/g)) {
              const range = document.createRange();
              range.setStart(node, word.index);
              range.setEnd(node, word.index + word[0].length);
              const box = range.getBoundingClientRect();
              const centre = box.top + box.height / 2;
              const line = lineOfEachWord.at(-1) ?? 0;
              const startsLine = Math.abs(centre - previousCentre) > box.height / 2;
              lineOfEachWord.push(startsLine ? line + 1 : line);
              previousCentre = centre;
            }
          }
          const lastLine = lineOfEachWord.at(-1);
          const wordsOnLastLine = lineOfEachWord.filter((line) => line === lastLine).length;
          return (lastLine ?? 0) > 1 && wordsOnLastLine === 1;
        })
        .map((element) => element.textContent?.trim()),
    );
    expect(stranded).toEqual([]);
  });
}

test.describe("selected work", () => {
  test("links five engagements in order to their own pages", async ({ page }) => {
    await page.goto("/");
    const studies = page.locator("#work article");
    await expect(studies).toHaveCount(5);
    await expect(studies.first()).toHaveClass(/\blead\b/);
    await expect(studies.first().locator(".industry")).toHaveText("Consumer devices company");
    await expect(studies.last().locator(".industry")).toHaveText("Global bank");
    const hrefs = await studies
      .getByRole("link")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toEqual(casePaths);
  });

  for (const width of [390, 768, 1440]) {
    test(`a number range never splits across lines at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const range = page.locator("#work .lead h3 .keep-together", { hasText: "100–200" });
      await expect(range).toHaveCount(1);
      expect(await range.evaluate((element) => element.getClientRects().length)).toBe(1);
    });
  }

  test("the whole card opens the case study", async ({ page }) => {
    await page.goto("/");
    const card = page.locator("#work article").nth(1);
    const box = await card.boundingBox();
    await card.click({ position: { x: box!.width - 24, y: box!.height - 24 } });
    await expect(page).toHaveURL(casePaths[1]);
  });
});

test.describe("case study pages", () => {
  for (const [index, study] of [...caseStudies].sort((a, b) => a.order - b.order).entries()) {
    test(`${study.id} tells its story and names no customer`, async ({ page }) => {
      await page.goto(casePaths[index]);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(study.headline);
      await expect(page.locator(".story h2")).toHaveText([
        "The challenge",
        ...(study.alternatives ? ["What was ruled out"] : []),
        ...(study.decision ? ["The decision"] : []),
        ...(study.tradeoffs ? ["The trade-off"] : []),
        "My part",
        "The result",
        ...(study.lesson ? ["What carries over"] : []),
      ]);
      expect(await page.locator("main").innerText()).not.toMatch(/\b(Netflix|Ring)\b/);
      const expected = posts.filter((post) => post.id === study.writeUp).map((post) => post.url);
      const links = page.locator(".story a");
      await expect(links).toHaveCount(expected.length);
      if (expected.length) await expect(links).toHaveAttribute("href", expected[0]);
      await expect(page.locator(".next a")).toHaveAttribute(
        "href",
        casePaths[(index + 1) % casePaths.length],
      );
    });
  }
});

test.describe("on stage", () => {
  test("leads with the first pick, then the five newest other sessions", async ({ page }) => {
    await page.goto("/");
    const featured = talks.find((talk) => talk.startHere === 1);
    await expect(page.locator("#on-stage .featured h3")).toHaveText(featured!.title);
    const photo = page.locator("#on-stage .featured .photo");
    await expect(photo).toHaveAttribute("href", featured!.links.video!);
    await expect(photo.locator("img")).toHaveAttribute("alt", featured!.photo!.alt);
    await expect(page.locator("#on-stage .talk h4")).toHaveText(
      newestFirst(talks.filter((talk) => talk !== featured))
        .slice(0, 5)
        .map((talk) => talk.title),
    );
    const all = page
      .locator("#on-stage")
      .getByRole("link", { name: `All ${talks.length} sessions` });
    await expect(all).toHaveAttribute("href", "/talks/");
  });
});

test.describe("writing, builds, and contact", () => {
  test("leads writing with the notebook, on this site", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page
      .locator("#writing .home-notes a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toEqual(notePaths.slice(0, 3));
  });

  test("gives each illustrated build its own worked example", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#builds .feature .demo")).toHaveCount(4);
    await expect(page.locator("#builds .demo.pellier .denied")).toHaveText(
      /\$100\.01\s*Denied\s*0 credit rows/,
    );
  });

  test("shows the four newest posts", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#writing .post .title")).toHaveText(
      newestFirst(posts)
        .slice(0, 4)
        .map((post) => post.title),
    );
    await expect(page.locator("#writing .post .art svg")).toHaveCount(4);
  });

  test("shows four builds with images, then the rest as rows", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#builds .features .name")).toHaveText([
      "AgentEats",
      "Meridian",
      "Pellier",
      "Mosaic",
    ]);
    for (const image of await page.locator("#builds .features img").all()) {
      await expect(image).toHaveAttribute("alt", /\w{4,}/);
    }
    await expect(page.locator("#builds .others .name")).toHaveText([
      "YADA",
      "Build Agentic AI Applications with pgvector on Amazon Aurora PostgreSQL",
    ]);
    await expect(page.locator("#builds span.name")).toHaveText(["YADA"]);
    await expect(page.locator("#builds .tag.internal")).toHaveCount(1);
  });

  test("offers both email addresses as mail links", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page
      .locator("#contact .emails a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toEqual(["mailto:shayons@amazon.com", "mailto:shayon.sanyal@gmail.com"]);
  });

  test("offers three contact links", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page
      .locator("#contact .socials a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toEqual([
      "https://www.linkedin.com/in/shayonsanyal/",
      "https://github.com/shayons",
      "https://x.com/shayon23",
    ]);
  });
});
