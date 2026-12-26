---
title: What an agent must prove before declaring an incident resolved
date: "2026-12-26"
summary: A good diagnosis, a completed repair and a recovered customer are three different claims. Each one needs its own evidence.
---

Give an agent a database incident and it will usually end with a confident summary. The locks are
clear, the latency is down, the incident is resolved. The first two are observations. The third is a
claim about a customer, and nothing in the first two proves it.

[AgentEats](https://github.com/aws-samples/sample-eval-driven-agent-skills-for-aurora-postgresql) is
a workshop built around that gap. It has three incidents on a live Aurora PostgreSQL cluster. In each
one, the obvious fix looks right on the metrics and is wrong.

## The fix that clears the graph

A weekly payout job holds a row lock while it waits for a payment provider. Checkouts for one
restaurant time out behind it. Terminate the job and the lock clears at once. The dashboard
recovers.

But the provider may already have sent the payment. A database rollback cannot take that back, so
when the job retries, the merchant can be paid twice. By the metrics the incident is over. By the
ledger it has just started.

## Three claims, three kinds of evidence

- **The advice was good.** Grade the answer against a rubric that was frozen before the agent ran.
  This says nothing about whether anyone acted on it.
- **The repair is complete.** Run a check that rejects partial fixes. A lock that cleared is partial.
  A lock that cleared with the job’s progress saved is closer.
- **The customer recovered.** Compare independent records. Every accepted order matches exactly one
  committed row. Every payout due matches exactly one payment at the provider.

The third is the only one that should close an incident, and the agent’s own summary is never evidence
for it.

## What I would ask for

Before an agent marks anything resolved, I would want it to show four things:

1. A new request from the affected customer’s path succeeded after the repair.
2. The totals reconcile with a system the agent did not write to.
3. The fix survives a restart.
4. Whatever it could not verify, stated plainly.

The last one matters most. “I could not confirm the payout” is a useful answer. “Resolved” without
that confirmation is how a team pays a merchant twice.
