# Product owner interview: summary

Date: 2026-12-03
Source: notes pasted by the designer after the interview (verbatim at the end).
Use: starting point for the design. Where this file and an earlier assumption disagree, this file wins.

## 1. Goal
Offer RTK providers to people who own a device that needs to receive corrections.

## 2. How people arrive
- People search Google or an AI assistant for "RTK providers for my location". Our page should be listed.
- A result click **does not go to the landing page**. It goes **straight to the map**, already showing the covered location.
- So every location needs its own entry point (a URL that opens the map and list for that place).

## 3. Landing page
- Straightforward. One main call to action: "Find providers" (wording open).
- A list of countries the visitor can pick from. Selecting one and pressing the call to action leads to the map and list for that location.

## 4. Browse (map and list)
- Keep **Map and List** as two views. Some people don't like using a map. **Map is the default.**
- In the list, **group providers by type**: Glopos clients and external providers.

## 5. Tone and brand
- Neutral tone.
- Glopos is still mentioned, with links to it.

## 6. Plans and payment
- Payment goes through a **Stripe paywall**. It is **not built in code**: it only goes to Figma, so it is **mocked** here.
- **The plan's time period comes from Glopos.** The user cannot pick dates.
- One provider can have **several plans, each with its own period** (for example three plans with three different periods). Each plan is individual.

## 7. After activation
- The user receives a **Glopos login**.
- The information is **sent by email**.

## 8. Decisions this settles

| # | Decision | Result |
|---|---|---|
| D1 | Glopos-branded or neutral? | **Agreed:** neutral tone; Glopos is mentioned and linked |
| D2 | Where does checkout happen? | **Agreed:** on the marketplace, with a Stripe paywall (mocked in design) |
| D5 | Rank Glopos networks first? | **Agreed:** group by type (Glopos clients, external providers). Order inside the page was not stated; Glopos clients stay first |
| D8 | Subscriptions, credits, or both? | **Partly:** subscription plans confirmed (periods set in Glopos). Credits were not discussed, so that part stays open |
| D3, D4, D6, D7 | Coverage data, prices of other networks, launch regions, operators editing listings | **Not discussed:** still open |

## 9. What this changes in the current sketch

| Area | Sketch today | Interview says |
|---|---|---|
| First screen | Search by city, with a map | Simple landing with one call to action and a country list |
| Entry from search engines | Starts at the search screen | Arrives directly on the map for the location |
| Plans | Monthly, yearly and credits, with periods we invented | Each provider lists its own plans, each with a fixed period from Glopos; no date picking |
| After payment | Credentials, a connection check and setup steps shown on the page | A Glopos login is sent by email |
| Payment screen | Card form we drew | Stripe paywall, mocked (a placeholder in the sketch) |
| Browse, grouping, Map default | Already as described | No change |

## 10. Open questions
1. After activation, does the page still show setup steps (receiver, host, mountpoint) and a connection check, or does all of that live in Glopos?
2. Do plans renew automatically, or does access simply end after the period? (Our "cancel at any time" text assumes renewal.)
3. How does someone who is already a Glopos client buy? Do they sign in first, or does the email login only apply to new users?
4. Which countries appear on the landing page (links to launch regions, D6)?
5. How granular are the location entry points: one per country, or also regions and cities?
6. How is each plan labelled when periods differ (for example "30 days", "90 days")?
7. Are credits offered at all? (Update, 2026-12-03, designer: yes, a provider can offer subscriptions, credit packs or both. The design assumes fixed packs that expire 12 months after purchase; what one credit equals is not stated. To confirm with the PO and Glopos.)

## Raw notes (verbatim)
- The main goal is to offer an RTK providers for people who have a device that needs to receive the corrections
- The use case might be that people search for "RTK providers for my location" and in google or AI our page would be listed. Therefore on clicking they wouldn't go to the landing page itself, but straight to the map that is covered.
- The landing page should be straight forward with CTA to be "find providers" or something. Perhaps even have a list with different countries. So user can select, find providers and is redirected to the map and list of providers for its selected location.
- The tone of page should be neutral. Nonetheless we need to mention Glopos and have some links to it.
- When we have a list of providers, we need to group them by the type (glopos clients, external providers).
- Keep the Map and List option as some people might not like to interract with the map. Have map as a default.
- For the paying, the stripe paywall will be applied (Do not code it in the claude, as it is only going to be taken to figma). Perhaps only mock it
- When activating subscription. The given time period of the plan is taken from glopos. Therefore we can't select between certain dates. Therefore 1 provider can have 3 different plans with 3 different times and we need to make them individual each.
- after activating, user receives log in to glopos, info sent to email.
