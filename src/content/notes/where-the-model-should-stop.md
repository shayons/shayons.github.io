---
title: Where the LLM should stop and deterministic code should begin
date: "2026-12-26"
summary: Let the model interpret and propose. Let code decide identity, limits, and whether something has already happened.
---

A model is good at working out what someone means. It is a poor place to keep a rule. My test for
where to draw the line is one question: if the model gets this wrong, does someone see a worse
answer, or does something happen that should not have?

A worse answer can stay with the model. The other kind belongs in code.

## Limits

In [Pellier](https://github.com/aws-samples/sample-pellier-agentic-search-apg), an agent investigates
a support case and proposes a store credit, and a person approves it. The limit is $100. You could
write that in the prompt, and it would work most of the time.

Instead, a Cedar policy checks the amount before the tool runs. A request for $100.01 is denied at the
gateway, and no credit row is written. The model can be wrong, confused or manipulated, and the
answer to $100.01 is still no.

## Identity

Models fill in arguments, and a customer ID is an argument. In
[Meridian](https://github.com/aws-samples/sample-stateful-agentic-ai-workflows-aurora-mcp-agentcore),
the signed-in setup takes the traveler from the verified token, so the model cannot choose
another one. Row-level security checks again in the database.

## Whether it already happened

This is the one that gets missed. An agent places a hold, the database commits it, and the reply is
lost on the way back. The agent sees an error. The reasonable thing to do is try again, and now there
are two holds.

No prompt fixes this, because the model does not know what happened. Meridian saves a request ID
before the hold runs, and a unique constraint allows one hold per ID:

```sql
INSERT INTO hold_requests (journey_id, hold_request_id, booking_id)
VALUES ($1, $2, $3)
ON CONFLICT (journey_id, hold_request_id) DO NOTHING;
```

A retry with the same ID finds the first hold instead of making a second. (The real function records
a few more columns and checks who is asking.)

## What stays with the model

Plenty: reading the question, choosing which searches to run, weighing what came back, writing the
explanation, and proposing the action. The pattern is the same each time. The model proposes, and code
decides whether the proposal is allowed, who it is for, and whether it has been done before.
