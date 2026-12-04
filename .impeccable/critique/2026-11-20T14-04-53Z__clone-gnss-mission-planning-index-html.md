---
target: GNSS Mission Planning clone
total_score: 23
max_score: 36
na_heuristics: 9
p0_count: 0
p1_count: 2
target_identity: "file:C:\\My stuff\\Claude projects\\Marketplace\\clone\\gnss-mission-planning\\index.html"
target_fingerprint: "sha256:2ff2d44599be7c54de5c090265f911d4fd650c89f72698495c02f9fd0c50274e"
target_path: "C:\\My stuff\\Claude projects\\Marketplace\\clone\\gnss-mission-planning\\index.html"
timestamp: 2026-11-20T14-04-53Z
slug: clone-gnss-mission-planning-index-html
---
Method: dual-agent (A: design review sub-agent · B: detector + browser sub-agent)

Target: clone/gnss-mission-planning/index.html (static 1:1 clone of gnssmissionplanning.com; interactions checked on the live original). Mode: Operate. No PRODUCT.md.

## Design Health Score

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 3 | Time, hover readouts, "observed" Kp are clear; no verdict on whether limits are met |
| 2 | Match system / real world | 3 | Surveyor vocabulary fits; satellite IDs and Kp unexplained for novices |
| 3 | User control and freedom | 3 | State lives in the URL, drawer closes on Esc; no undo beyond Reset; map click moves the receiver |
| 4 | Consistency and standards | 2 | Location, date, antenna height each edited in a different place; pill looks like an input; one legend toggles, the other doesn't |
| 5 | Error prevention | 2 | PDOP limit not drawn; "Buildings and trees" switch on where no surface model exists |
| 6 | Recognition rather than recall | 2 | Date is plain text; skyplot symbols explained only in Settings; satellites have no hover info |
| 7 | Flexibility and efficiency | 3 | Click-to-jump on charts, link, print, URL params; slider 1 min per arrow key, no Page/Home/End |
| 8 | Aesthetic and minimalist design | 2 | Map takes the most space and says the least; cramped skyplot; permanent alpha banner |
| 9 | Error recovery | n/a | No error state observable without changing the plan |
| 10 | Help and documentation | 3 | Strong domain explanations, but mostly in aria labels and dotted-underline tooltips sighted/touch users won't find |
| **Total** | | **23/36** | **Acceptable (64%)** |

## Design specificity
Composition is domain-specific (skyplot with terrain mask, shared time axis across DOP, satellites, Kp). Surface styling is generic dark-slate dashboard. Site-mode map is the least specific element: a pin and nothing else.

Detector: 0 findings with project ignores; 4 raw (--no-config): side-tab ×1 (alpha banner, true positive of the original), cramped-padding ×2 (dx-card, likely false positive), pulsing-dot ×1 (MapLibre geolocate CSS, false positive). Browser overlay confirmed side-tab on the alpha banner.

## Priority issues
- [P1] No answer, only data. Add a verdict row ("Usable 00:00–24:00 · worst PDOP 0.92 at 17:40") and shade usable/blocked bands on the slider. → /impeccable shape, /impeccable clarify
- [P1] Date and location buried in Settings. Inline date picker with ‹ ›, location pill opens a focused editor with place search. → /impeccable layout
- [P2] Map wastes the most valuable space. Show satellite rays + obstruction horizon in Site mode, or shrink it and grow the skyplot. → /impeccable layout, /impeccable distill
- [P2] Hard-to-read data. Tooltip values in series colours (~2.6–3:1), 10px overlapping skyplot labels, no per-satellite details. → /impeccable audit, /impeccable polish
- [P3] Slider for keyboard/screen readers: aria-valuetext missing (announces seconds), 1-minute steps. → /impeccable harden

## Persona red flags
- Alex: no next/previous day, no multi-day or best-window search, settings in a modal hide the charts, 1440 key presses to cross the day.
- Sam: slider reads raw seconds; satellites unreachable; charts lack a table alternative; original page has no lang; date not operable.
- Casey: 32px header icons, 24px banner close, 18px slider thumb; slider scrolls away from charts; map captures scroll; Settings top-right out of thumb reach.

## Minor observations
- Alpha banner points users to the "original" on every visit.
- No colour for elevated Kp; can't preview storm days.
- "DOP limit is on" + "Which DOP to limit" wording is confusing.
- No PDOP-limit line on the DOP chart.

## Questions to consider
- If a surveyor saw one sentence, what would it be, and why isn't it first?
- Should the default be a week strip of usable windows, with the day view as drill-down?
- What must the map do to earn half the row?
