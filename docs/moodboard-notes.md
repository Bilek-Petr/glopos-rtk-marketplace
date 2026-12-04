# Moodboard: reading and what it means for the design

Source: Figma file "Marketplace", page "Moodboard" (https://www.figma.com/design/rvFRWDz1y4DDW6XjAwy3jj/Marketplace?node-id=1-5).
Date read: 2026-12-03. Colours marked "approx." were judged by eye from the images; the hex codes in section 2 come from the palette image itself.
Also in the file: a link to the 21st.dev component "country-search-palette" (by @dhxwhy). It is not read yet; it arrives with the components.

## 1. What is on the board (7 images)
| # | Image | What it shows |
|---|---|---|
| 1 | "We're global to privilege you" | Light grey world map with small orange pins, a search bar with a flag and an orange button, and a row of four big numbers |
| 2 | "Trusted across borders" | Grey globe with countries filled in red, four small stat cards (big numerals, tiny caption), and a floating panel with a multi-column list of countries |
| 3 | "Our Values" | Large light heading, four square tiles; one tile is solid vivid orange, the others white with line icons |
| 4 | Financial dashboard | Dotted world map, centred headline with italic serif accent words, floating white cards (currency converter, schedule with date chips and status rows), a dark pill button |
| 5 | Map presentation slides (8) | White cards with soft shadows on pale grey, blue map areas, small round icon badges, big numbers |
| 6 | Dusk colour gradients | Orange-to-blue gradients (spring, summer, winter) |
| 7 | Palette board | Six named colours (below) in a dark frame |

## 2. Palette
Exact (from image 7):
- Magical Moonlight `#F8EEE8` (warm off-white)
- Polar Drift `#CCD5DA` (cool light grey)
- Sea Buckthorn `#FFBF65` (soft amber)
- Miami Coral `#F08973` (coral)
- Ateneo Blue `#003A6C` (deep blue)
- Nearything `#131818` (near-black)

Approx., from the other images:
- Page backgrounds: very light cool grey, close to `#F2F4F7` to `#EEF1F4`
- Cards: white
- Orange accent: about `#FF4B00` to `#FF6633`
- Red map fill: about `#E8283C`
- Blue (slides): azure to cyan, about `#0A6CFF` to `#1CC6FF`
- Dark buttons: near-black, about `#0B0F14`

Note: the orange is close to the orange on glopos.net.

## 3. Type
- A neo-grotesque sans (Inter, Manrope or Aeonik-like). The exact face is still to be specified.
- Big display headings in a light weight with tight tracking; one accent phrase in an italic serif (image 4).
- Very large numerals in stat cards, with tiny captions in small capitals above or below.
- Body text small and quiet.

## 4. Shape, depth, layout
- Radius: cards and panels about 16 to 24 px; buttons and inputs about 8 to 12 px; one sharp-cornered tile grid (image 3).
- Depth: soft, wide, low-opacity shadows and a hairline border; white cards floating over a pale grey map.
- Layout: the map is the hero; information floats over it in rounded cards; lots of empty space; one strong action per card (dark pill or orange button).
- Maps are stylised, not street maps: flat grey land, dotted land, or a globe, with highlighted countries in one accent colour. There are no city or road labels.

## 5. How it maps to our screens
| Screen | Moodboard idea |
|---|---|
| Landing | World map as the hero, a floating country search with flag and one button, a country list in a floating panel (image 2), optional row of numbers |
| Browse | Floating rounded panels over the map instead of a full-height side panel; highlighted countries in the accent colour |
| Plan | Clean white cards, a large numeral per plan, a dark pill button |
| Done | The schedule card (image 4) is a model for "how long access lasts": a short timeline with date chips |
| Everywhere | Soft shadows, big radius, one accent |

## 6. Where it differs from what we have
| Topic | Sketch and earlier rules | Moodboard |
|---|---|---|
| Gradients | None (confirmed: soft shadows and tints only) | Gradients appear in images 5 and 6, probably as colour references |
| Theme | Dark and light with a switch | Almost entirely light |
| Accent | One blue (`#3366ff`) | Several: orange, red, blue, coral |
| Map | Street-label map tiles | Stylised land, no labels |
| Corners | 4 px | 16 to 24 px |
| Numbers | None | Stat cards with big numerals (content we were not asked to add) |

## 7. Decisions (summary, 2026-12-03)
| Topic | Decision |
|---|---|
| Accent | Orange `#FF3F01` (changed from `#FF6633` on 2026-12-03); white text on orange buttons (3.5:1, product owner's choice, below AA for small text); deeper orange (`hsl(14 100% 38%)`) for small orange text |
| Theme | Light only; no dark theme or switch |
| Gradients | None; flat fills and soft tints |
| Base map | Flat grey land, no labels; covered countries in orange |
| Landing stats | Included; calculated from real data (providers, countries, Glopos clients) |
| Headings | One sans family; no italic serif |
| Small captions | 12 px or more, AA contrast (default) |
| Typeface | **Public Sans** (one family) with the confirmed scale 56/300, 32/400, 20/500, 16/400, 14/400, 12/500 |
| Still to come | The 21st.dev components |

## 7a. Typeface notes (Public Sans)
- Public Sans is a free neo-grotesque on Google Fonts, a variable font with weights 100 to 900, so the light display headings in the moodboard are possible (about 300) alongside regular and medium for text.
- It covers Latin and Latin Extended, which is enough for English, Czech, German, Slovak and Polish (the proposed launch languages, D6). It has no Cyrillic or Greek.
- To check when the tokens are fixed: tabular figures for prices and stats (so numbers line up), and how the light weight looks at small sizes. Keep light weights for large headings only; body text stays at regular or above for contrast.
- Type scale, CONFIRMED 2026-12-03 (size in px / weight):

| Use | Size / weight |
|---|---|
| Display (hero heading) | 56 / 300 |
| Heading | 32 / 400 |
| Subheading | 20 / 500 |
| Body | 16 / 400 |
| Small | 14 / 400 |
| Caption | 12 / 500 |

  Line height and letter spacing, SET 2026-12-03 in `web/tailwind.config.ts`: display 1.05 / -6%, heading 1.2 / -1%, subheading 1.4, body 1.6, small 1.5, caption 1.4 / +1%. Phones use 36 px for the display size. Numbers use tabular figures. The style guide is at `#/styles` in the live preview (`web/`).

## 7b. Decisions, with the reasoning
1. **Accent colour: DECIDED (2026-12-03): orange `#FF3F01`** (first the Glopos orange `#FF6633`, changed by the product owner the same day). The orange on glopos.net buttons is `#FF6633` (read from the live site). Tokens are fixed in `web/src/index.css`; contrast was calculated on 2026-12-03.
   - Contrast rules that follow: white text on `#FF3F01` is only 3.5:1 (large text only), so near-black (5.1:1) was first used on orange buttons; changed to white on 2026-12-03 at the product owner's request, accepting 3.5:1 (below AA for the 14 px label, to be revisited) (`#131818` on `#FF6633` is about 6:1). Orange text on white also fails, so orange is for fills, map highlights and graphics; links and small orange text use a deeper orange, for example `#C2410C` (about 5:1 on white). VERIFIED and adjusted: orange text uses `hsl(14 100% 38%)`, 5.2:1 on the page and 5.7:1 on white; form control borders use `hsl(207 12% 55%)`, 3.4:1 (the first light border was 1.4:1 and failed). The orange on the map is 3.5:1 on white, which passes for graphics; the list still repeats what the map shows.
   - The earlier blue (`#3366ff`) is retired as the accent. Deep blue `#003A6C` from the palette board can serve as a secondary or text colour.
2. **Gradients and dark mode: DECIDED (2026-12-03): light only.** The design has one light theme and no dark theme or theme switch. "No gradients" stays as confirmed earlier: the moodboard colours are used as flat fills and soft tints. (The sketch still has its dark theme; it is a flow reference only.)
3. **Base map: DECIDED (2026-12-03): flat grey land, no labels.**
   - Land is a flat soft grey on a lighter sea or page background; countries with providers are filled with the orange accent (flat fill or soft tint); no city, road or country labels from the base map.
   - What this needs: outlines for every country in the world, not only our 18 (for example Natural Earth data). The sketch only has simplified outlines for the 18 countries.
   - Without labels, names must come from the design: a name on hover and on the selected country, the country list and chips, and the panel title.
   - Zoom: simplified outlines look coarse when zoomed in far, so the maximum zoom should be limited (about country level), or a more detailed outline set is used.
4. **Stat numbers on the landing page: DECIDED (2026-12-03): include them.**
   - Style: a row of small white cards with a big numeral and a short plain caption (as in the moodboard).
   - Proposed three: providers listed, countries covered, Glopos clients you can activate here. Today that is 23, 18 and 4 in the sketch data.
   - The numbers must be calculated from the real provider data, never typed by hand, so they cannot go out of date. No invented claims (no "trusted by", no years in business).
   - The interview did not ask for this; it was added at the designer's request.
5. **Italic serif accent words: DECIDED (2026-12-03): no. One sans family** for everything. Emphasis comes from weight and size, not from a second typeface.
6. **Small captions: DEFAULT, now written into the style guide.** Captions are metadata only, never the only place for something the user must read. The moodboard's captions are tiny and low contrast. We keep captions at 12 px or larger with AA contrast unless told otherwise.
