# Version 2 balance review — Section 12

Status: baseline static audit completed; live-play tuning remains open.

## Measured progression and reward budget

| System | Current measured range / value | Review |
|---|---:|---|
| Campaign missions | 140 | All mission IDs are registered in the server reward catalogue. |
| Mission XP | 80–300 XP | Positive and bounded; additional 119 missions average 186 XP. |
| Total one-time campaign XP | 25,914 XP | This exceeds the rank-60 threshold by 2,904 XP (about 12.6%). |
| Rank-60 XP threshold | 23,010 XP | Rank 60 remains the terminal rank. |
| Guardian encounters | 140 × 3 attacks | Three server-authored attacks per mission. |
| Guardian attack damage | 7–25 | Bounded across the campaign. |
| Guardian telegraph time | 480–1,200 ms | Provides a defined reaction window; physical playtesting still required. |
| Equipment recipes | 23 | Equipment power ranges from 16 to 88. |
| Outpost progression | 12 levels | Upgrade costs and production are centralized server-side. |
| Companion training | 50 base XP | Facility tiers improve training XP up to 125 and reduce the rest interval. |

## Findings and decisions

1. The campaign's total one-time XP budget is sufficient to reach rank 60 before any seasonal, weekly, daily or other bonus XP is counted. The remaining 2,904 XP is a potential late-game pacing issue, not proof of a defect: players may complete side activities, miss missions, or reach the cap before the last campaign chapter.
2. No XP or reward values have been reduced blindly. Rank progression is a major account progression system; changing it without signed-in play data could damage existing saves and progression pacing.
3. Guardian attacks are constrained to three moves per encounter, 7–25 damage and 480–1,200 ms telegraphs. These are static bounds, not a claim that every fight has been play-balanced.
4. Crafting power spans 16–88 across 23 recipes. The next tuning pass should compare recipe cost, facility gate, unlock rank and real resource income together.
5. The 12-level outpost system and companion training progression are server-owned; the next tuning pass must use observed resource accrual and spend rather than local-only values.

## Automated guardrails added

- All 140 missions must retain valid rank gates, positive bounded XP and bounded non-negative material rewards.
- All 140 guardian encounters must contain exactly three attacks with bounded damage, windup, cooldown and supported telegraph shapes.
- Total campaign XP must remain within 20% of the rank-60 threshold unless a deliberate progression design change is reviewed.
- Crafting power/material costs, outpost upgrade costs/production and promotion reward schedules are checked for outliers.

## Still required for a release balance sign-off

- Signed-in playthroughs across Easy, Medium and Hard rank tiers.
- Measure actual time-to-rank, deaths/revives, mission completion times, resource income/spend and craft affordability.
- Test base and companion progression against normal and high-engagement play patterns.
- Tune only after collecting those observations, then rerun regression and save-compatibility tests.

This report is a static baseline review. It is not a substitute for live playtesting or a final balance approval.
