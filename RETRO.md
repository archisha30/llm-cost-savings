# Retro

## 1. The hardest bug I hit, and how I found it

The production build broke while every other check was green.

The home page has to know whether the AI intake is switched on, so it reads a setting on the server. I wanted that read on every request, so that turning the intake off would work without rebuilding the site. In Next.js that is what `connection()` does. Lint passed, the type check passed and so did every test, so I assumed the page was fine.

Then `next build` failed. The page's new `connection()` call was the cause. This version of Next.js builds a static shell of each page in advance, and anything that waits for a request has to sit inside a `<Suspense>` boundary, so the shell can be built without it. My `connection()` call was at the top of the page, so there was no shell to build.

The fix was small. I moved the read into its own component, wrapped that in `<Suspense>` with a "Loading the form" message, and passed only a yes or no to the browser, never the key.

The lesson was bigger than the fix. My CI runs lint, types and tests, but not the build, so it would have shown a green tick on a site that couldn't deploy. I now run the build before every push.

## 2. A decision I reversed, and what changed my mind

I reversed how strictly I rate models.

On Day 4 I gave each model a quality tier per task, based only on its benchmark score. It seemed the most honest approach: no opinions, just numbers. The engine then picked the cheapest model that met the user's bar.

Then I looked at what it recommended. For chat where "good enough" is fine, it moved people from a flagship to the provider's smallest model and claimed a 99% saving. The arithmetic was right. But no engineer who manages an LLM budget would believe it, and one unbelievable number makes them distrust all the others.

The problem was that general benchmarks don't measure chat, and I was treating a missing measurement as proof. So on Day 6 I added a ceiling. A provider's smallest model can't be "good enough" for code or agentic work, or for chat, where no benchmark supports it. The same chat example now goes to deepseek-v4-pro, about 86% cheaper on list price.

It cost me something. deepseek-flash scores 75.8% on the agentic benchmark, and my rule holds it down anyway. I kept one simple rule I can explain, and wrote that exception in MODEL_TIERS.md. Classification and summarisation still show savings near 99%, and there my tiers are judgment.

## 3. How my intake prompt evolved

The first version handled the example in the brief: it found two workloads and marked its guesses. Messier descriptions stayed untested until the last day, and this one broke it:

> "Every week we summarise about 3k support calls with claude, transcripts are around 8k tokens each. cheapest option pls"

It decided the team uses Claude Haiku today, because Haiku is the cheapest Claude. But "cheapest option" is what they want next, not what they use now. Haiku's price is a twentieth of Sonnet's, so today's bill would have looked tiny. The answer was valid JSON and passed every schema check.

My first fix told the model what not to do: a wish for a cheap option must never change today's model. It didn't work. Both answers I got still said Haiku, because I had never said which model to use when someone writes only "claude".

My second fix named the case and the answer: if the text gives only a brand, use that provider's mid model, even if they ask for the cheapest. It then got the example right 4 times out of 4, and earlier examples still worked.

I learned that a schema checks shape, not meaning. That is why the user reviews every value, and why guesses are marked, before anything is calculated.

## 4. How I used AI coding tools

I used Claude Code for most of the implementation, and Claude in a separate chat to plan each day and write the task prompts. Claude Code wrote the code and tests, read the official pricing and benchmark pages, and ran the browser checks. It also wrote the first drafts of my documents, including this one, from my build log and git history. I chose the scope, the product name, the providers and what to cut.

I didn't trust it with three things. **Prices:** nothing was allowed from memory, so every price has an official URL and a check date. **The maths:** the engine tests use worked examples and one test that checks the savings from each lever add up exactly to the total. **Customer conversations:** an AI can't have those for me.

One time it was wrong: its first quality tiers recommended a flagship team move to the smallest model for a 99% saving. The code ran and the tests passed, because the tests checked arithmetic and not whether the advice was sensible. I caught it by reading the recommendation the way a customer would, and had the tiers tightened, with a reason for every change.

The pattern I noticed is that it was rarely wrong in ways a test catches. It was wrong in ways that looked finished.

## 5. Self-rating

- **Discipline: 6/10.** I committed on 6 of the 7 dates in my build log and wrote an honest entry for the day I did nothing. But I lost 19 December to exam study, and too much of the work landed on the last two days, including saved reports, email and most of these documents.
- **Code quality: 8/10.** The code is strictly typed, split into small files, and the engine, the AI intake and the endpoints are tested without a network. It isn't higher because the React components and the SQL have no automated tests; I only checked those by hand.
- **Design sense: 6/10.** The pages are clear, work on a phone and score 100 for accessibility in Lighthouse. They are also plain, and the results page is something people should want to screenshot.
- **Problem-solving: 7/10.** The 99% saving and the misread "cheapest option" were both wrong answers that passed every test, and both got a real fix. I should have tried messy descriptions days earlier.
- **Product thinking: 6/10.** I chose believable advice over bigger numbers, and the tool says so when there is little to save. But I talked to users far too late. I have notes from two people instead of three proper conversations, so I built this on my own assumptions.
