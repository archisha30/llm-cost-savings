# Unit Economics

Every input here is an assumption, except Meterline's 20% discount (from the brief) and the LLM cost per intake, which I measured. The point is to see which assumptions matter.

## What a customer is worth

| Step | Value |
| --- | --- |
| Customer's usage at list price, after optimising | $5,000 a month |
| Meterline charges 20% less | $4,000 a month, or **$48,000 a year** |
| Gross margin, after buying the capacity | 15% |
| Gross profit | $600 a month, or $7,200 a year |
| How long they stay | 2 years |
| **Lifetime gross profit** | **$14,400** |

The margin is thin because Meterline resells someone else's capacity.

## Acquisition cost by channel

My time is costed at $50 an hour. A sales call costs $100 including preparation and follow-up. If 15% of calls become customers, each customer takes 6.7 calls, or **$667**.

| Channel | Cost | Reports | Book a call | Customers | Marketing + calls | CAC |
| --- | --- | --- | --- | --- | --- | --- |
| Meterline invoice reports | 5 h, $250 | 50 | 10% | 0.75 | $333 + $667 | **$1,000** |
| Direct messages | 15 h, $750 | 25 | 20% | 0.75 | $1,000 + $667 | **$1,667** |
| Shared report links | 5 h, $250 | 100 | 1% | 0.15 | $1,667 + $667 | **$2,333** |
| Show HN | 20 h, $1,000 | 450 | 1% | 0.675 | $1,481 + $667 | **$2,148** |
| Reddit and forums | 15 h, $750 | 180 | 1% | 0.27 | $2,778 + $667 | **$3,444** |

These are for a mature channel, not the first 30 days. The Show HN figure assumes the front page; the launch plan in GTM.md assumes only 50 reports.

The LLM is not a real cost. My test calls averaged under a tenth of a cent each, so 10,000 intakes cost under $10.

## Conversion rates needed

The plan for public channels is:

- report to call booked: 1%
- call to paying customer: 15%
- report to customer: 0.15%, or **1 customer per 667 reports**

At 0.15%, one report is worth $14,400 x 0.0015 = **$21.60** in lifetime gross profit.

A healthy rule is that lifetime value is at least 3 times CAC, so CAC must stay under $4,800. On Show HN each report costs $1,000 / 450 = $2.22, which leaves $4,800 - $667 = $4,133 for marketing per customer. The rate needed is $2.22 / $4,133 = **0.054%**, or 1 in about 1,860 reports. With 15% of calls closing, that means **0.36% of reports must book a call**.

So the plan still works if bookings are only about a third of what I expect.

## What must be true for $1M ARR in 18 months

- $1,000,000 / $48,000 = **21 customers**
- 21 / 0.15% = **14,000 reports**, about 780 a month for 18 months

If contracts take 3 months to sign, the reports must arrive within 15 months, or about 930 a month.

That needs three things:

1. **Repeat traffic, not one launch.** One good Show HN is 450 reports, about 3% of the total. Search, shared links and price-change posts have to supply the rest.
2. **Customers big enough to matter.** At $2,000 a month instead of $5,000, a contract is $19,200 a year. That takes 53 customers and about 35,000 reports.
3. **A margin that holds.** $1M ARR at 15% is only $150,000 of gross profit a year. At a 5% margin, lifetime value falls to $4,800 and Reddit is barely worth doing.

## The awkward part

The tool shrinks the bill Meterline earns from. A team spending $25,000 a month that cuts 80% leaves $5,000 to resell. I think that is the right trade, because a team trusts a tool that lowered its bill. But the sales target should be spend **after** optimisation, not before.
