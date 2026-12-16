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
