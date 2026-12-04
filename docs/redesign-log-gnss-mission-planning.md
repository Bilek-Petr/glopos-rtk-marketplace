# Redesign log: GNSS Mission Planning

- **Date:** 2026-11-23, updated 2026-11-24
- **Pages:** `clone/gnss-mission-planning/improved.html` (improved) next to `annotated.html` (original with audit pins). Open `compare.html` to see both side by side.
- **Inputs:** [audit-gnss-mission-planning.md](audit-gnss-mission-planning.md) and the /impeccable critique of 20 Nov 2026 (23/36)
- **Constraint:** keep the original styling. The page loads the original stylesheets and only uses their colour, spacing and component tokens; `improved.css` adds the new parts.
- **Data:** real values captured from the original for 20 Nov 2026: DOP and satellite counts every 5 min, skyplot positions every 15 min, Kp. Location and date controls work but do not recompute the data.

Each entry: what changed, why (the UX principle behind it), and which reported issue it fixes. The same list is in the page under **What changed**.

## 1. Plan inputs out of the settings drawer

- **Change:** Location, antenna height and date are always-visible fields at the top. The drawer now holds only advanced options.
- **Why:** Progressive disclosure should hide the rare, not the essential. These three inputs define every plan; behind a gear icon they cost a search every time (recognition over recall).
- **Fixes:** Audit H6 “Place and date only in Settings” (high) · Critique P1 “Date and location buried”

## 2. One location field that accepts what people paste

- **Change:** The location editor takes a place search or coordinates in any common form (decimal point or comma, N/S/E/W, degrees-minutes-seconds), offers “Use my location”, and explains errors inline with an example.
- **Why:** Surveyors copy coordinates from many sources; forcing one decimal format invites typos. Good error messages name the problem and the fix.
- **Fixes:** Audit H5 “decimal lat/lon only” · Audit H4 decimal comma vs point · Audit H9 not assessed (now designed)

## 3. Antenna height beside the location

- **Change:** Antenna height is in the plan bar; altitude moved into the location editor. Both are about where the antenna is, so they sit together.
- **Why:** Related settings belong together (proximity, Gestalt). The original split them across the General and Obstructions tabs.
- **Fixes:** Audit H4 “Altitude and antenna height split”

## 4. One “Date & time” dialog, with previous/next day on the field

- **Change:** The date field reads “Fri, 20 Nov 2026” with ‹ › to step one day. Clicking it opens a “Date & time” dialog, like the Location field does. Left: a calendar on the dialog surface (no nested box), Monday-first, chosen day in the slider’s blue, today outlined, “Today” shortcut. Right: Time with a clock icon that opens an hour / minute picker (5-minute steps; typing still works, typed seconds are accepted), one Time zone list whose first option is “Of the location (Europe/Berlin)”, and Day starts at below a divider. The footer shows the result before you commit (“Selected · Thu, 26 Nov 2026 09:15 Prague”, date in bold with a calendar badge) next to Cancel and Apply. Time zone and day start moved here from Settings. Day start is stored but not recalculated in this prototype.
- **Why:** Date, time, time zone and day start all define “when”, so they belong in one place, and a dialog mirrors the location field (proposed by the product owner, 2026-11-24). ‹ › keeps the most common move one click away. The time field needed an affordance to show it can be changed; minutes in 5-minute steps match the data, while seconds would add noise. One list replaces a two-step “Of the location / Chosen” switch with a disabled list. A visible summary next to Apply lets people check what they are about to set. The calendar follows the WAI-ARIA date picker pattern for keyboard and screen-reader use.
- **Fixes:** Audit H3 no previous/next day · Audit H6 date looks like a control · Audit H4 related settings split · Critique H4/H6 · Product owner review 2026-11-24

## 5. The time bar stays in reach

- **Change:** On desktop the time bar sticks to the top while you scroll. On phones it docks to the bottom of the screen, in thumb reach.
- **Why:** You scrub time to watch the skyplot and charts change; if the control scrolls away, cause and effect are split across two screens.
- **Fixes:** Audit phone “slider isn't sticky” (high) · Critique persona Casey

## 6. Slider that works by keyboard and screen reader

- **Change:** Arrows move 5 minutes (Shift for 1), Page Up/Down 1 hour, Home/End jump to the ends. Screen readers hear “08:15”, not seconds. The thumb has a 44 px hit area and hour labels sit on the track. Time is always HH:MM.
- **Why:** WAI-ARIA slider pattern: meaningful aria-valuetext and big steps. 1,440 key presses to cross a day is not usable.
- **Fixes:** Critique P3 slider a11y · Audit H1 seconds shown · Audit phone thumb at the edge

