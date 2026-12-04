# Proto-personas: GloPos RTK Marketplace

> **Status: PROTO-PERSONAS (unvalidated).** These are built from domain knowledge and assumptions, not user research. Every trait marked ⚠ needs validating in interviews before it drives a major design decision.
>
> Last updated: 2026-11-02

**Personas:** 3 demand-side (people who need corrections) and 1 supply-side (people who sell corrections).

| | Persona | Role | Priority |
|---|---|---|---|
| 1 | Lukas Brenner | New rover owner, small contractor | **Primary** |
| 2 | Marta Nováková | Professional surveyor | Secondary |
| 3 | Jan Dvořák | Farmer with auto-steer | Secondary |
| 4 | Elena Varga | RTK network operator | Supply-side |

**Considered and merged:** *Equipment dealer/reseller.* Dealers mostly act on behalf of Lukas and Jan by recommending a network to a customer. Their need is covered by making region and network pages **shareable and linkable**, so they don't get their own persona.

---

## 1. Lukas Brenner, 34 (PRIMARY)
Owner of a 4-person landscaping & small-earthworks company · Linz, Austria

*Photo: man in a hi-vis jacket on a building site, holding a phone next to a GNSS pole.*

> "I paid €2,500 for this receiver. Why is the hard part figuring out where the signal comes from?"

**Bought a rover to stop paying a surveyor. Now stuck at the last step: getting corrections.**

### Goals
- Get his new rover (e.g. Emlid Reach RS3) to a **FIX** on site today or tomorrow, not next week.
- Pay a **predictable, small** amount, monthly or per season, with no long contract.
- Know for sure that the job sites he works at are covered.

### Frustrations
- ⚠ Doesn't understand NTRIP, mountpoints, VRS vs. single base. The rover app asks for fields he can't fill in.
- Googling "RTK Austria" gives forums, government PDFs and provider sites, each in a different layout. Prices are often hidden behind "contact sales".
- Can't tell whether a free government network (APOS) is allowed for commercial use, or how good it is.
- Sign-up that needs manual approval or email back and forth kills his momentum.

### Behaviors
- Searches Google on his phone: "RTK correction Austria", "NTRIP Oberösterreich", "Emlid NTRIP provider".
- ⚠ Watches YouTube setup videos for his rover brand, and asks in Facebook groups and the Emlid forum.
- Picks the first option that looks legitimate and has a clear price. Doesn't compare more than 2–3.

### Context of use
By choice, **once or twice a year** (first setup, then renewal or moving to a new region). Mostly **on a phone, outdoors, next to the rover**, with a laptop sometimes at the office. He arrives from search straight onto a region page, never the homepage.

**RTK knowledge:** Low · **Tech comfort:** Medium · **Decision style:** Fast, trusts clarity over completeness

### Key tasks
1. Confirm that his location is covered.
2. Pick one option.
3. Pay.
4. Copy the credentials into the rover app.
5. See a FIX.

### Design implications
- The **region landing page** is his homepage. Answer "who covers here, what it costs, how fast I can start" in the first screen.
- Explain jargon where it appears (tooltips, "what is NTRIP?"), and keep it out of the main path.
- **Credentials shown on screen right after purchase**, with copy buttons and **setup steps for his rover brand**.
- Mobile-first. One-handed, readable in sunlight.

---

## 2. Marta Nováková, 46 (SECONDARY)
Licensed land surveyor at a mid-size engineering firm · Brno, Czech Republic

*Photo: woman at a total station / GNSS pole on a road-construction site, with a field tablet.*

> "Show me the station spacing, the formats and the price per month. I can decide in two minutes. Don't make me log in to see it."

**An expert who compares networks on accuracy, reliability and terms, and hates hidden information.**

### Goals
- Pick the most **reliable network with the best accuracy** for a project in a new region or country.
- Compare commercial and government networks **side by side** on technical specs and price.
- Get several licences for her crew quickly, with an invoice the company can process.

### Frustrations
- Prices and technical details hidden behind a login or a sales call (as in the RTKfix console).
- Coverage maps that are marketing pictures, not real station locations or spacing.
- ⚠ Doesn't know a network has had outages until she's in the field.
- Each network has its own account, invoicing and renewal date.

### Behaviors
- Already holds 1–2 subscriptions (e.g. CZEPOS, a commercial VRS). Looks for new ones when a project is outside their coverage.
- Checks station density on a map, supported constellations, RTCM version, VRS/MAC/nearest-base.
- ⚠ Asks colleagues and reads trade forums. Trusts peer opinion over marketing.

### Context of use
By job, **a few times a year** per new project. **Desktop at the office** for comparing, then a **tablet or phone in the field** for credentials. Might come from search ("RTK network Slovakia") or by browsing the map directly.

**RTK knowledge:** Expert · **Tech comfort:** High · **Decision style:** Analytical, compares specs

### Key tasks
1. Find networks for a region using the map.
2. Compare 2–4 networks on specs and price.
3. Buy several seats with a company invoice.
4. Hand out credentials to her crew.

### Design implications
- **Map and list as one view**, with real station markers and coverage.
- A **comparison view** with technical specs (constellations, RTCM version, solution type, station count, uptime).
- **Pricing visible without login.** This is the main difference from RTKfix.
- Account and invoicing for a company with several seats, and ideally one account across several GloPos networks.
- Peer **reviews/ratings** matter more to her than to anyone else.

