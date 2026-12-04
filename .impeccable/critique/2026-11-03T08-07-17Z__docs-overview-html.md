---
target: docs/overview.html
total_score: 20
max_score: 32
na_heuristics: 3,9
p0_count: 0
p1_count: 2
target_identity: "file:C:\\My stuff\\Claude projects\\Marketplace\\docs\\overview.html"
target_fingerprint: "sha256:08f28bb92a018494e780767d9537d05ba977c8ae1f3dbbaf61573e60b8f48415"
target_path: "C:\\My stuff\\Claude projects\\Marketplace\\docs\\overview.html"
timestamp: 2026-11-03T08-07-17Z
slug: docs-overview-html
---
Method: dual-agent (A: design review · B: detector + browser)

## Design health score
| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 3 | Status line clear; "PO decisions"/"Open decisions" don't link to the table; 60% overstates progress |
| 2 | Match real world | 3 | "Key", "Supply side", stage modes, "Blocking" unexplained |
| 3 | User control | n/a | read-only |
| 4 | Consistency | 2 | Tag colours mean several things (orange = Primary/Key/Blocking/Proposed; green = High/Agreed; amber = Med/Open) |
| 5 | Error prevention | 2 | Log contradicts IDs; mistyped status crashes render |
| 6 | Recognition | 3 | "Key" rows unexplained |
| 7 | Flexibility | 2 | No blocking-first order; 7 identical Open tags |
| 8 | Minimalist | 3 | Diamond + checklists ~420px for "Discover 3/5"; "Discover" repeated 3x |
| 9 | Error recovery | n/a | read-only |
| 10 | Help | 2 | PO not told what to do with proposals |
| Total | | 20/32 | Acceptable |

## Specificity
Moderate: content is product-specific; the layout is generic. The decisions table (the page's purpose) is the plainest and lowest element. Detector: 1 warning, overused-font (Inter): a false positive because of the user's readable-type preference. Browser highlighting blocked (ERR_BLOCKED_BY_CLIENT).

## Priority issues
- [P1] Decisions buried and undifferentiated: move under the intro, blocking first, mark D2, link the status items, end with next step. /impeccable layout
- [P1] Semantic colour collisions in tags: orange only for attention; impact as text; Open grey / Proposed amber / Agreed green. /impeccable colorize
- [P2] Contrast: --faint #8a97a3 2.7–3.0:1; tags 3.1–3.9:1 at 12px. /impeccable audit
- [P2] Redundant context above decisions (diamond + checklists + status + lede). /impeccable distill
- [P3] Screen reader gaps: empty ID th, "Discover3/5" headings, colour-only checklist state, <q> misuse. /impeccable harden

## Persona red flags
- PO (Jordan): scrolls past context before the ask; proposals lack a reason; Blocking/Key unexplained.
- Sam: "Discover3/5"; 7 context-free "Open" tags; no ID header.
- Alex: no blocking-first order; summary numbers not links; log is page-edit noise.

## Minor
Mobile issues low priority (laptop use); dead code (metrics, journey, effort, hmw grid); names vs roles drift with personas.md; two font families; Owner/Effort removed on purpose (user's choice).

## Questions
Agenda shape? Mark all as Proposed and ask for objections only? Diamond as one line?