## 7. The skyplot leads, the map supports

- **Change:** The skyplot gets the larger half of the row and a title with the time and counts (“Sky at 08:15 · 44 in use”).
- **Why:** Visual weight should follow decision value. The skyplot answers “which satellites, where”; the map mostly confirms the site.
- **Fixes:** Audit H8 map takes ⅔ of the row · Critique P2 “Map wastes the most valuable space”

## 8. Overlapping satellites are pulled apart

- **Change:** When markers collide they are nudged apart, with a thin leader line to the true position. Labels are 11.5 px.
- **Why:** Covered labels force guessing. Small displacement with a leader keeps the position honest while every ID stays readable.
- **Fixes:** Audit H8 labels hidden by overlap · Critique P2 readability

## 9. Details for every satellite, by mouse, touch or keyboard

- **Change:** Hover, tap or focus a satellite to see its system, elevation, azimuth and whether it's used (and if not, likely why). The plot is one tab stop; arrow keys move between satellites and a live region reads them out.
- **Why:** A roving tab stop keeps keyboard users from tabbing through 49 items, while still making each one reachable.
- **Fixes:** Audit H7 no satellite details, not keyboard reachable · Critique P2 · Persona Sam

## 10. Legend next to the skyplot

- **Change:** Filled = used, dashed = in the sky but not used, hatched = terrain, plus the letter key for each system (G GPS, R GLONASS…).
- **Why:** Symbols must be explained where they're read, not in a settings tab.
- **Fixes:** Audit H6 “Skyplot symbols explained elsewhere”

## 11. The map shows where the satellites are

- **Change:** The map opens in World view, showing the point under each satellite and its path (product owner’s choice, 2026-11-24). In Site view, lines from the receiver point to each satellite in use (shorter = higher), and hovering a satellite in the skyplot highlights its line.
- **Why:** This turns the map from a confirmation into a planning aid: you can see which satellites sit behind that building or hill.
- **Fixes:** Audit H8 map adds little · Critique P2 · Critique question “what must the map do to earn its space?”

## 12. Moving the receiver asks first and can be undone

- **Change:** A click on the map opens “Move the receiver here?” with Move and Cancel. After moving, a toast offers Undo.
- **Why:** A stray click while panning shouldn't silently change the whole plan. Confirm cheap-but-disruptive actions, and always offer undo.
- **Fixes:** Audit H3 “a click moves the receiver, no undo”

## 13. The map doesn't hijack scrolling on phones

- **Change:** On touch screens one finger scrolls the page and two fingers move the map.
- **Why:** A full-width map in a scrolling page traps the thumb otherwise.
- **Fixes:** Critique persona Casey “map captures scroll”

## 14. PDOP leads

- **Change:** PDOP, the value your limit checks, is drawn thicker and listed first; GDOP, HDOP and VDOP are thinner.
- **Why:** Emphasis should follow the decision rule: the line that decides whether a time is usable should be the easiest one to read.
- **Fixes:** Audit H2 four DOP lines with equal weight

## 15. Both legends behave the same

- **Change:** DOP lines and satellite systems can both be hidden by clicking their legend entry, with the same pressed/unpressed style.
- **Why:** Same look, same behaviour (consistency and standards).
- **Fixes:** Audit H4 “Legends behave differently”

## 16. Tooltips start with the time, in readable colours

- **Change:** The hover card leads with the time, then each value in neutral text with a colour swatch.
- **Why:** Values without a time are hard to use. Series colours as text on dark failed contrast (about 2.6–3:1); swatches keep the colour cue without hurting legibility.
- **Fixes:** Audit H6 “tooltip has no time” · Audit accessibility contrast fail · Critique P2

## 17. Click-to-jump is announced

- **Change:** Charts show a crosshair cursor and a caption: “Click a chart to jump to that time.”
- **Why:** The best interaction in the product was invisible. Discoverability needs a signifier.
- **Fixes:** Audit H6 click-to-jump hidden

## 18. Kp in plain words

- **Change:** The row is called “Space weather” and says “Quiet all day” before the number; its ⓘ help explains quiet, unsettled and storm. Cells too narrow for a number show it on hover instead of clipping it.
- **Why:** Most users don't know what Kp 1.33 means; translate the measure into consequence.
- **Fixes:** Audit H2 “Kp has no meaning” · Audit phone “Kp bar clips 1.33 to .3”

## 19. Over-limit colour you can see

