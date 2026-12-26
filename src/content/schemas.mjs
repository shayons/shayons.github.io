import { z } from "astro/zod";

const BANNED_COPY = /[\u2014\u00b7]/;

const id = z.string().regex(/^[a-z0-9-]+$/, "ids are lowercase kebab-case");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "dates use YYYY-MM-DD");
const httpsUrl = z.url().refine((value) => value.startsWith("https://"), "links must use https");
const copy = z
  .string()
  .min(1)
  .refine((value) => !BANNED_COPY.test(value), "copy must not contain em dashes or middle dots");

export const TALK_FORMATS = [
  "talk",
  "workshop",
  "chalk-talk",
  "builder-session",
  "code-talk",
  "webinar",
];

export const talkSchema = z.strictObject({
  id,
  title: copy,
  event: copy,
  format: z.enum(TALK_FORMATS),
  date: isoDate,
  location: copy,
  sessionId: z
    .string()
    .regex(/^[A-Z]{3}\d{3}$/)
    .optional(),
  // Places a session in the "Start here" set on /talks/. The first one also leads On stage.
  startHere: z.number().int().min(1).max(3).optional(),
  links: z.strictObject({
    video: httpsUrl.optional(),
    page: httpsUrl.optional(),
    code: httpsUrl.optional(),
  }),
  // A stage photo for the talk that leads On stage; its file is src/assets/talks/<id>.jpg.
  photo: z.strictObject({ alt: copy }).optional(),
});

/** @type {["search", "partitions", "consolidation", "graph"]} */
export const POST_ART = ["search", "partitions", "consolidation", "graph"];

export const postSchema = z.strictObject({
  id,
  title: copy,
  date: isoDate,
  publication: z.enum(["AWS Database Blog", "AWS Big Data Blog", "AWS Machine Learning Blog"]),
  url: httpsUrl,
  // The drawing beside the post on the home page; see PostArt.astro.
  art: z.enum(POST_ART).optional(),
});

/** @type {["retrieval", "consolidation", "latency", "pipeline"]} */
export const DIAGRAMS = ["retrieval", "consolidation", "latency", "pipeline"];

/** @type {["migration", "latency", "pipeline", "fleet"]} */
export const WORK_ART = ["migration", "latency", "pipeline", "fleet"];

/** @type {["agenteats", "meridian", "pellier", "mosaic"]} */
export const DEMOS = ["agenteats", "meridian", "pellier", "mosaic"];

export const caseStudySchema = z.strictObject({
  id,
  order: z.number().int().positive(),
  industry: copy,
  headline: copy,
  // One or two sentences of reasoning for the home page.
  brief: copy,
  challenge: copy,
  // The reasoning behind the work, told only where a public source supports it.
  alternatives: z
    .array(z.strictObject({ option: copy, verdict: copy }))
    .min(1)
    .optional(),
  decision: copy.optional(),
  tradeoffs: copy.optional(),
  action: copy,
  result: copy,
  lesson: copy.optional(),
  metrics: z.array(copy).min(1).max(3),
  // The headline result a supporting story shows on the home page.
  figure: z.strictObject({ lead: copy.optional(), value: copy, label: copy }).optional(),
  diagram: z.enum(DIAGRAMS).optional(),
  // The small drawing beside a supporting story; see WorkArt.astro.
  art: z.enum(WORK_ART).optional(),
  writeUp: id.optional(),
});

export const projectSchema = z.strictObject({
  id,
  order: z.number().int().positive(),
  name: copy,
  description: copy,
  url: httpsUrl.optional(),
  // A build with an image gets a large card; its file is src/assets/builds/<id>.jpg.
  image: z.strictObject({ alt: copy, caption: copy }).optional(),
  // The worked example on a build's card; see BuildDemo.astro.
  demo: z.enum(DEMOS).optional(),
});

// Front matter for the notebook; each note is a Markdown file in src/content/notes/.
export const noteSchema = z.strictObject({ title: copy, date: isoDate, summary: copy });
