import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";
import { caseStudySchema, noteSchema, postSchema, projectSchema, talkSchema } from "./schemas.mjs";

async function load(name) {
  return JSON.parse(await readFile(new URL(`../data/${name}.json`, import.meta.url), "utf8"));
}

const DATASETS = [
  ["talks", talkSchema],
  ["posts", postSchema],
  ["case-studies", caseStudySchema],
  ["projects", projectSchema],
];

describe("data files", () => {
  for (const [name, schema] of DATASETS) {
    it(`${name}.json matches its schema and has unique ids`, async () => {
      const entries = await load(name);
      for (const entry of entries) {
        const result = schema.safeParse(entry);
        assert.ok(result.success, `${name}/${entry.id}: ${result.error?.message}`);
      }
      const ids = entries.map((entry) => entry.id);
      assert.equal(new Set(ids).size, ids.length, `${name}.json has duplicate ids`);
    });
  }

  it("has at least the launch content", async () => {
    const floors = [
      ["talks", 22],
      ["posts", 15],
      ["projects", 4],
    ];
    for (const [name, floor] of floors) {
      const count = (await load(name)).length;
      assert.ok(count >= floor, `${name}.json has ${count} entries, expected at least ${floor}`);
    }
    const cases = (await load("case-studies")).length;
    assert.equal(cases, 5, `case-studies.json has ${cases} entries, the spec fixes five`);
  });

  it("case studies name no customers", async () => {
    const text = JSON.stringify(await load("case-studies"));
    assert.doesNotMatch(text, /\b(Netflix|Ring)\b/);
  });

  it("case studies cite only write-ups that this site already lists", async () => {
    const posts = new Set((await load("posts")).map((post) => post.id));
    for (const study of await load("case-studies")) {
      if (study.writeUp) assert.ok(posts.has(study.writeUp), `${study.id}: ${study.writeUp}`);
    }
  });
});

describe("curated picks", () => {
  it("start-here talks are ranked 1 to 3 and each has something to open", async () => {
    const picks = (await load("talks")).filter((talk) => talk.startHere);
    assert.deepEqual(picks.map((talk) => talk.startHere).sort(), [1, 2, 3]);
    for (const talk of picks) assert.ok(Object.keys(talk.links).length > 0, talk.id);
  });

  it("every case study has a figure or a diagram to lead its card", async () => {
    for (const study of await load("case-studies")) {
      assert.ok(study.figure ?? study.diagram, study.id);
    }
  });
});

const validCase = {
  id: "x",
  order: 1,
  industry: "Global bank",
  headline: "Headline",
  brief: "Because of this.",
  challenge: "Challenge",
  action: "Action",
  result: "Result",
  metrics: ["Metric"],
};

describe("noteSchema", () => {
  const note = { title: "A note", date: "2026-12-26", summary: "What it argues." };

  it("accepts a title, date and summary, and nothing else", () => {
    assert.ok(noteSchema.safeParse(note).success);
    assert.equal(noteSchema.safeParse({ ...note, author: "Someone" }).success, false);
  });

  it("rejects an unquoted YAML date, which arrives as a Date", () => {
    assert.equal(noteSchema.safeParse({ ...note, date: new Date() }).success, false);
  });
});

describe("caseStudySchema", () => {
  it("accepts the reasoning fields and rejects an alternative with no verdict", () => {
    const alternatives = [{ option: "An index", verdict: "It lost recall." }];
    const full = { ...validCase, alternatives, decision: "a", tradeoffs: "b", lesson: "c" };
    assert.ok(caseStudySchema.safeParse(full).success);
    const bare = { ...validCase, alternatives: [{ option: "An index" }] };
    assert.equal(caseStudySchema.safeParse(bare).success, false);
  });

  it("accepts a valid case study", () => {
    assert.ok(caseStudySchema.safeParse(validCase).success);
  });

  it("rejects a customer name field", () => {
    assert.equal(caseStudySchema.safeParse({ ...validCase, client: "Acme" }).success, false);
  });

  it("rejects a link field, so a study can cite only a post by its id", () => {
    const withUrl = { ...validCase, url: "https://example.com/" };
    assert.equal(caseStudySchema.safeParse(withUrl).success, false);
    assert.ok(caseStudySchema.safeParse({ ...validCase, writeUp: "some-post" }).success);
  });

  it("rejects em dashes and middle dots in copy", () => {
    assert.equal(
      caseStudySchema.safeParse({ ...validCase, headline: "a \u2014 b" }).success,
      false,
    );
    assert.equal(
      caseStudySchema.safeParse({ ...validCase, headline: "01 \u00b7 Discover" }).success,
      false,
    );
  });
});

describe("talkSchema", () => {
  const valid = {
    id: "t",
    title: "Title",
    event: "Event",
    format: "talk",
    date: "2026-01-01",
    location: "Virtual",
    links: {},
  };

  it("accepts a minimal talk", () => {
    assert.ok(talkSchema.safeParse(valid).success);
  });

  it("rejects plain http links", () => {
    const http = { ...valid, links: { video: "http://example.com/" } };
    assert.equal(talkSchema.safeParse(http).success, false);
  });

  it("rejects unknown formats and malformed dates", () => {
    assert.equal(talkSchema.safeParse({ ...valid, format: "keynote" }).success, false);
    assert.equal(talkSchema.safeParse({ ...valid, date: "Sep 30 2026" }).success, false);
  });

  it("rejects a co-presenters field", () => {
    const shared = { ...valid, coPresenters: ["Someone Else"] };
    assert.equal(talkSchema.safeParse(shared).success, false);
  });
});

describe("projectSchema", () => {
  const valid = { id: "p", order: 1, name: "Name", description: "Description" };

  it("accepts an unlinked project and a linked one", () => {
    assert.ok(projectSchema.safeParse(valid).success);
    assert.ok(projectSchema.safeParse({ ...valid, url: "https://github.com/x/y" }).success);
  });

  it("rejects a status field, since a build is either linked or internal", () => {
    assert.equal(projectSchema.safeParse({ ...valid, status: "coming-soon" }).success, false);
  });
});
