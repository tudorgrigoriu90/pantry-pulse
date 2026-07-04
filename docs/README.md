# PulseTag — Documentation

Smart LED tags that mount on kitchen cupboards/pantry doors and pulse colored when
food is approaching expiry. Fully autonomous (no phone or internet required), managed
via a mobile app with a barcode scanner and a 3-channel notification ecosystem
(ambient LED · daily push · weekly email).

**Company:** Empathy Software (Tudor Grigoriu, Växjö SE) · **Domains:** pulsetag.com / .app / .se

## Index

| # | Document | Purpose |
|---|----------|---------|
| 00 | [Product Review](./00-REVIEW.md) | Founder-operator critique, ranked risks, bugs, 30-day plan |
| 01 | [PRD](./01-PRD.md) | Product requirements, personas, user stories, architecture |
| 02 | [Hardware & Tech Spec](./02-Hardware-Spec.md) | BOM, MCU/RTC/battery decisions, LED state machine, firmware flow |
| 03 | [Business Model Canvas](./03-Business-Model-Canvas.md) | Segments, value props, channels, costs, revenue |
| 04 | [Unit Economics](./04-Unit-Economics.md) | COGS, pricing, margins, scenarios, LTV/CAC |
| 05 | [Competitive Analysis](./05-Competitive-Analysis.md) | Market map, competitors, gaps, failure lessons |
| 06 | [Roadmap & Master Checklist](./06-Roadmap-Checklist.md) | Final tech decisions, execution plan, timeline |
| 07 | [Mobile App Implementation Plan](./07-Mobile-App-Implementation-Plan.md) | Epics/stories/tasks, tech stack, NFRs, sequencing |
| 08 | [App Quality Review](./08-Quality-Review-App.md) | Product + code review of the `/app` build vs the PRD and plan |

## Notes

- These documents were converted from the original `.docx` files to Markdown for
  readability and lower token cost. The originals remain recoverable from git history.
- Unambiguous factual bugs found during review are annotated inline with
  `> ⚠️ Reviewer note`. All strategic opinion is consolidated in
  [`00-REVIEW.md`](./00-REVIEW.md).
- Source docs are in Romanian; the review is in English.
