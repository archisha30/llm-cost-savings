# Metrics

## North Star: qualified reports per week

A **qualified report** is a completed report, based on numbers the visitor checked, that shows at least $1,000 a month in savings.

It counts the moment the tool did its job for someone Meterline can help. Visits only measure how good a post was. Emails measure how persuasive the form is. Daily active users would be wrong, because someone checks their LLM bill a few times a year, and a tool that needed daily visits would have failed to answer the question.

The risk is that it rewards inflated savings. So I pair it with a guardrail: the share of reports recommending a switch that people say they don't believe.

## Three input metrics

1. **Completion rate:** visitors who reach a result. It shows whether the form is too hard. My guess for a good level is 30%.
2. **Shares that bring someone new:** reports opened by a second person, divided by reports completed. This tells me whether the growth loop is real. Good is 15% (guess).
3. **Qualified share:** completed reports that show over $1,000 a month in savings. It tells me whether I'm reaching teams with real bills or students trying it out. Good is 15% (guess).

## What I'd instrument first

The path through the page, in order:

1. page opened
2. form started, by hand or with the AI intake
3. intake succeeded or failed, and why
4. result shown, with the savings band but not the exact figures
5. report shared
6. shared report opened
7. email left
8. call booked

I would also log which AI-filled values people change. If most people correct the same field, the prompt or its default is wrong. None of this needs the text people typed, so I wouldn't collect it.

Of these, I'd build steps 1, 2 and 4 first, because without them I can't tell a bad form from bad traffic.

## What would make me change direction

**If fewer than 5% of the first 200 completed reports are qualified**, I'd stop promoting the tool as it is. It would mean teams with big bills aren't coming, or that they already optimise. I'd then drop the general calculator and build a usage-file import aimed at larger teams.

**If completion stays under 15% after one redesign**, people don't know their own token counts, and no form will fix that. The import would come first in that case too.
