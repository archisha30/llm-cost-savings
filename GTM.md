# GTM

Numbers marked (guess) are my assumptions. Nothing here has been measured yet.

## Target user

The **founding engineer or first engineering lead at a seed to Series A B2B SaaS company** (about 5 to 40 people) with one or two LLM features in production and an API bill of $2,000 to $20,000 a month. They chose the model, they own the bill, and nobody has a FinOps role. Below that range, saving money isn't worth an afternoon. Far above it, somebody is already working on it.

## The moment they need this

The monthly invoice arrives and is noticeably higher than the last one, and a founder asks "why is this so high, and can we get it down?" The engineer picked a flagship model at launch and never went back. They search for:

- "reduce openai api costs"
- "claude vs gpt pricing calculator"
- "prompt caching savings"
- "cheaper alternative to" plus the model they use

They want a number they can paste into Slack before the next standup. That is why the tool asks for no login and shows the result first.

## Where they spend time

- **Hacker News**, especially Show HN and pricing-change threads
- **Reddit:** r/LLMDevs, r/LocalLLaMA, r/OpenAI, r/SaaS
- **Communities:** the MLOps Community Slack, the Latent Space Discord and the OpenAI developer forum
- **Newsletters:** Latent Space, TLDR AI
- **X:** people who post model price comparisons whenever a new model launches

## First 100 users in 30 days, no paid budget

"User" means someone who completes a report.

| Days | What I do | Reports (guess) |
| --- | --- | --- |
| 1-7 | Message 40 engineers and founders who have publicly complained about an LLM bill. Offer to run their numbers with them, and fix whatever confuses them. | 15 |
| 8-10 | Show HN: "I compared 16 LLM prices to see what our bill should be". Link to the price sources and quality tiers, because HN readers will check. | 50 |
| 11-20 | Answer existing "how do I cut my API bill" threads on Reddit and forums with the actual maths, and link the tool only where it answers the question. | 20 |
| 21-30 | Publish one teardown: a typical support bot, priced on all 16 models, with the maths shown. Post it the same day a provider changes a price. | 15 |

If Show HN flops, I would double the direct messages, because they don't depend on one lucky day.

**Shared reports** are the growth loop. An engineer sends the link to their founder, and the preview shows the saving. That puts the tool in front of the person who approves the budget.

## The channel only Meterline could use

Meterline's gateway sees real requests: which model, how many tokens, and how much of each prompt repeats. So every customer could get a **pre-filled report on their monthly invoice**, based on measured traffic instead of guesses, with a link to share. Customers know other founders with the same bill. A standalone calculator can't copy this, because it doesn't have the traffic.

## What a good week 1 looks like

This is the first week after the Show HN post.

| Measure | Good (guess) |
| --- | --- |
| Reports completed | 60 |
| Visitors who complete a report | 30% |
| Reports showing over $1,000 a month in savings | 9 (15%) |
| Emails left after seeing results | 6 (10%) |
| Calls booked | 1 |

The one I'd watch is completion. If fewer than 15% of visitors finish, the form is the problem, and more traffic won't help.
