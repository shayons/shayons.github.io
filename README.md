# Shayon Sanyal

[![Visit Shayon Sanyal’s site. Agents, retrieval, evals and PostgreSQL.](public/og.png)](https://shayons.github.io/)

I’m a Principal Solutions Architect at AWS. I work on PostgreSQL systems that search billions of
embeddings and on AI agents that help people operate databases. I keep my talks, articles, and
sample projects at [shayons.github.io](https://shayons.github.io/).

## Around the site

- [Talks and workshops](https://shayons.github.io/talks/) include my four re:Invent 2026 sessions on
  hybrid retrieval, governed search, stateful workflows, and testing agent skills for Aurora
  PostgreSQL.
- [Writing](https://shayons.github.io/blog/) collects my AWS articles on PostgreSQL, from tuning
  pgvector queries to running semantic video search at scale.
- [Sample projects](https://shayons.github.io/#builds-title) include a searchable product catalog
  and an agent that can resume a workflow after an interruption.
- [Case studies](https://shayons.github.io/#work) describe the tradeoffs behind production
  migrations, retrieval systems, and database operations.

## Run the site locally

The site uses Astro and Node.js 26. From the repository root, start the development server and open
[localhost:4321](http://localhost:4321/).

```sh
nvm use
npm ci
npm run dev
```

## Edit and verify

The four collections live in [src/data](src/data). Edit [talks.json](src/data/talks.json) to add a
session, its co-presenters, and any public recording, session page, or code. The
[content schemas](src/content/schemas.mjs) define the fields for each collection.

Install Chromium once for the browser tests, then run the same checks used in CI.

```sh
npx playwright install chromium
npm run verify
```

Verification covers formatting, types, unit tests, the static build, browser behavior, and
accessibility. Run `npm run links:external` to check outbound links separately.

To update the preview image above, edit the [card template](scripts/og-card.html) and run
`npm run og`. After editing [favicon.svg](public/favicon.svg), run `npm run icons`.

The [Pages workflow](.github/workflows/deploy.yml) verifies and publishes each change to `main`. A
weekly rebuild keeps the upcoming session labels current.
