# Duplicate review report

Source file: `contacts_sample.csv`
Groups found: 6  
Records flagged: 12

This is a dry-run report. Nothing in the source file has been changed. Review each group and merge manually in your CRM if you agree.

## Group 2 — high confidence (score 100.0)

Reasons: Exact email match (maria.garcia@century21.com); Name similarity 100% (Maria Garcia vs Maria Garcia); Same company: Century 21 Pros

| row | id | name | email | phone | company | suggested primary |
|---|---|---|---|---|---|---|
| 2 | 3 | Maria Garcia | maria.garcia@century21.com | 555-987-6543 | Century 21 Pros | ✅ |
| 3 | 4 | Maria Garcia | MARIA.GARCIA@century21.com | 555-222-0000 | Century 21 Pros |  |

## Group 5 — high confidence (score 100.0)

Reasons: Exact phone match (555-888-1111 / 555-888-1111); Name similarity 100% (Samantha Park vs Samantha Park); Same company: eXp Realty

| row | id | name | email | phone | company | suggested primary |
|---|---|---|---|---|---|---|
| 9 | 10 | Samantha Park | s.park@exprealty.com | 555-888-1111 | eXp Realty | ✅ |
| 10 | 11 | Samantha Park | samantha.park@exprealty.com | 555-888-1111 | eXp Realty |  |

## Group 1 — high confidence (score 98.9)

Reasons: Exact phone match ((555) 123-4567 / 555-123-4567); Name similarity 95% (John Smith vs Jon Smith); Same company: Smith Realty Group

| row | id | name | email | phone | company | suggested primary |
|---|---|---|---|---|---|---|
| 0 | 1 | John Smith | john.smith@gmail.com | (555) 123-4567 | Smith Realty Group | ✅ |
| 1 | 2 | Jon Smith | j.smith.other@yahoo.com | 555-123-4567 | Smith Realty Group |  |

## Group 6 — high confidence (score 96.0)

Reasons: Exact email match (chris.taylor@redfin.com); Exact phone match (555-555-5555 / 555-555-5555); Name similarity 80% (Chris Taylor vs Christopher Taylor); Same company: Redfin

| row | id | name | email | phone | company | suggested primary |
|---|---|---|---|---|---|---|
| 15 | 16 | Chris Taylor | chris.taylor@redfin.com | 555-555-5555 | Redfin | ✅ |
| 16 | 17 | Christopher Taylor | chris.taylor@redfin.com | 555-555-5555 | Redfin |  |

## Group 3 — high confidence (score 95.7)

Reasons: Exact email match (robert.nguyen@kw.com); Name similarity 78% (Robert Nguyen vs Bob Nguyen); Same company: Keller Williams Midtown

| row | id | name | email | phone | company | suggested primary |
|---|---|---|---|---|---|---|
| 4 | 5 | Robert Nguyen | robert.nguyen@kw.com | 555-444-3333 | Keller Williams Midtown | ✅ |
| 5 | 6 | Bob Nguyen | robert.nguyen@kw.com | 555-444-9999 | Keller Williams Midtown |  |

## Group 4 — low confidence (score 55)

Reasons: Name similarity 100% (Alicia Thompson vs Alicia Thompson); Same company: RE/MAX Summit

| row | id | name | email | phone | company | suggested primary |
|---|---|---|---|---|---|---|
| 6 | 7 | Alicia Thompson | alicia.t@remax.com | 555-765-4321 | RE/MAX Summit | ✅ |
| 8 | 9 | Alicia Thompson | alicia.thompson@remax.com | 555-765-9999 | RE/MAX Summit |  |
