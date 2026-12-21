# Architecture

## System diagram

```mermaid
flowchart TD
  V[Visitor's browser] -->|types a description| I[POST /api/intake]
  I -->|limits and spend cap| DB[(Neon Postgres)]
  I -->|prompt + JSON schema| G[Gemini Flash-Lite]
  G -->|JSON, checked with Zod| I
  I -->|form lines, guesses marked| V
  V -->|user reviews and submits| E[Cost engine, in the browser]
  E --> R[Results]
  R -->|Create a share link| P[POST /api/reports]
  P -->|recalculates and saves| DB
  R -->|Email me this report| L[POST /api/leads]
  L -->|saves the lead| DB
  L -->|sends the link| M[Resend]
  DB --> S["/r/id: public page and preview image"]
```

## From plain English to the final report

1. The visitor describes their usage, or fills in the form by hand.
2. `/api/intake` checks that the intake is on, the text is at most 1,000 characters, this IP is within its limit and there is budget left. Only then does it call Gemini.
3. The answer must match a strict Zod schema. If one value is wrong, the whole answer is rejected and the visitor sees a message. The manual form always works.
4. The lines fill in the form, with guesses marked "inferred". **Nothing is calculated until the visitor submits.**
5. The cost engine runs in the browser. It is plain TypeScript with no AI, so results are instant and repeatable.
6. Sharing sends only the workload lines. The server runs the same engine again, so nobody can publish a report with made-up savings.
7. The report is saved with its result, so a shared link keeps its numbers when prices change.
8. Emails and company names go in a separate `leads` table. The public page only reads `reports`, so it has no way to show them.

## Why this stack

| Choice | Why |
| --- | --- |
| Next.js | A shared link needs its preview tags in the HTML the server sends, because social sites don't run JavaScript. A browser-only React app can't do that. |
| Strict TypeScript and Zod | TypeScript checks my own code. Zod checks what comes from outside: forms, saved data and the LLM. The types come from the schemas, so there is one definition. |
| Neon Postgres | The limits need one shared place that can check and update a count in a single step. It connects to Vercel directly. I planned Supabase, but my free projects were already used. |
| Gemini Flash-Lite | Filling in a form is a small job, and it was Google's cheapest Flash model without a shutdown date. |
| Tailwind | Fast to build with, and no component library to download. |

## Keeping LLM cost and latency bounded

| Limit | Value | When it is hit |
| --- | --- | --- |
| Input length | 1,000 characters | Rejected before any call |
| Output length | 4,096 tokens | A cut-off answer fails the schema and is rejected |
| Time | 10 seconds | The visitor gets a message and uses the form |
| Requests per IP | 5 per clock hour | HTTP 429 and a message |
| Spend | **$1 a day**, under the brief's $5 | The intake is off until midnight UTC. Everything else still works. |
| Kill switch | `INTAKE_ENABLED=false` | The box disappears |

The spend cap reserves the most a call could cost **before** making it, then corrects it to the real cost. Adding costs up afterwards would let several calls at the same moment all pass the check. In Postgres, checking and reserving is one statement. If the database can't be reached, no call is made.

The other endpoints are limited too: 20 saved reports and 5 emails per IP per clock hour. The lead form also has a hidden field that only bots fill in. IP addresses are stored only as hashes. This is a basic precaution, because a hash of an IP can be guessed by trying them all.

## What I'd change for 10,000 reports a day

10,000 reports a day is about 7 a minute, which Postgres handles easily. The engine runs in the browser, so it costs nothing extra. What would change:

1. **Spend cap:** at under a tenth of a cent per intake, 10,000 cost up to $10 a day. I'd raise the cap and cache answers for identical descriptions.
2. **Email:** move sending to a queue with retries, so a slow provider doesn't hold up the visitor.
3. **Preview images and shared pages:** cache them. A report never changes, so it only needs to be built once.
4. **Rate limits:** move to Redis or Vercel's firewall, and delete old rows. Now they stay forever.
5. **Offices behind one IP:** add a bot check instead of a low limit per IP.

## Cost engine

`src/lib/engine/optimize.ts` takes one workload line (a model, a task type, monthly volume, average tokens, a quality requirement, and how much of the traffic is cacheable or batchable). It returns today's cost, the optimized cost, a recommended model, its top 3 options, and the saving from each lever in USD a month. `optimizeWorkload` runs it on every line and adds up monthly and annual totals. It is a pure function: no I/O, and the same input always gives the same output.

### Lever order

Each lever is applied to the cost left over by the one before:

1. **Downgrade:** switch to the cheapest model, from any provider, whose tier for this task type meets the user's requirement (see MODEL_TIERS.md). A frontier requirement keeps the current model. We never recommend a model that costs more than today.
2. **Caching:** price the cacheable share of input tokens at the recommended model's cache prices. This is skipped if the model has no caching.
3. **Batch:** take the recommended model's batch discount off the batchable share of requests, on the cost after caching. This is skipped if the model has no batch API.
4. **Routing:** only when no downgrade happened, send a share of requests to the same provider's smallest model. This is skipped if that model is `not_suitable` for the task.
5. **Commitment:** take Meterline's 20% off whatever is left.

### Why this order

Each lever's saving is the cost before it minus the cost after it. Because each step starts from the previous step's result, the five savings add up exactly to today's cost minus the final cost, and no dollar is counted twice. A test checks this for every model, task type and requirement.

The steps are calculated on unrounded numbers. The bill after each step is then rounded to cents, and each saving is the difference between two rounded bills. The rounded savings therefore still add up to the rounded total, to the cent.

Imagine instead that caching and batch were each measured against today's bill on its own. Each would claim the same dollars, because caching makes the bill smaller and batch then discounts a smaller bill. The total would come out higher than the real saving.

The order also follows how the decisions depend on each other:

- **Model first:** caching and batch prices belong to a model. You can only price them once you know which model you will run.
- **Caching before batch:** batch is a percentage off the bill. Applying it after caching discounts the bill you will actually pay.
- **Routing only if the model was kept:** routing sends easy requests away from an expensive model. If the downgrade already replaced that model, there is nothing left to route away from, and counting both would double-count.
- **Commitment last:** it is a flat percentage off the final bill, so it has to come after everything else.

### Assumptions

| Constant | Value | Why |
| --- | --- | --- |
| `CACHE_HIT_RATE` | 90% | A prefix reused all day (system prompt, tool list, shared document) misses the cache only when the cache expires. So 9 reads per write is a cautious steady-state guess. The other 10% are billed as cache writes, or at the normal input price when the provider lists no write price. |
| `ROUTABLE_SHARE` | 30% | The share of requests easy enough for the provider's smallest model, such as short lookups, greetings and yes/no answers. This is an assumption, not a measurement. |
| `COMMITMENT_DISCOUNT` | 20% | Meterline's flat committed-capacity discount, as given in the brief. |

### Known limits

- **Batch plus caching:** some providers give both discounts on the same tokens and some do not (`batchStacksWithCache` in `prices.ts`). Groq says they do not stack. Mistral's docs do not say, so we assume they do not. For these, each batchable request gets only the larger discount.
- **Tiers:** tiers come from public benchmarks and, where none exist, judgment (MODEL_TIERS.md). They describe the model at its top setting, not the user's own prompts.
- **Ties:** when two models cost the same, the current model wins, then providers in alphabetical order. That keeps results deterministic.