---

## 3. Jan Dvořák, 52 (SECONDARY)
Arable farmer, 400 ha, tractor with auto-steer · South Moravia, Czech Republic

*Photo: farmer in a tractor cab with a guidance display and a phone in a cradle.*

> "My dealer set up the tractor. I just need the signal to work in spring, and to know what it costs."

**Needs RTK as a utility for the season. Prices it per season and per hectare, not per spec.**

### Goals
- Get **reliable RTK during the season** (planting, spraying), with no dropouts in the field.
- **Lowest reasonable price**, ideally seasonal or yearly.
- Not have to deal with technical setup, or have someone else (the dealer) do it.

### Frustrations
- ⚠ Rural fields where mobile coverage or station density is weak. Doesn't know whether a network actually works out there.
- English-only sites and technical jargon.
- Credentials that expire mid-season without warning.

### Behaviors
- ⚠ Relies on his **machinery dealer** or neighbours for recommendations.
- Searches in **Czech** ("RTK signál pro traktor", "RTK korekce cena").
- Renews once a year. Sensitive to price changes.

### Context of use
By need, **once a year** (pre-season renewal or a new tractor). On a **phone**, often in the evening or in the cab. He may get a link from his dealer instead of searching.

**RTK knowledge:** Low–medium (knows "RTK", not the protocol) · **Tech comfort:** Low–medium · **Decision style:** Price + recommendation

### Key tasks
1. Check coverage for his fields.
2. Buy or renew a season plan.
3. Get credentials that his dealer or terminal can use.

### Design implications
- **Language versions are essential**, not optional. Search terms in local languages drive region pages.
- **Check coverage by address or field location**, not only on a zoomable map.
- Clear **seasonal/annual pricing** and **renewal reminders**.
- Credentials must be **easy to forward** to a dealer (share link, email, print).
- Show the brands of farm equipment each network works with (Trimble, John Deere, etc.) ⚠.

---

## 4. Elena Varga, 39 (SUPPLY-SIDE)
Business manager at a regional commercial RTK network (~60 stations) · Budapest, Hungary

*Photo: woman at a desk with a monitoring dashboard showing a station map.*

> "Our network is good, but our sign-up page has been the same for eight years. I want users to find us and pay without calling me."

**A network operator who wants more subscribers and less manual onboarding.**

### Goals
- **Get more paying users** from outside her existing customer base.
- **Automate sign-up and payment**, so there's no manual approval or invoicing for small customers.
- Have her network **shown accurately and attractively** (coverage, specs, price).

### Frustrations
- Her own website ranks poorly against government networks and big brands.
- Directories (RTKfix etc.) list her network with **wrong or missing data** that she can't edit.
- Onboarding small users (Lukas, Jan) costs more support time than they pay.

### Behaviors
- Uses GloPos (or a competitor, or a legacy caster) for users and subscriptions.
- ⚠ Watches competitor prices and directory listings.
- Measures success in new subscriptions per month and support tickets.

### Context of use
By job, **monthly or less** on the marketplace: claiming and editing her listing, checking leads and sales stats. **Desktop.**

**Two variants to design for:**
- **GloPos client:** gets "Buy" with instant activation. Wants sales reports.
- **Not yet a client:** gets a redirect listing. This is the **upgrade path**: "Get instant Buy by moving to GloPos".

### Design implications
- **Claim/edit your listing** (later phase, but plan the data model for it now).
- Make the difference between a GloPos-powered listing and a redirect listing **visible to users and attractive to operators**, without misleading users.
- Lead and sales stats per operator.

---

## Cross-persona insights

| Need | Lukas | Marta | Jan | Elena |
|---|:-:|:-:|:-:|:-:|
| Lands from search on a region page | ●●● | ●● | ●● | – |
| Mobile-first | ●●● | ● | ●●● | – |
| Visible pricing (no login) | ●●● | ●●● | ●●● | ●● |
| Instant credentials after purchase | ●●● | ●● | ●● | ●●● |
| Setup guide for their rover/terminal brand | ●●● | ● | ●● | ● |
| Technical comparison | ● | ●●● | ● | ●● |
| Local language | ●● | ●● | ●●● | ●● |
| Reviews / peer trust | ●● | ●●● | ●● | ●● |
| Account with several seats / invoicing | – | ●●● | ● | – |

**Design for Lukas first.** If he can go from a Google search to a FIX in under 5 minutes on his phone, the core works. Marta adds depth (map, comparison, specs). Jan adds language and seasonal requirements. Elena sets what the data model and listing types need.

---

## Validation plan (lightweight)

1. **5–6 short interviews (20 min):** 2 recent rover buyers (Emlid/ArduSimple community), 2 surveyors, 1–2 farmers or ag dealers.
2. **3 operator interviews**, using existing GloPos clients. Fast and cheap to arrange.
3. **Search-term research:** what people actually type, by country and language. This validates the "search" entry point.
4. **Forum mining:** Emlid forum, r/Surveying, agricultural forums, looking for "which NTRIP provider" threads and the pain points in them.
5. Check the ⚠ items first. Then update the personas and drop the "proto" label.
