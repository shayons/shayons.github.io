import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import {
  caseStudySchema,
  noteSchema,
  postSchema,
  projectSchema,
  talkSchema,
} from "./content/schemas.mjs";

export const collections = {
  talks: defineCollection({ loader: file("src/data/talks.json"), schema: talkSchema }),
  posts: defineCollection({ loader: file("src/data/posts.json"), schema: postSchema }),
  caseStudies: defineCollection({
    loader: file("src/data/case-studies.json"),
    schema: caseStudySchema,
  }),
  notes: defineCollection({
    loader: glob({ base: "src/content/notes", pattern: "*.md" }),
    schema: noteSchema,
  }),
  projects: defineCollection({ loader: file("src/data/projects.json"), schema: projectSchema }),
};
