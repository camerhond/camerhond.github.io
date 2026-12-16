# CRM Reconciliation Report

- **Source file:** `sample_data/source_sample.csv`
- **Target file:** `sample_data/target_sample.csv`
- **Generated:** 2026-11-15 03:14 UTC
- **Auto-match threshold:** score ≥ 90
- **Review threshold:** score ≥ 55 and < 90
- **Mode:** read-only / dry-run — no input files were modified, no API calls were made

## Summary

| Status | Count |
|---|---|
| Matched | 11 |
| Likely match (needs human review) | 2 |
| Source-only (not found in target) | 3 |
| Target-only (not found in source) | 3 |
| **Total records compared** | **19** |

## Matched (11)

| Score | Source row | Source name | Target row | Target name | Why |
|---|---|---|---|---|---|
| 100 | 2 | alice johnson | 2 | alice johnson | email matched exactly (alice.johnson@example.com) |
| 100 | 5 | david o brien | 5 | david o brien | email matched exactly (dobrien@listings.com) |
| 100 | 6 | elena garcia | 6 | elena garcia | email matched exactly (elena.garcia@sunset.com) |
| 100 | 7 | frank castillo | 7 | frank castillo | email matched exactly (fcastillo@metro.com) |
| 100 | 8 | grace lin | 8 | grace lin | email matched exactly (grace.lin@pacific.com) |
| 100 | 9 | henry walsh | 9 | henry walsh | email matched exactly (hwalsh@walshgroup.com) |
| 100 | 10 | isla fontaine | 10 | isla fontaine | email matched exactly (isla.fontaine@fontaine.com) |
| 100 | 11 | jack nguyen | 11 | jack nguyen | email matched exactly (jack.nguyen@nguyenhomes.com) |
| 100 | 17 | peter zajac | 14 | peter zajac | email matched exactly (peter.zajac@zajacrealty.com) |
| 92 | 3 | brian smith | 3 | brian smith | phone matched after normalization (+15552011002) |
| 92 | 12 | karen osei | 12 | karen osei | phone matched after normalization (+15552011011) |

## Likely match (needs human review) (2)

| Score | Source row | Source name | Target row | Target name | Why |
|---|---|---|---|---|---|
| 85 | 4 | carla mendes | 4 | carla mendez | name 92% similar ('carla mendes' vs 'carla mendez'); company 100% similar ('mendes' vs 'mendes'); emails differ (carla.mendes@homes.com vs carla.m@mendesrealty.com); phones differ (+15552011003 vs +15552011033) |
| 85 | 16 | olivia chen | 13 | olivia chenn | name 96% similar ('olivia chen' vs 'olivia chenn'); company 100% similar ('chen realty partners' vs 'chen realty partners'); emails differ (olivia.chen@chenrealty.com vs o.chenn@chen-realty.com); phones differ (+15552011015 vs +15552011055) |

## Source-only (not found in target) (3)

| Source row | Name | Email | Phone | Company |
|---|---|---|---|---|
| 13 | liam brooks | liam.brooks@brooksrealty.com | +15552011012 | brooks |
| 14 | maria torres | maria.torres@torresteam.com | +15552011013 | torres |
| 15 | noah patel | noah.patel@patelgroup.com | +15552011014 | patel |

## Target-only (not found in source) (3)

| Target row | Name | Email | Phone | Company |
|---|---|---|---|---|
| 15 | quinn delgado | quinn.delgado@delgadohomes.com | +15552011020 | delgado homes |
| 16 | priya raman | priya.raman@ramanproperties.com | +15552011021 | raman |
| 17 | samuel eze | samuel.eze@ezerealty.com | +15552011022 | eze |

