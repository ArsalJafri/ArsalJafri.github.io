---
title: Fence Estimator
summary: Turns a commercial bid's plan set into fence quantities and a priced material list with real part numbers.
status: shipped
tags: [python, fastapi, pdf]
featured: false
order: 1
---

Commercial fence contractors spend hours reading plan sets by hand to price a bid. This tool takes the plan set, which can be one or more PDFs running past 700 pages, and does the first pass:

- **Takeoff:** finds the fence pages, extracts them, and reads the fence and gate schedules.
- **Pricing:** turns quantities into a material list using a contractor's own supplier price table, including a parser for supplier quote PDFs.
- **Web app:** FastAPI with logins. Each contractor sees only their own prices, quotes and bids.

I built it as a working sales demo for Houston contractors. All demo data is synthetic.
