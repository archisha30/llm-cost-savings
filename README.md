# Rightsize

Rightsize shows engineers and founders what their LLM API workloads cost today, and how much cheaper models, prompt caching, batch pricing and routing would save. You describe your usage in plain English or fill in a form, and get a sourced breakdown you can share. It is built for small teams that picked one model at launch and never went back to check.

**Live:** https://llm-cost-savings.vercel.app

**Demo video (1:21, captions, no sound):** https://youtu.be/BcSBgxrwJis

## Screenshots

![Form for describing each LLM workload](docs/screenshots/form.png)

![Results with savings, levers and a recommendation per workload](docs/screenshots/results.png)

![Preview image shown when a report link is shared](docs/screenshots/share-preview.png)

## Quick start

You need Node 22.

```bash
git clone https://github.com/archisha30/llm-cost-savings.git
cd llm-cost-savings
npm ci
npm run dev
```

Open http://localhost:3000. The calculator works with no setup. The features below need environment variables, which go in `.env.local` (see `.env.example`):

| Variable | Needed for |
| --- | --- |
| `DATABASE_URL` | Share links, email capture and shared limits (Neon Postgres) |
| `GEMINI_API_KEY` | Plain-English intake |
| `INTAKE_ENABLED` | Set to `false` to turn the intake off |
| `RESEND_API_KEY` | Sending the report by email |
| `RESEND_FROM` | Sending to anyone but yourself. Needs a domain verified in Resend. |
| `NEXT_PUBLIC_SITE_URL` | Your own domain. Optional on Vercel. |

To create the database tables, put `DATABASE_URL` in `.env.vercel.local` (or run `npx vercel env pull .env.vercel.local`), then run `npm run db:setup`.

Before pushing, run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`.

**To deploy:** import the repo in Vercel, connect a Neon database under Storage, add the variables above and run `npm run db:setup` once. Every push to `main` then deploys.

## Decisions

1. **AI fills in the form and never does the maths.** Costs come from plain, tested code, so the same input always gives the same answer. The cost is that people have to review what the AI guessed.
2. **Lower savings people believe, over bigger ones they don't.** A provider's smallest model can't count as "good enough" for chat, code or agentic work. This hides a few real savings, but a 99% saving makes engineers doubt every other number.
3. **One wrong value rejects the whole AI answer.** Keeping the good half would be more helpful until someone missed the bad half. Instead they get a clear message and the manual form.
4. **Share links are created by a button, not automatically.** Automatic links would spread further. But a public page showing a company's volumes should be something they chose.
5. **A shared report keeps the numbers it had when it was made.** Recalculating would stay current, but the figure in someone's Slack thread would change under them.

## Known limits

- Emails reach only the Resend account owner until a domain is verified. The address is still saved, and the page says so and shows the link.
- "Tell me when prices drop" stores the signup, but nothing sends those alerts yet.
- The call request is stored with the lead. There is no calendar, because Meterline is a fictional company.
- The 90% cache hit rate and the 30% of easy requests are assumptions, explained in [ARCHITECTURE.md](ARCHITECTURE.md).

## More

[Architecture](ARCHITECTURE.md) · [Price sources](PRICING_SOURCES.md) · [Quality tiers](MODEL_TIERS.md) · [Prompts](PROMPTS.md) · [Tests](TESTS.md) · [Build log](BUILD_LOG.md) · [Retro](RETRO.md)
