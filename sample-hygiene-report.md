# Pipeline Hygiene Report

- **Source file:** `sample_data/pipeline_sample.csv`
- **Total deals/records scanned:** 21
- **As-of date:** 2026-11-15
- **Staleness threshold:** 7 day(s) with no logged activity
- **Detected export layout:** hubspot

## Column mapping used

| Field | Mapped column |
|---|---|
| amount | `Amount` |
| close_date | `Close Date` |
| created_date | `Create Date` |
| deal_id | `Deal ID` |
| deal_name | `Deal Name` |
| last_activity_date | `Last Activity Date` |
| next_step | `Next Step` |
| next_step_due_date | `Next Step Due Date` |
| owner | `Deal Owner` |
| pipeline | `Pipeline` |
| stage | `Deal Stage` |
| stage_updated_date | `Deal Stage Updated` |

## Pipeline Hygiene Score

### 84.8 / 100 — Good

Computed as `100 - sum(rule weight x violation rate)` across the scored rules below. Violation rate is violations divided by the number of deals that rule actually applies to (for example, closed deals are excluded from the next-step and staleness checks).

All scored rules had the columns they needed; the score reflects full coverage.

| Rule | Weight | Applicable deals | Violations | Violation rate | Deduction |
|---|---|---|---|---|---|
| No next step logged | 20.0 | 19 | 3 | 15.8% | -3.2 |
| Next step missing a due date | 15.0 | 16 | 1 | 6.2% | -0.9 |
| Overdue next step | 20.0 | 15 | 3 | 20.0% | -4.0 |
| Stale deal (no activity in 7+ days) | 20.0 | 19 | 4 | 21.1% | -4.2 |
| Missing deal amount | 10.0 | 21 | 4 | 19.0% | -1.9 |
| Missing deal owner | 10.0 | 21 | 2 | 9.5% | -1.0 |

## Findings by rule

### No next step logged

**3** flagged out of **19** applicable deal(s). 

| Deal ID | Deal name | Reason |
|---|---|---|
| D002 | 456 Maple Ave - Johnson | Open deal has no next step logged. Per the 'if it's not in the CRM it doesn't exist' rule, this deal effectively has no plan. |
| D013 | 64 Forest Ave - Diaz | Open deal has no next step logged. Per the 'if it's not in the CRM it doesn't exist' rule, this deal effectively has no plan. |
| D017 | 77 Crescent Rd - Hughes | Open deal has no next step logged. Per the 'if it's not in the CRM it doesn't exist' rule, this deal effectively has no plan. |

### Next step missing a due date

**1** flagged out of **16** applicable deal(s). 

| Deal ID | Deal name | Reason |
|---|---|---|
| D003 | 789 Pine Rd - Lee | Next step 'Call seller re: pricing' has no due date, so it's a task without a deadline -- effectively not a task. |

### Overdue next step

**3** flagged out of **15** applicable deal(s). 

| Deal ID | Deal name | Reason |
|---|---|---|
| D004 | 22 Birch Ln - Patel | Next step was due 2026-11-10, 5 day(s) ago. |
| D014 | 200 Lakeview Dr - Edwards | Next step was due 2026-11-09, 6 day(s) ago. |
| D021 | 31 Birchwood Ct - Lopez | Next step due date 'TBD' could not be parsed as a date. |

### Stale deal (no activity in 7+ days)

**4** flagged out of **19** applicable deal(s). 

| Deal ID | Deal name | Reason |
|---|---|---|
| D005 | 901 Cedar St - Nguyen | Last activity was 2026-10-20, 26 day(s) ago (threshold: 7). |
| D008 | 77 Spruce Way - Davis | Last activity was 2026-10-01, 45 day(s) ago (threshold: 7). |
| D013 | 64 Forest Ave - Diaz | Last activity was 2026-11-01, 14 day(s) ago (threshold: 7). |
| D017 | 77 Crescent Rd - Hughes | No last-activity date logged at all for an open deal -- treated as stale since there's no record of engagement. |

### Missing deal amount

**4** flagged out of **21** applicable deal(s). 

| Deal ID | Deal name | Reason |
|---|---|---|
| D006 | 15 Elm Ct - Garcia | No amount logged for this deal. |
| D011 | 88 Harbor St - Brooks | No amount logged for this deal. |
| D016 | 18 Willow Way - Grant | No amount logged for this deal. |
| D020 | 99 Riverside Dr - King | Amount value '0' is zero, negative, or not a number. |

### Missing deal owner

**2** flagged out of **21** applicable deal(s). 

| Deal ID | Deal name | Reason |
|---|---|---|
| D007 | 303 Walnut Dr - Kim | No owner assigned to this deal -- nobody is accountable for it. |
| D015 | 41 Sunset Blvd - Foster | No owner assigned to this deal -- nobody is accountable for it. |

### Stuck longest in stage (per pipeline)

**2** flagged out of **19** applicable deal(s). (informational -- does not affect score)

| Deal ID | Deal name | Reason |
|---|---|---|
| D008 | 77 Spruce Way - Davis | Longest-stuck open deal in pipeline 'Buyer Leads': 92 day(s) in stage 'Offer Submitted', based on when stage was last updated. |
| D009 | 500 Aspen Blvd - Clarke | Longest-stuck open deal in pipeline 'Seller Leads': 137 day(s) in stage 'Listing Prep', based on when stage was last updated. |
