---
title: When an exact scan beats a vector index
date: "2026-12-26"
summary: If every query is limited to one user, the size of the whole table stops mattering. Count the rows a query must compare before you build an index.
---

The usual question is how many vectors you have. The useful question is how many vectors one query
has to look at.

[Ring’s video search](https://aws.amazon.com/blogs/database/rings-billion-scale-semantic-video-search-with-amazon-rds-for-postgresql-and-pgvector/)
stores 100–200 billion embeddings in PostgreSQL and has no vector index. That sounds reckless until
you see the query. A person only ever searches their own footage, and one person’s footage is a
partition of about 1 GB. With 768 dimensions at half precision, a vector takes about 1.5 KB, so 1 GB
holds fewer than 700,000 of them. That is a small table.

## What the index would cost

An approximate index such as HNSW is a trade. You give up some recall and get speed. It also has
costs that are easy to miss:

- **Writes.** Every new embedding has to be placed in the graph. Ring adds about two billion a day.
- **Filters.** pgvector applies a `WHERE` clause after it scans an approximate index. With the default
  `hnsw.ef_search` of 40, a filter that matches 10% of rows leaves about four results. Iterative
  scans, added in pgvector 0.8.0, help by reading further into the index, which takes more work.
- **Plans.** Ring found that with indexes in place, the planner preferred them to a parallel scan.
  Removing them let up to 16 workers read a partition at once.

An exact scan has one cost. It reads everything you point it at.

## When I would start with a scan

I would start without an index when all three of these hold:

1. Every query carries a filter you can partition or index on, such as a user, tenant or device.
2. What remains after the filter is small, and you know how large the biggest case is.
3. A missed result is a real failure, not a slightly worse ranking.

If the filter is optional, or one tenant holds half the data, the argument falls apart. Build the
index.

## Test the slow case

The risk moves from recall to storage. Ring’s early tests ran on warm caches and looked fine. In
production, cold partitions took over 10 seconds, until the team began loading them into memory
ahead of time. So measure the first query, not the tenth, and look at what it read:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT event_id
FROM embeddings
WHERE user_id = $1
ORDER BY embedding <#> $2
LIMIT 20;
```

If the scan is fast enough when `shared read` is high, you may not need the index at all.
