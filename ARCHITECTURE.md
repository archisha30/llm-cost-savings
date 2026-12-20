# Architecture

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

- **Groq batch:** Groq's batch discount does not stack with its caching discount. On Groq, batched requests are billed at half the list price rather than half the cached price. The engine applies batch after caching for every provider, so it slightly overstates the saving on a Groq line that uses both.
- **Tiers:** tiers come from public benchmarks and, where none exist, judgment (MODEL_TIERS.md). They describe the model at its top setting, not the user's own prompts.
- **Ties:** when two models cost the same, the current model wins, then providers in alphabetical order. That keeps results deterministic.
