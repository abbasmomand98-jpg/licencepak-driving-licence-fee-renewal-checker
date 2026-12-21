# LicencePak — Driving Licence Fee & Renewal Checker (UX Concept)

Rs 1,980 official. Expired: Rs 5,000 fine.

LicencePak is a driving licence fee and renewal checker for Pakistan. December 2026 — winter fog, year-end trips, and millions driving on expired or no licence while agents sell shortcuts and fake DLIMS sites harvest CNICs. LicencePak itemises the official fee (Punjab DLIMS/Dastak and KP), shows what waiting costs, plans the learner-to-card journey, compares Punjab vs KP, and spots the 8 traps.

**Live demo:** https://abbasmomand98-jpg.github.io/licencepak-driving-licence-fee-renewal-checker/
**Code:** https://github.com/abbasmomand98-jpg/licencepak-driving-licence-fee-renewal-checker
Behance case study: https://www.behance.net/gallery/260254237/LicencePak-Driving-Licence-Fee-Checker-(UX-Concept)

## The sample story

Haris Mehmood, 27, Lahore — car licence expired 14 months ago (sample persona; an illustrative proto-persona, not an interviewed participant).

| Haris's renewal (Punjab, car, 1 year) | LicencePak |
|---|---|
| Renewal fee | **Rs 1,350** |
| Late fine (over 1 year = 2.5x) | **Rs 3,375** |
| Courier | Rs 480 |
| **Total now** | **Rs 5,205** |
| On time it would have been | Rs 1,830 — **waiting cost Rs 3,375 extra** |
| Driving expired risks | **Rs 5,000 fine + 4 penalty points** (Punjab) |

New Punjab car journey: Rs 2,480 (1 year) / Rs 7,880 (5 years). New Punjab bike: Rs 1,480 / Rs 3,280. Bike renewal 2 months late (1 year): Rs 1,155. Fresh KP licence: Rs 3,650 for a 5-year card; KP renewal Rs 2,500 within 1 month vs Rs 5,000 after 3 years.

## Honesty note

Haris is sample data. General information, **not legal advice**. Unofficial UX concept, not affiliated with DLIMS, Dastak, or Punjab/KP Traffic Police.

Grounded facts used (checked 21 Dec 2026): Punjab DLIMS/Dastak (dlims.punjab.gov.pk) — learner Rs 500 per category online, valid 180 days, instant after PSID payment; test bike Rs 50 / car Rs 150 / LTV Rs 150; licence fee per year bike Rs 450, car Rs 1,350, LTV Rs 1,850; courier Rs 480 one-off; 1-5 years. Car 1 year regular incl. test Rs 1,980 (excl. learner), bike Rs 980. Renewal: same yearly fee + Rs 480 courier, no test. Late fine: 1-3 months half the yearly fee (car Rs 675), 3 months-1 year full (car Rs 1,350), over 1 year 2.5x (car Rs 3,375, bike Rs 1,125). Duplicate bike Rs 100, car Rs 150 + courier. Verify a licence by CNIC on DLIMS.

KP (Peshawar Traffic Police procedure page, ptpkp.gov.pk, checked 3 Dec 2026, + Dastak KP) — learner Rs 1,000, medical Rs 150, test + e-test Rs 500, card Rs 2,000 valid 5 years, duplicate Rs 2,000, renewal Rs 2,500 within 1 month of expiry, Rs 5,000 after 3 years; the intermediate band is not published — confirm in Dastak/at the branch. **Conflict, stated honestly:** an older KP fee-structure page lists lower figures (renewal Rs 1,000 / 1,500 / 3,000); this demo uses the procedure-page figures as the main ones. Learner matures in 45 days in KP; guides report 42 days in Punjab, which DLIMS does not publish (labelled reported). KP helpline 1915.

Law/fines: an expired licence is no effective licence (Provincial Motor Vehicles Ordinance 1965, s.3); there is no grace period to drive — 30 days is only a fee rule. Punjab May 2026 schedule: no valid licence bike/rickshaw Rs 2,000, car/larger Rs 5,000, +4 penalty points, vehicle can be impounded. Sindh is reported far steeper (Rs 20,000 bike / Rs 25,000 car in Karachi — reported). Motorways: NHSO s.65, up to 6 months / Rs 1,000 / impound.

## How it works

Pure HTML/CSS/JS, no frameworks, no build step. Open `index.html` and it runs.

- `data.js` — all canonical data in one place: the persona, Punjab/KP fee tables, journey steps, the 8 traps, quiz, checklist and grounded facts (with sources and the KP conflict note). Every number on the page comes from here or from `logic.js`.
- `logic.js` — pure functions with no DOM access: `punjabLateFine(yearly, monthsLate)` (half / full / 2.5x bands), `licenceCheck({province, category, kind, years, monthsLate})` (itemised total, on-time total, waiting cost, fine risk — and `null`, never a guess, for KP's unpublished intermediate renewal band), `compareTotals()` (Punjab vs KP, computed from the same checker so figures can't drift), `scoreQuiz(...)`, `progress(...)`, and `rs(n)` rupee formatting. Because it is pure, Node can test it directly.
- `app.js` — page wiring only: tab switching, rendering checker/planner/compare/spotter sections from the data, and handling clicks. "Today" is pinned to 2026-12-21 so the sample story stays stable.
- `index.html` / `style.css` — semantic sections per tab, royal blue `#1D4ED8` on paper `#F8FAFC`, amber `#F59E0B` warnings, dark outro `#0F172A`.
- `test.js` — unit tests for the logic and canonical math (118 assertions). Run `node test.js`.
- `dom-smoke.js` — a fake-DOM smoke test that loads the real `app.js`, simulates clicks, and checks the rendered figures (56 assertions). Run `node dom-smoke.js`.

## What you can learn from this project

- **Separate data, logic, and wiring.** Fee tables live in `data.js`, arithmetic in `logic.js`, DOM in `app.js`. Update a fee once and every tab agrees — the Compare tab literally calls the Checker logic.
- **Never guess an unpublished number.** KP's intermediate renewal band isn't published, so the checker returns `null` and says "confirm in Dastak" instead of inventing a fee. Honest gaps beat fake precision.
- **Show the cost of waiting.** Rs 5,205 now vs Rs 1,830 on time, with the Rs 3,375 difference named — a late fine is abstract until it's priced against the on-time total.
- **State conflicts, don't hide them.** Two official KP pages disagree; the demo says so next to the figures and points to the helpline (1915). Trust comes from the label, not the number.
- **Design for the season.** The checker exists because it is December: fog, year-end trips, expired licences. Local timing is a feature.
- **One canonical story.** Haris's Rs 5,205 anchors every screen, so the numbers never drift between pages.
- **A fake DOM can smoke-test real wiring.** `dom-smoke.js` builds just enough DOM to run `app.js` and click through it — no dependencies.

## Fork it

Fork this repo and adapt the pattern to your own local problem: swap `data.js` for your province's or country's licence, permit, or registration fees — the document people let expire; keep the checker → planner → compare → spotter structure; write your own canonical story with real, dated, labelled figures; and keep the honesty notes (sample data, conflicts, not legal advice) next to every number. If your town's pain is an official fee nobody can itemise — the pattern travels.

Available for new projects: abbasmomand98@gmail.com
