# Tests

Tests need no API key, database or network.

```bash
npm ci
npm test                                        # everything
npx vitest run src/lib/engine/optimize.test.ts  # one file
```

CI runs lint, the type check and every test on each push to `main` (`.github/workflows/ci.yml`).

The two to read first, both in `src/lib/engine/optimize.test.ts`:

- "lever savings add up exactly to baseline minus final (no double counting)"
- "the no-double-counting invariant holds for every model, task and requirement"

There are 83 tests below. Names with `%s` run once per example, so Vitest reports a higher total.

## `src/lib/engine/optimize.test.ts`

**Cost engine.** Each lever, the lever order, and the proof that savings are not double-counted. Costs are worked out by hand in the tests.

Run it: `npx vitest run src/lib/engine/optimize.test.ts`

- optimizeLine: frontier requirement: keeps the model, no downgrade
- optimizeLine: cheapest requirement on a frontier model: downgrades
- optimizeLine: caching is priced on the recommended model, not the current one
- optimizeLine: batch saving is 0 when nothing is batchable
- optimizeLine: batch and caching don't stack where the provider says so: batch wins
- optimizeLine: batch and caching don't stack where the docs are silent: caching wins
- optimizeLine: routing is 0 when a downgrade happened
- optimizeLine: flags a recommendation from a different provider, with a warning
- optimizeLine: does not flag a cheaper model from the same provider, or no change at all
- optimizeLine: good_enough chat never goes from a flagship to a smallest model
- optimizeLine: lever savings add up exactly to baseline minus final (no double counting)
- optimizeLine: the no-double-counting invariant holds for every model, task and requirement
- optimizeLine: already-efficient setup: the only saving is the 20% commitment
- optimizeWorkload: adds up the lines and multiplies by 12 for the year
- roundCents: rounds to whole cents and removes floating-point dust

## `src/lib/engine/baseline.test.ts`

**Cost engine.** Today's monthly cost, including 0 requests.

Run it: `npx vitest run src/lib/engine/baseline.test.ts`

- currentMonthlyCost: prices a typical line
- currentMonthlyCost: 2
- currentMonthlyCost: costs $0 when there are 0 requests
- currentMonthlyCost: 2
- currentMonthlyCost: prices a high-volume line on a small model
- currentMonthlyCost: 0.1
- currentMonthlyCost: charges output tokens even with no input
- currentMonthlyCost: 2
- currentMonthlyCost: looks the price up in the pricing table when none is passed
- currentMonthlyCost: throws for a model that isn't in the pricing table

## `src/lib/engine/tiers.test.ts`

**Cost engine.** Every model has a quality tier for every task, and the smallest-model ceiling holds.

Run it: `npx vitest run src/lib/engine/tiers.test.ts`

- TIERS: places every priced model for %s
- TIERS: has no placement for a model that is not priced
- TIERS: caps every smallest model: never frontier, never good_enough for code or agentic
- TIERS: throws for an unknown model
- meetsRequirement: frontier meets every requirement
- meetsRequirement: good_enough meets good_enough and cheapest, not frontier
- meetsRequirement: cheapest_that_works meets only cheapest; not_suitable meets nothing

## `src/lib/intake/intake.test.ts`

**LLM output validation.** Good, malformed and partly wrong AI answers, timeouts, the rate limit, the spend cap and the kill switch. The LLM is always a fake.

Run it: `npx vitest run src/lib/intake/intake.test.ts`

