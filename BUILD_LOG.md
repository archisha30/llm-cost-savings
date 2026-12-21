# Build Log

## Day 1 — 2026-12-15
**Hours worked:** 3
**Shipped today:**
- Read the full brief, worked out the scope and a day-by-day plan, and chose the stack (Next.js over a Vite SPA because shareable report URLs need server-rendered Open Graph tags).
- Next.js App Router + TypeScript (strict) + Tailwind + ESLint scaffold, pushed to GitHub.
- Vitest set up; `lint`, `typecheck` and `test` npm scripts.
- GitHub Actions CI that runs lint, typecheck and tests on every push to `main`. It is green.
- Folder skeleton for the engine, pricing, intake and app code.
- `WorkloadLine` Zod schema with its TypeScript type inferred from it, plus tests for valid and invalid input.
- Doc skeletons and `.env.example` (placeholder names only, no secrets).
- Used Claude Code for the scaffolding.

**Learned:**
- Next.js generates some TypeScript types (e.g. `LayoutProps`) into `.next/`, which is gitignored. Plain `tsc --noEmit` passed on my machine but failed on a fresh clone. Running `next typegen` first fixes it, so testing a clean clone before trusting CI was worth it.
- Inferring the type from the Zod schema (`z.infer`) keeps one source of truth: TypeScript checks my own code at build time, and Zod checks outside data (user input, LLM output) at runtime.
- GitHub Actions' own steps have a runtime too. `checkout@v4` and `setup-node@v4` ran on Node 20, which is being retired, so I upgraded them to v7 (Node 24) after reading the release notes for breaking changes.

**Stuck on:**
- Vitest 5 wouldn't install next to the scaffold's `@types/node@20`. I bumped the types to v22 to match my local Node instead of forcing the install.
- My first push failed because I pasted a command with placeholder text (`<your-username>`) still in it. I created the repo with `gh repo create` instead.
- Haven't picked a product name yet (README still says `[NAME]`).

**Tomorrow:** Collect real prices from each provider's official pricing page into PRICING_SOURCES.md, start MODEL_TIERS.md, and send messages to set up the 3 customer calls.

## Day 2 — 2026-12-16
**Hours worked:** 0.5
**Shipped today:** Named the product Rightsize (engineers know "rightsizing" from cloud cost work, so the name explains the tool to the target user in one word). Added the ModelPrice type for the pricing table.
**Learned:** Prices need cache and batch fields per model, not just input/output, because those levers differ by provider.
**Stuck on:** Very little time today. Behind on pricing research.
**Tomorrow:** Collect prices for all 6 providers from official pages into the pricing table and PRICING_SOURCES.md, start MODEL_TIERS.md, start the cost engine.

## Day 3 — 2026-12-17
**Hours worked:** 2
**Shipped today:**
- Pricing table for 14 models from 5 providers (Anthropic, OpenAI, Google Gemini, Mistral, DeepSeek): input, output, cache write/read and batch discount, each with its official source URL and check date. Used Claude Code to fetch each official pricing page and check every number against the page itself.
- PRICING_SOURCES.md, generated from the code by a script (`npm run pricing:sources`) so the doc can't drift from the data.
- `getPrice` lookup that throws a clear error for an unknown model, so a missing price can never count as $0.
- First cost-engine function: current monthly cost per workload line, with hand-worked tests (including 0 requests = $0).

**Learned:**
- Providers price the same levers very differently: cache writes cost extra on Anthropic and OpenAI but are free (implicit) on Gemini 4 and DeepSeek, Gemini Flash-Lite charges cache storage per hour, DeepSeek has peak/off-peak pricing instead of a batch API, and Haiku costs more above 100K-token prompts. That's why ModelPrice needed a `notes` field.
- Official pricing pages move and change: OpenAI's and Gemini's pages had new URLs, and Gemini's cache pricing changes on 2027-01-12. Recording a source URL and check date per price is what makes the numbers defensible.
- Tests use a fixed test price instead of real prices, so updating prices won't break the engine tests.

**Stuck on:**
- Llama: Groq lists its Llama models as "Contact Sales" and Together lists Llama only under fine-tuning, so there's no official per-token price yet. The first commit message says "six providers" but only five are priced.
- DeepSeek only lists two models, so it has no mid tier.
- Choosing which model is flagship / mid / small per provider is a judgement call the pages don't make for me.

**Tomorrow:** 

## Day 4 — 2026-12-18
**Hours worked:** 3
**Shipped today:**
- Sixth provider: GPT-OSS 120B and 20B on Groq (open-weight models on a hosted provider), with input, cached-input and batch prices from Groq's official docs. PRICING_SOURCES.md regenerated.
- MODEL_TIERS.md and `tiers.ts`: a quality tier for every model on every task type, each backed by a public benchmark (Artificial Analysis evaluations, LMArena) or marked as judgment with a reason. Used Claude Code to fetch the leaderboards and read the scores from the pages.
- Cost engine (`optimizeLine` / `optimizeWorkload`): applies downgrade, caching, batch, routing and the Meterline 20% commitment in a fixed order, and returns the recommended model, top 3 options and the saving from each lever.
- Engine tests with hand-worked numbers, including one that checks the lever savings add up exactly to the total saving for every model, task type and requirement.
- "Cost engine" section in ARCHITECTURE.md: the lever order, why that order, and the 90% / 30% / 20% assumptions.

