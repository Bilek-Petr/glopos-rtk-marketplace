# UX/UI audit: GNSS Mission Planning (alpha)

- **Reviewed:** 20 Nov 2026, the live site (desktop 1440×900 and phone 375×812), plus the static clone in `clone/gnss-mission-planning/`
- **Scenario:** Site near Königstein (51.0052° N, 14.0319° E), 20 Nov 2026, default limits (PDOP 3, min. 4 satellites)
- **Method:** Nielsen's 10 usability heuristics, plus contrast and size checks measured in the browser
- **Visual version:** the 12 main findings are pinned on the clone in `clone/gnss-mission-planning/annotated.html`. Click a pin, or use "Findings" at the bottom right.

> ⚠️ **Several issues to address.** The data and charts are solid and well labelled for screen readers. But the page never answers the user's real question: *when* today can I measure, and is it good enough? The main inputs (place and date) sit inside a settings drawer.

Severity: 🔴 high (blocks or misleads the main task), 🟠 medium (slows people down or causes errors), 🟡 low (polish)

---

## Findings by heuristic

**H1: Visibility of system status**
- 🔴 No verdict. The user has to read four DOP lines, a stacked satellite chart and a Kp bar to work out whether the day is OK. Nothing says "Good all day" or "Avoid from … to …".
- 🟠 The PDOP limit of 3 is the top edge of the DOP chart's y-axis, with no label. You can't see how close the line comes to the limit.
- 🟡 After a click on a chart, the time shows seconds (`11:59:09`). Everywhere else it is shown in minutes.

**H2: Match between system and the real world**
- 🟠 "Kp index 1.33 observed" doesn't say whether that's good or bad. The green colour hints "fine", but non-experts won't know what Kp is or why it matters for RTK.
- 🟠 GDOP, PDOP, HDOP and VDOP all get the same weight. Most surveyors only care about one (usually PDOP, or HDOP for 2D work). Showing four lines makes the chart harder to read.
- 🟡 The banner's only link text is "here", which doesn't say where it goes. It leads to the old app.

**H3: User control and freedom**
- 🟠 In the Site map, a click moves the receiver, per its own label: "where a click moves it". A stray click while panning changes the whole plan. I saw no undo. I didn't test this, to avoid changing the state.
- 🟡 There's no "back to now" or "previous/next day" on the main screen. Every date change goes through Settings.

**H4: Consistency and standards**
- 🟠 The DOP legend items can be clicked to hide a line, but the "Visible satellites" legend items can't. The two legends look the same and sit right next to each other.
- 🟠 Related settings are split up. **Altitude** is under General, but **Antenna height** is under Obstructions.
- 🟡 The settings field shows latitude with a decimal comma (`51,005194`), while the header uses a point (`51.0052°`).
- 🟡 Text on satellite markers switches between black and white depending on the system. The contrast is fine, but it looks inconsistent.

**H5: Error prevention**
- 🟠 The "Buildings and trees" switch is **on** at a site where, as the drawer itself says, "there's no surface model here, only in Czechia". The switch claims something is being taken into account that isn't.
- 🟠 Location can only be entered as decimal lat/lon. There's no place or address search and no paste of other coordinate formats, which invites typos.

**H6: Recognition rather than recall**
- 🔴 Place and date are the two inputs that define the plan, yet they can only be changed inside **Settings** (the location chip in the header also just opens Settings). The date in the header looks like a control but is plain text.
- 🟠 In the skyplot, dashed circles mean "hidden or not used" and the hatched band means terrain. The legend for both is only in Settings › Satellites, not next to the skyplot.
- 🟠 The chart tooltip shows values but not the time they belong to.
- 🟠 You can click a chart to jump the time cursor. It's useful, but nothing hints at it: no pointer cursor, no "click to jump" hint.

**H7: Flexibility and efficiency of use**
- 🟠 Skyplot satellites have no hover or tap details (elevation, azimuth, health, why one is hidden). They can't be reached by keyboard, and the SVG has no `<title>` elements.
- 🟡 There's no way to compare two dates or locations side by side. It's a common surveyor task: "Tuesday or Wednesday?"

**H8: Aesthetic and minimalist design**
- 🟠 The map takes about two-thirds of the top row, but it adds little once the site is set. Meanwhile the skyplot is squeezed into about 375 px. There, 42 satellites overlap and cover each other's labels (e.g. around G10, R5 and G27) and the elevation ring labels.
- 🟠 The legend's "PDOP > 3 or fewer than 4 satellites" and "No solution" swatches are shown even when nothing on the chart uses them. They sit in a separate row under the Kp bar, far from the charts they explain.
- 🟡 The alpha banner takes a full-width row on every visit, until the user closes it.

**H9: Error recovery**
- Not assessed. I didn't trigger any error states (bad coordinates, failed data load).

**H10: Help and documentation**
- 🟡 The DOP and Kp headings have dotted underlines (tooltips) that explain them. That's a good pattern, but the dotted underline is the only hint, and touch users won't find it.

---

## Phone (375 px)

- 🔴 **The time slider isn't sticky.** It sits at the top, while the charts are about two screens below the skyplot and map. You can't move the time and watch the charts at the same time.
- 🟠 The header becomes four icon-only buttons (link, print, feedback, settings). "Settings", the most important one, loses its label.
- 🟠 The Kp bar cuts off its first value (`1.33` shows as `.3`).
- 🟡 The slider thumb sits flush against the screen edge at 00:00, so it's easy to miss with a thumb.

---

## Accessibility (measured)

| Check | Result |
|---|---|
| Body and muted text contrast (`#9EA6B6` on `#0B0E14` / `#131720`) | 7.3–7.9:1 ✅ |
| Satellite labels on coloured markers | 5.6–6.8:1 ✅ |
| Series colours used as text, e.g. GPS blue `#1853C6` and GLONASS `#C00079` on the card background `#131720` (legend lines, tooltip values) | ~2.6:1 and ~3.0:1 ❌ (needs 4.5:1). Calculated from the CSS colours; the tooltip background itself wasn't measured. |
| Smallest text | 12 px ✅ |
| Satellite systems told apart by colour alone in the stacked chart | ⚠️ Blue/purple (GPS/QZSS) and green/orange (Galileo/BeiDou) are risky for colour-blind users. The skyplot is fine because labels carry the letter prefix. |
| Screen reader labels on controls and charts | Good: descriptive `aria-label`s throughout, e.g. "Skyplot: 42 satellites in view and used, 7 hidden…" |
| Satellites reachable by keyboard | ❌ None |

---

## Priority actions

1. **Put the answer first.** Add a one-line verdict above the charts, e.g. "Good for RTK all day" or "2 weak windows: [time]–[time], [time]–[time]". Mark those windows on the time slider.
2. **Bring the inputs out of the drawer.** Put place search, date (with previous/next day) and antenna height in the top bar. Keep Settings for advanced options: limits, signals, obstructions.
3. **Rebalance the layout.** Make the skyplot bigger, with tap details and a legend next to it. Shrink the map or make it collapsible. On phones, keep the time slider sticky above the charts.

---

## What this means for the RTK marketplace

- Our users (see `personas.md`) want a yes/no answer, not raw charts. "Can I get a fix at my site?" should get a verdict first, with the details one tap away.
- Location is the main input in both products. Use place search with "use my location" first, and coordinates as the fallback.
- Settings that don't apply at the user's location (like the surface model outside Czechia) should be greyed out with the reason, not left switched on. The same goes for networks that don't cover the user's area.