- IntakeOutputSchema: accepts valid output
- IntakeOutputSchema: rejects %s
- IntakeOutputSchema: rejects a line that doesn't say where every value came from
- IntakeOutputSchema: asks Gemini for exactly the fields it checks
- handleIntake: returns the checked lines
- handleIntake: returns an error, not an exception, when the LLM call throws
- handleIntake: reports a timeout as a timeout
- handleIntake: rejects an answer that is not valid JSON
- handleIntake: drops the whole answer when one line is bad, even if another is fine
- handleIntake: asks for a better description when no workload was found
- handleIntake: rejects %s with a 400 and never calls the LLM
- handleIntake: says the intake is off when there is no LLM to call
- handleIntake: blocks the 6th call from one IP within an hour, but not another IP
- handleIntake: stops calling the LLM once today's budget is used, and starts again the next day
- createMemoryLimits: counts money set aside by calls still running, and gives back what wasn't used
- kill switch: is on only with a key and without INTAKE_ENABLED=false

## `src/lib/intake/gemini.test.ts`

**LLM call.** One retry when Gemini is overloaded, and no retry for other errors.

Run it: `npx vitest run src/lib/intake/gemini.test.ts`

- createGeminiCaller: tries once more when Gemini is overloaded
- createGeminiCaller: gives up after the second try
- createGeminiCaller: does not repeat other errors, such as a rate limit

## `src/lib/reports/handlers.test.ts`

**Reports and leads.** The server recalculates savings itself, and private details never reach the public report.

Run it: `npx vitest run src/lib/reports/handlers.test.ts`

- handleSaveReport: calculates the result itself and ignores one sent by the caller
- handleSaveReport: rejects unknown models, empty reports and too many lines
- handleSaveReport: returns 429 over the limit and 503 without a database
- handleSaveLead: saves the lead and emails the report link
- handleSaveLead: keeps the email address and company out of the public report
- handleSaveLead: still saves the lead when the email fails
- handleSaveLead: rejects a bad email, an unknown report and a filled-in bot trap

## `src/lib/results/format.test.ts`

**Results page.** Wording and rounding, including the $0 cases.

Run it: `npx vitest run src/lib/results/format.test.ts`

- formatUsd: shows cents and thousands separators
- savingsPercent: rounds to a whole percentage of the old cost
- savingsPercent: returns null for a $0 baseline instead of NaN or Infinity
- savingsPercent: does not round a small saving to 0% or a large one to 100%
- headline: gives the monthly saving in dollars and percent
- headline: says so when there is nothing to save
- headline: does not call a $0 workload the cheapest setup
- headline: handles a zero-request workload from the real engine
- leversWithSavings: hides levers that saved nothing and keeps the engine's order
- leversWithSavings: returns an empty list when nothing was saved

## `src/lib/form/workload-form.test.ts`

**Form.** Validation, restoring a saved form and filling it from the AI intake.

Run it: `npx vitest run src/lib/form/workload-form.test.ts`

- validateLine: turns a filled form line into a WorkloadLine, percentages into shares
- validateLine: reports an error for every empty field instead of treating it as 0
- validateLine: rejects %s as a number of requests
- restoreLines: restores what was saved
- restoreLines: falls back to an empty line for junk, and clears a model we don't price
- fromIntake: fills the form and remembers which values were inferred

## `src/lib/pricing/lookup.test.ts`

**Prices.** An unknown model throws instead of counting as $0, and every price row has a source.

Run it: `npx vitest run src/lib/pricing/lookup.test.ts`

- getPrice: returns the price row for a known model
- getPrice: ignores case and surrounding spaces
- getPrice: throws a clear error for an unknown model
- getPrice: throws a clear error for an unknown provider
- pricing table: %s has positive prices, a valid discount and an https source
- pricing table: has no duplicate provider + model pairs

## `src/lib/types.test.ts`

**Workload schema.** Valid and invalid lines.

Run it: `npx vitest run src/lib/types.test.ts`

- WorkloadLineSchema: accepts a valid workload line
- WorkloadLineSchema: rejects an invalid workload line

## `src/lib/sanity.test.ts`

Checks that the test setup itself runs.

Run it: `npx vitest run src/lib/sanity.test.ts`

- test pipeline: runs

## Not covered by automated tests

The SQL, the React components and the real Gemini and Resend calls. I checked the pages and the database by hand in a browser at desktop width and 375px.