**Learned:**
- Applying each lever to the cost the previous one left behind is what stops double-counting. If caching and batch were both measured against the original bill, they would both claim the same dollars.
- Three tiers weren't enough. If every model counts as "cheapest that works", the cheapest model in the table gets recommended for everything, even agentic work where it scores under 1%. So I added a `not_suitable` tier.
- Benchmarks don't cover every task type. There is no current benchmark for classification or summarisation, so those placements are judgment and say so.

**Stuck on:**
- Groq and Together list Llama as "contact sales" with no public per-token price, so I used GPT-OSS 120B and 20B on Groq as the open-weight provider. Groq only offers two sizes, so that provider has flagship and small but no mid tier.
- Groq's batch discount doesn't stack with its caching discount, but the engine stacks them for every provider, so it slightly overstates savings on Groq lines that use both.

**Tomorrow:** Fix tier strictness, rounding and Groq stacking; build the input form with saved state and the AI plain-English intake.

## Day 5 — 2026-12-19
**Hours worked:** 0
**Shipped today:** Nothing. I was studying for my end-semester exams.

**Tomorrow:** Do the work planned for today: engine fixes, the input form and the AI plain-English intake.

## Day 6 — 2026-12-20
**Hours worked:** 4
**Shipped today:**
- Engine fixes: every money value is rounded to cents and the lever savings still add up exactly. Batch and cache discounts no longer stack where the provider's docs don't support it (Groq, Mistral).
- Tighter quality tiers: each provider's smallest model now has a ceiling, so good-enough chat no longer jumps from a flagship to the smallest model for a 99% saving. MODEL_TIERS.md lists every change with its reason.
- A warning when the recommended model is from a different provider.
- Multi-line workload form with inline errors, keyboard support and state that survives a reload. Results are raw JSON for now.
- Plain-English intake (`POST /api/intake`, Gemini Flash-Lite): fills in the form and marks guessed values as "inferred". It has a 10-second timeout, strict schema checks, a limit of 5 requests per IP per hour, a $1 daily cap and a kill switch.
- PROMPTS.md with the full prompt, the output schema and the reason for each rule. The test suite is now 88 tests, and none of them call a real LLM.
- Used Claude Code to write the code and tests, and to re-read the provider docs and benchmark pages.

**Learned:**
- Benchmarks move quickly. Artificial Analysis released new versions of two benchmarks after I read them on 18 Dec, which moved Claude Sonnet 5.5 and gpt-6.2-sol from frontier to good_enough for agentic work. Recording the version and check date next to each score is what made that visible.
- A spend cap has to set the money aside before the call, not add it up afterwards. Otherwise several calls at the same moment can all pass the check and go over the cap together.
- Lint, typecheck and tests can all pass while the production build fails. Reading the kill switch on the page broke `next build`, and only running the build showed it.

**Stuck on:**
- No work on 19 Dec because of my end-semester exams, so the work planned for Day 5 landed a day late.
- Good-enough classification, summarisation and RAG still recommend Claude Haiku 5.5 over a flagship for about 99% savings. A benchmark supports it for RAG, but the other two are judgment.
- deepseek-flash scores 75.8% on the agentic benchmark, but my smallest-model rule caps it at cheapest_that_works.
- The rate limit and daily cap are in memory, so they reset on restart and aren't shared between servers until Supabase is in.
- The intake has had only one test against the real Gemini API so far, using the brief's example. It worked: two workloads in about 3 seconds, with guesses marked as inferred. Messier descriptions are still untested.

**Tomorrow:** Results page, deploy, required docs, submit. Exam in the morning, so limited time.

## Day 7 — 2026-12-21
**Hours worked:** 4
**Shipped today:**
- Results page: headline savings, a bar for each lever, a card per workload with its reason and top 3 models, and honest messages when there is little or nothing to save.
- Shareable reports at `/r/<id>` with a preview image showing the yearly saving. The server recalculates the savings, and emails and company names never appear on the page.
- Email capture after the results, with the report link sent through Resend.
- The intake rate limit and the $1 daily cap now live in Neon Postgres, so every server shares them. I planned Supabase, but both of my free projects were in use.
- The live site on Vercel, with the AI intake on. Lighthouse mobile: Performance 99 to 100, Accessibility 100, Best Practices 100.
- An intake prompt fix and one retry when Gemini is overloaded.
- README, architecture, tests, go-to-market, unit economics, metrics, landing copy and retro. Used Claude Code to write the code and tests, and the first drafts of these documents.

**Learned:**
- A schema checks the shape of an AI answer, not its meaning. "Cheapest option pls" came back as valid JSON that said the team already uses the cheapest Claude model.
- Telling the model what not to do didn't fix that. Naming the exact case and the right answer did.
- Settings changed in Vercel do nothing until the next deploy.

**Stuck on:**
- Customer conversations. I have short notes from two people and no third conversation, because I started asking far too late. CUSTOMER_CONVERSATIONS.md says exactly what is missing.
- Gemini sometimes returns HTTP 503. One retry helps, and the manual form covers the rest.
- Resend only delivers to my own address until I verify a domain. The page shows the link either way.

**Tomorrow:** Submitted. Next would be three proper conversations with people who pay an API bill, and a usage-file import so nobody has to guess token counts.
