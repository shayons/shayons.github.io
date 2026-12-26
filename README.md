# Shayon Sanyal

[![Visit Shayon Sanyal’s site. Agents, retrieval, evals and PostgreSQL.](public/og.png)](https://shayons.github.io/)

Principal Solutions Architect and agentic AI tech lead for Databases at AWS. I work at
the intersection of AI and databases, helping teams turn ambitious ideas into production systems
that are reliable, measurable, and safe to operate. Talks, writing, and code live at **[shayons.github.io](https://shayons.github.io/)**.

## Highlights

- **AWS re:Invent 2026.** I presented four sessions: agentic hybrid retrieval (DAT410), governed
  agentic AI search (DAT416), eval-driven skills for Aurora PostgreSQL operations (DAT432), and
  stateful agentic AI workflows (DAT307). [All talks](https://shayons.github.io/talks/)
- **Open-source builds.**
  [AgentEats](https://github.com/aws-samples/sample-eval-driven-agent-skills-for-aurora-postgresql),
  [Pellier](https://github.com/aws-samples/sample-pellier-agentic-search-apg),
  [Mosaic](https://github.com/aws-samples/sample-agentic-hybrid-retrieval-aurora-postgresql),
  [Meridian](https://github.com/aws-samples/sample-stateful-agentic-ai-workflows-aurora-mcp-agentcore),
  and the
  [Build Agentic AI Applications with pgvector on Amazon Aurora PostgreSQL](https://github.com/aws-samples/aurora-postgresql-pgvector)
  workshop on aws-samples.
- **Notebook.** Short pieces on engineering decisions, starting with
  [when an exact scan beats a vector index](https://shayons.github.io/notes/exact-scan-beats-vector-index/).
- **Writing.** AWS Database Blog posts, including
  [Ring’s billion-scale semantic video search](https://aws.amazon.com/blogs/database/rings-billion-scale-semantic-video-search-with-amazon-rds-for-postgresql-and-pgvector/)
  and
  [billion-scale vectors with S3 Vectors and Aurora PostgreSQL](https://aws.amazon.com/blogs/database/query-billion-scale-vectors-with-sql-integrating-amazon-s3-vectors-and-aurora-postgresql/).
  [All writing](https://shayons.github.io/blog/)
- **Production work.** [Case studies](https://shayons.github.io/#work) on large migrations,
  retrieval over 100–200B embeddings, and multi-region PostgreSQL design.

## Contact

Email [shayons@amazon.com](mailto:shayons@amazon.com) or
[shayon.sanyal@gmail.com](mailto:shayon.sanyal@gmail.com), or find me on
[LinkedIn](https://www.linkedin.com/in/shayonsanyal/) and [GitHub](https://github.com/shayons).

## Develop

Astro on Node.js 26. Notebook articles are Markdown files in
[src/content/notes](src/content/notes). Everything else lives in [src/data](src/data), with schemas
in [src/content/schemas.mjs](src/content/schemas.mjs).

```sh
nvm install && npm ci
npm run dev      # http://localhost:4321
npm run verify   # format, types, unit tests, build, browser and accessibility tests
```

Each merge to `main` is verified and published by the [Pages workflow](.github/workflows/deploy.yml).
