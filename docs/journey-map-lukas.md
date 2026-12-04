# Journey map: Lukas, from new rover to first FIX

> **Status: PROTO (assumption-based).** Built on the proto-persona in [personas.md](personas.md). Mindsets are imagined verbatims to be replaced with real quotes from interviews. ⚠ = verify first.
>
> Last updated: 2026-11-02

**Actor:** Lukas Brenner, 34. Owns a small landscaping and earthworks company near Linz, Austria. Low RTK knowledge, uses his phone, wants to start quickly.

**Scenario:** Lukas has just received a new Emlid Reach RS3. He has a job on Monday and needs centimetre-accurate positions, which means a working NTRIP correction service near Linz.

**Expectations going in:**
- "It's like a SIM card. I buy a plan, type in a code, and it works."
- He can find the price and coverage in a few minutes.
- He'll be working by the weekend.

---

## Part A: Today ("as-is", without the marketplace)

| | 1. Unbox | 2. Search | 3. Compare | 4. Sign up and pay | 5. Set up the rover | 6. First FIX | 7. Use and renew |
|---|---|---|---|---|---|---|---|
| **Actions** | Unboxes the receiver, installs Emlid Flow, gets to "Corrections input → NTRIP" and sees empty fields: host, port, mountpoint, user, password | Googles "RTK Austria", "NTRIP provider Linz", "Emlid NTRIP Austria" on his phone. Finds forums, a government page (APOS/BEV) in German, rtk2go, a few commercial sites | Opens 3–5 provider sites. Looks for a coverage map and price. Several say "contact us" or need an account before showing prices | Fills in a registration form, waits for manual approval or an email with an offer, pays by bank transfer or card on an unfamiliar portal ⚠ | Copies credentials from an email into Emlid Flow. Picks a mountpoint from a list of codes he doesn't understand. Gets "no data" or "float only". Watches YouTube, posts on a forum | Finally gets a FIX after finding the right mountpoint, or after support replies | Works on sites. Unsure at a site near the edge of coverage. Gets a renewal email after a year, or has to start again for a job in another region |
| **Mindsets** | "Cool, now just the correction thing… wait, what's a mountpoint?" | "Why are there 10 different answers? Is the government one free? Can I use it for business?" | "Does this cover my sites or not? How much does it cost? Why do I have to call to get a price?" | "When do I get access? I need this for Monday." | "I typed everything in. Why doesn't it work? Is it the receiver or the account?" | "Finally! That took a whole week." | "Will it work in the next village? When does it run out?" |
| **Touchpoints** | Box, Emlid Flow app | Google, forums, YouTube | Provider websites, PDFs | Sign-up forms, email, payment | Email, Emlid Flow, YouTube, forum, provider support | Rover | Rover, email |
| **Emotion** | 😀 Excited (+2) | 😕 Confused (−1) | 😣 Frustrated (−2) | 😟 Anxious (−2) | 😫 **Lowest point** (−3) | 😌 Relief (+3) | 😐 Neutral (0) |
| **Time** ⚠ | 10 min | 30–60 min | 1–2 h | 1–3 days waiting | 1–3 h | – | ongoing |

**Moments of truth** (points where he stays or leaves):
1. **Phase 2 → 3, the search results:** whichever page answers "who covers Linz and for how much" first wins.
2. **Phase 4, sign-up:** any wait ("we'll get back to you") can lose the sale or send him to a competitor.
3. **Phase 5, set-up:** the worst point. Not the provider's fault, but **the user blames whoever sold him the service**.

---

## Part B: Target journey (to-be, with the marketplace)

| | 1. Unbox | 2. Search | 3. Compare | 4. Sign up and pay | 5. Set up the rover | 6. First FIX | 7. Use and renew |
|---|---|---|---|---|---|---|---|
| **Experience** | Same, plus (later) a dealer or Emlid links to the marketplace | Google "NTRIP Upper Austria" → **region page** ranks: "3 networks cover Upper Austria" | Map with his location, 3 cards: price/month, accuracy, "Buy instantly" vs "Visit provider", licence notes (e.g. "free, non-commercial only") | **Buy** → short checkout (email + card/Apple Pay), no manual approval | **Credentials page**: copy buttons, a **step-by-step guide for Emlid Flow** (with the mountpoint already chosen), and "Check that the connection works" | FIX in minutes | Coverage check for a new site, renewal reminder, "moving region?" suggestions |
| **Emotion** | +2 | +1 | +2 | +2 | +1 | +3 | +2 |
| **Target time** | – | < 1 min | < 2 min | < 1 min | < 2 min | **under 5 min in total from search** | – |

---

## Opportunities

| # | Phase | Opportunity | Area | How to measure |
|---|---|---|---|---|
| O1 | Search | **One page per region and per network, optimised for search** in local languages ("NTRIP Oberösterreich", "RTK Linz") | Content/search + dev | Pages indexed, ranking for target searches, visitors from search |
| O2 | Search → Compare | **Answer in the first screen:** "N networks cover [region]", cheapest, instant-activation badge | UX | Bounce rate on region pages, scroll depth |
| O3 | Compare | **Prices visible without login**, comparable units (per month/year) | Product + data | Clicks on CTAs, listings with prices |
| O4 | Compare | **Coverage check:** "Use my location" / address search → covered yes/no, distance to nearest station | UX + data | Number of coverage checks, conversion after a check |
| O5 | Compare | **Plain-language labels and licence notes** (free / paid, commercial use allowed, what VRS means) in tooltips, kept out of the main path | UX writing | Survey: "I understood the options" |
| O6 | Sign up and pay | **Instant checkout** for GloPos-backed networks, no manual approval, with credentials issued through the GloPos API ⚠ | GloPos platform + dev | Time from search to credentials, checkout completion rate |
| O7 | Set up | **Setup guide for each device** (Emlid, ArduSimple, Trimble, etc.) with credentials and the mountpoint already filled in | Content + UX | Share of buyers reaching FIX on day one ⚠, support tickets per buyer |
| O8 | Set up | **Connection check:** show whether the user's account is connected to the caster (GloPos sees the session) ⚠ | GloPos platform | Fewer "doesn't work" tickets |
| O9 | Use and renew | **Renewal reminders and a coverage check for new sites**, keeping the user's account across regions | Product | Renewal rate, buyers who return |
| O10 | Redirect listings | For non-GloPos networks: still show coverage, price and licence, and make it clear the user is going to the provider's site | UX | Click-throughs to providers, operator enquiries |

**Biggest opportunities:** O6 + O7 + O8. Instant credentials, a setup guide for his device, and a connection check together turn the worst point of the journey into the main reason to buy through a GloPos-backed listing. Competitors (RTKfix, provider sites) don't cover phase 5 at all.

---

## Questions this map raises

1. Can the GloPos API **create a user and subscription automatically** at checkout, and **report whether a user is connected**? (Decides whether O6 and O8 are possible.)
2. Who **pays** at checkout: the marketplace (as merchant) or the operator (GloPos as the payment platform)? This affects invoices and VAT.
3. Do operators allow **instant activation** without their own approval? Some may require it for licensing reasons ⚠.
4. Which **rover brands** do we cover with setup guides at launch? (Suggestion: Emlid, ArduSimple/u-blox, then survey brands.)

## Next maps
- **Marta:** compare and buy several seats (adds the comparison and company invoicing).
- **Elena:** claim and manage a listing (supply side). Consider a **service blueprint** of GloPos checkout and credential issuing.
