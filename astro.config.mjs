import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://shayons.github.io",
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  // Code in notes takes the page’s own colors, so it follows the light and dark themes.
  markdown: { syntaxHighlight: false },
  integrations: [sitemap({ filter: (page) => !/\/404(\/|\.html)?$/.test(page) })],
});
