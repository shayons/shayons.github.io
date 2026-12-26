import { readdirSync, readFileSync } from "node:fs";

export const WIDTHS = [320, 390, 768, 960, 1024, 1440] as const;

export type TalkData = {
  id: string;
  title: string;
  date: string;
  startHere?: number;
  links: { video?: string };
  photo?: { alt: string };
};
export type PostData = { id: string; title: string; date: string; url: string };
export type CaseStudyData = {
  id: string;
  order: number;
  headline: string;
  writeUp?: string;
  alternatives?: unknown[];
  decision?: string;
  tradeoffs?: string;
  lesson?: string;
};

function load<T>(name: string): T[] {
  const file = new URL(`../src/data/${name}.json`, import.meta.url);
  return JSON.parse(readFileSync(file, "utf8")) as T[];
}

export const talks = load<TalkData>("talks");
export const posts = load<PostData>("posts");
export const caseStudies = load<CaseStudyData>("case-studies");

// A fixed sample of the site's own words, long enough for letter widths to average out.
export const sampleText = [
  ...talks.map((talk) => talk.title),
  ...posts.map((post) => post.title),
  ...caseStudies.map((study) => study.headline),
].join(" ");

export const casePaths = [...caseStudies]
  .sort((a, b) => a.order - b.order)
  .map((study) => `/work/${study.id}/`);
export const notePaths = readdirSync(new URL("../src/content/notes/", import.meta.url))
  .filter((name) => name.endsWith(".md"))
  .map((name) => `/notes/${name.slice(0, -3)}/`)
  .sort();
export const PAGES = ["/", "/talks/", "/blog/", "/404.html", ...casePaths, ...notePaths];