- **Change:** The chart legend stays as in the original (PDOP > 3 or fewer than 4 satellites, No solution, Kp observed, Kp estimated, NOAA link). Only the over-limit colour changed: a stronger red, used for both the swatch and the shaded bands in the charts. The legend text follows your limits.
- **Why:** The original dark-red fill was about 2:1 against the card and read as brown. Graphics that carry meaning need at least 3:1 (WCAG 1.4.11); a warning should look like one.
- **Fixes:** Product owner review 2026-11-24 · Audit accessibility (colour contrast)

## 20. Visible help next to each heading

- **Change:** An ⓘ button beside Skyplot, DOP, Satellites and Space weather opens a short explanation on hover, and keeps it open on click, tap or Enter. Hover-state designs: Figma “Mission planning”, frames “Info hover – DOP / Satellites in use / Space weather”.
- **Why:** A dotted underline is invisible on touch and easy to miss on desktop; a real button is discoverable and accessible.
- **Fixes:** Audit H10 help hidden behind dotted underlines · Critique H10

## 21. Charts or table

- **Change:** A Charts/Table switch shows the same day as an hourly table with a status column.
- **Why:** Charts alone exclude screen-reader users and anyone who wants exact numbers to copy.
- **Fixes:** Critique persona Sam “charts have no table alternative”

## 22. Labelled actions, 44 px on phones

- **Change:** Desktop buttons show text labels. On phones they become 44 px icon buttons with accessible names, and Settings keeps its label.
- **Why:** Icon-only buttons rely on recall; WCAG and platform guidelines ask for ~44 px touch targets.
- **Fixes:** Audit phone icon-only header · Critique Casey tap targets (32 px, 24 px)

## 23. Settings drawer holds only advanced options

- **Change:** The drawer has four tabs: Limits (written as a sentence: “Limit [PDOP] to at most [3]”), Signals, Obstructions and Display (theme). Time zone and day start live in the Date & time dialog.
- **Why:** Sentence-style settings read as rules, which removes the confusing “DOP limit is on / Which DOP to limit” pair.
- **Fixes:** Critique minor wording · Critique P1 (inputs moved out)

## 24. Options that don't apply are disabled, with the reason

- **Change:** “Buildings and trees” is switched off and disabled outside Czechia, with “Not available here: surface models only cover Czechia.”
- **Why:** A switch that is on but does nothing misleads. Disabled-with-reason tells the truth and teaches the boundary.
- **Fixes:** Audit H5 “Buildings and trees switch on where no model exists”

## Removed

- **Verdict banner (“Good for RTK all day”)**, removed 2026-11-24 at the product owner’s request, together with its “Limits sit next to the answer” line.
- **Green/red strip under the time slider** (“Usable times marked on the slider”), removed 2026-11-24 at the product owner’s request. Times that break the limits are still shaded in the DOP and satellite charts and marked in the table’s Status column; limits stay editable under Settings.
- **Limit lines in “Over the day”** (the labelled “PDOP limit 3” line in the DOP chart and “Minimum 4” in the satellites chart), removed 2026-11-24 at the product owner’s request. The DOP axis still runs to 4. Times that break the limits are still shaded in both charts.
- **Legend notes only when they apply** and the custom Kp scale (Quiet / Unsettled / Storm / Forecast), reverted 2026-11-24 at the product owner’s request: the original legend row is back, with only the over-limit colour changed (see “Over-limit colour you can see”). Estimated Kp cells use the original’s lighter fill again instead of a dashed border.
- **Alpha status as a badge** (“Alpha” pill and “Open the classic app” link in the header), reverted 2026-11-24 at the product owner’s request. The original full-width alpha notice is back, above the location, antenna and date fields, with its “here” link and close button. Audit H8 (banner takes a row), audit H2 (“here” link) and the detector side-tab finding are open again for this element.
- **Effect:** audit H1 “No verdict”, audit H1 “PDOP limit not shown” and critique P1 “No answer, only data” are now only partly addressed: the limits are visible only in Settings, and breaches only as shaded bands in the charts and in the table’s Status column.

## Not done, and why

- **Multi-day comparison or best-window search** (critique question, Alex): needs data for other days, which this snapshot does not have. The ‹ › day buttons are the first step.
- **Real place search:** needs a geocoding service. The field explains this and accepts coordinates in any common format.
- **Recalculating for a new location, date or cut-off:** the prototype has no satellite engine. Limits that only depend on existing data (DOP limit, minimum satellites) do update live.
- **Error states for failed data loads:** not designed yet. Location errors are.
