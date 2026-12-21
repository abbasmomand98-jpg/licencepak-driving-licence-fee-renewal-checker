// LicencePak canonical data. Fees checked 21 Dec 2026.
// Punjab: DLIMS / Dastak (dlims.punjab.gov.pk). Learner Rs 500 per
// category online, valid 180 days, issued instantly after PSID
// payment; test bike Rs 50 / car Rs 150 / LTV Rs 150; licence fee
// per year bike Rs 450 / car Rs 1,350 / LTV Rs 1,850; courier
// Rs 480 one-off; 1-5 years. Renewal: same yearly fee + Rs 480
// courier, no test. Late fine 1-3 months = half the yearly fee,
// 3 months-1 year = full, over 1 year = 2.5x. Duplicate bike
// Rs 100 / car Rs 150 + courier. Verify a licence by CNIC on DLIMS.
// KP: Peshawar Traffic Police procedure page (ptpkp.gov.pk,
// checked 3 Dec 2026) + Dastak KP — learner Rs 1,000, medical
// Rs 150, test + e-test Rs 500, card Rs 2,000 valid 5 years,
// duplicate Rs 2,000, renewal Rs 2,500 within 1 month of expiry,
// Rs 5,000 after 3 years; the intermediate band is not published.
// CONFLICT (stated honestly): an older KP fee-structure page lists
// lower figures (renewal Rs 1,000 / 1,500 / 3,000). This demo uses
// the procedure-page figures as the main ones — confirm in Dastak
// or at the branch. Learner matures in 45 days in KP; guides
// report 42 days in Punjab, which DLIMS does not publish (labelled
// "reported"). KP helpline 1915.
// Law/fines: an expired licence is no effective licence (Provincial
// Motor Vehicles Ordinance 1965, s.3); there is no grace period to
// drive — 30 days is only a fee rule. Punjab May 2026 schedule: no
// valid licence bike/rickshaw Rs 2,000, car/larger Rs 5,000, plus
// 4 penalty points, vehicle can be impounded. Sindh far steeper
// (reported Rs 20,000 bike / Rs 25,000 car in Karachi — labelled
// reported). Motorways: NHSO s.65, up to 6 months / Rs 1,000 /
// impound. Persona is SAMPLE data. General information, not legal
// advice. Unofficial concept, not affiliated with DLIMS, Dastak,
// Punjab or KP Traffic Police.
const LicencePakData = {
  today: "2026-12-21",
  persona: { name: "Haris Mehmood", age: 27, city: "Lahore",
             expiredMonthsAgo: 14 },
  canonical: {
    // Haris (sample): car licence expired 14 months ago, renew 1 year
    renewCarLate: 5205,     // 1,350 + 3,375 late fine + 480 courier
    renewCarOnTime: 1830,   // 1,350 + 480 courier
    waitingCost: 3375,      // the late fine alone
    fineRiskCar: 5000,      // Punjab, no valid licence, car/larger
    newCar1: 2480,          // 500 + 150 + 1,350 + 480
    newCar5: 7880,          // 500 + 150 + 6,750 + 480
    newBike1: 1480,         // 500 + 50 + 450 + 480
    newBike5: 3280,         // 500 + 50 + 2,250 + 480
    bikeRenewLate2: 1155,   // 450 + 225 + 480 (2 months late, 1 year)
    kpFresh: 3650,          // 1,000 + 150 + 500 + 2,000 (5-year card)
    kpRenewWithinMonth: 2500,
    kpRenewAfter3Years: 5000
  },
  punjab: {
    learner: 500, learnerValidDays: 180, courier: 480,
    learnerWaitDaysReported: 42, // guides report; DLIMS unpublished
    categories: {
      bike: { label: "Motorcycle / bike", test: 50, yearly: 450,
              duplicate: 100, fineNoLicence: 2000 },
      car: { label: "Car", test: 150, yearly: 1350,
             duplicate: 150, fineNoLicence: 5000 },
      ltv: { label: "LTV (light transport)", test: 150, yearly: 1850,
             duplicate: null, fineNoLicence: 5000 }
    }
  },
  kp: {
    learner: 1000, medical: 150, test: 500, card: 2000,
    cardYears: 5, duplicate: 2000, learnerWaitDays: 45,
    renewWithinMonth: 2500, renewAfter3Years: 5000,
    helpline: "1915",
    conflictNote: "An older KP fee-structure page lists lower figures (renewal Rs 1,000 / 1,500 / 3,000). This demo uses the Traffic Police procedure-page figures — confirm in Dastak or at the branch."
  },
  // Journey / planner steps.
  steps: [
    { when: "Day 0", what: "Learner licence online", tag: "LEARNER",
      sub: "Punjab DLIMS: Rs 500 per category, valid 180 days, instant after PSID payment. KP: Rs 1,000. Pay by PSID/voucher — never cash to a tout." },
    { when: "Wait", what: "Learner matures", tag: "WAIT",
      sub: "KP: 45 days. Punjab: guides report 42 days (DLIMS does not publish it — reported, confirm on DLIMS). Practise with conditions: L plate, supervised." },
    { when: "Test day", what: "Signs + road test", tag: "TEST",
      sub: "Punjab test fee: bike Rs 50, car Rs 150, LTV Rs 150. KP: test + e-test Rs 500, medical Rs 150. Nobody can sell you a licence without the test." },
    { when: "After passing", what: "Pay the licence fee", tag: "PAY",
      sub: "Punjab per year: bike Rs 450, car Rs 1,350, LTV Rs 1,850, for 1-5 years, plus Rs 480 courier. Car 1 year regular incl. test: Rs 1,980 (excl. learner); bike Rs 980." },
    { when: "Card arrives", what: "Check + verify by CNIC", tag: "VERIFY",
      sub: "Punjab card comes by courier (Rs 480 one-off). KP card Rs 2,000, valid 5 years. Verify the licence by CNIC on DLIMS — the real portal, not a lookalike." },
    { when: "Before expiry", what: "Renew on time", tag: "RENEW",
      sub: "Punjab renewal: same yearly fee + Rs 480 courier, no test. Late: 1-3 months half a year's fee, 3 months-1 year full, over 1 year 2.5x. No grace period to drive." }
  ],
  traps: [
    { title: "Fake DLIMS site wants your CNIC scan", fix: "Lookalike sites harvest CNICs and ask payment to a personal account. Use dlims.punjab.gov.pk / Dastak only, pay by PSID, and verify your licence by CNIC there." },
    { title: "Agent: licence without a test", fix: "No test, no licence. An agent promising one is selling a fake or a shortcut that collapses at the first check. Punjab test is Rs 50-150 — the test is not the expensive part." },
    { title: "\"30-day grace to drive\"", fix: "Myth. An expired licence is no effective licence (Motor Vehicles Ordinance 1965, s.3). 30 days is only a fee rule — there is no grace period to drive." },
    { title: "Cash to a tout, no PSID", fix: "Official money moves by PSID/voucher with a record. Cash to a tout leaves no proof and no licence. Learner Punjab Rs 500 online, instant after PSID payment." },
    { title: "Car licence covers the bike", fix: "Categories are separate. A car licence does not cover a motorcycle — each category has its own learner (Rs 500) and test (bike Rs 50)." },
    { title: "Expired licence is \"basically fine\"", fix: "Punjab May 2026: no valid licence Rs 2,000 bike / Rs 5,000 car, plus 4 penalty points, vehicle can be impounded. Renewal on time (car, 1 year) is Rs 1,830 all-in." },
    { title: "Learner driving alone, no L plate", fix: "A learner licence has conditions — supervised driving and the L plate. Alone in traffic on a learner is driving without an effective licence." },
    { title: "Old fee table / wrong province portal", fix: "Fees differ by province and old tables circulate (KP pages even disagree with each other). Pay the current amount on your own province's portal — Punjab DLIMS/Dastak, KP Dastak." }
  ],
  quiz: [
    { q: "A Punjab car licence for 1 year, regular incl. test, is Rs 1,980 before the learner fee.", a: true, why: "Test Rs 150 + licence Rs 1,350 + courier Rs 480 = Rs 1,980. With the Rs 500 learner, the full journey is Rs 2,480." },
    { q: "You get 30 days' grace to keep driving after expiry.", a: false, why: "Trap #3 — expired means no effective licence (Ordinance 1965, s.3). 30 days is only a fee rule." },
    { q: "Renewing a Punjab car licence 14 months late (1 year) costs Rs 5,205.", a: true, why: "Rs 1,350 + Rs 3,375 late fine (2.5x) + Rs 480 courier = Rs 5,205. On time: Rs 1,830." },
    { q: "An agent can legally get you a licence without the road test.", a: false, why: "Trap #2 — no test, no licence. The Punjab test fee is only Rs 50-150." },
    { q: "Driving a car on an expired licence in Punjab risks a Rs 5,000 fine and 4 points.", a: true, why: "May 2026 schedule: car/larger Rs 5,000, bike Rs 2,000, +4 penalty points, vehicle can be impounded." },
    { q: "Your car licence also covers your motorcycle.", a: false, why: "Trap #5 — categories are separate; the bike needs its own learner and test." },
    { q: "A fresh KP licence totals Rs 3,650 for a 5-year card.", a: true, why: "Learner Rs 1,000 + medical Rs 150 + test/e-test Rs 500 + card Rs 2,000 = Rs 3,650 (procedure-page figures)." },
    { q: "Paying cash to a tout outside the office is the official route.", a: false, why: "Trap #4 — official payment is by PSID/voucher. Cash to a tout leaves no record." }
  ],
  checklist: [
    "Check your expiry date today — verify by CNIC on DLIMS (Punjab)",
    "Renew before expiry: Punjab yearly fee + Rs 480 courier, no test",
    "New licence? Learner first (Punjab Rs 500 online, 180 days)",
    "Wait for the learner to mature — KP 45 days, Punjab reported 42",
    "Book the test on the official portal; pay by PSID, never cash",
    "Right category for the vehicle — car does not cover bike",
    "Keep the PSID/voucher record; ignore agents and lookalike sites"
  ],
  facts: [
    "Punjab DLIMS/Dastak: learner Rs 500 per category online, valid 180 days, instant after PSID payment; test bike Rs 50 / car Rs 150 / LTV Rs 150",
    "Punjab licence fee per year: bike Rs 450, car Rs 1,350, LTV Rs 1,850; courier Rs 480 one-off; 1-5 years. Car 1 year regular incl. test Rs 1,980 (excl. learner), bike Rs 980",
    "Punjab renewal: same yearly fee + Rs 480 courier, no test. Late fine 1-3 months half the yearly fee (car Rs 675), 3 months-1 year full (car Rs 1,350), over 1 year 2.5x (car Rs 3,375, bike Rs 1,125)",
    "Punjab duplicate: bike Rs 100, car Rs 150, plus courier. Verify a licence by CNIC on DLIMS (dlims.punjab.gov.pk)",
    "KP (Traffic Police procedure page + Dastak): learner Rs 1,000, medical Rs 150, test + e-test Rs 500, card Rs 2,000 valid 5 years, duplicate Rs 2,000; renewal Rs 2,500 within 1 month, Rs 5,000 after 3 years; intermediate band not published — confirm in Dastak/at branch. Helpline 1915",
    "KP conflict, stated honestly: an older KP fee-structure page lists lower figures (renewal Rs 1,000 / 1,500 / 3,000); this demo uses the procedure-page figures as the main ones",
    "Expired licence = no effective licence (Provincial Motor Vehicles Ordinance 1965, s.3); no grace period to drive — 30 days is only a fee rule",
    "Punjab May 2026 fines: no valid licence bike/rickshaw Rs 2,000, car/larger Rs 5,000, +4 penalty points, vehicle can be impounded. Sindh reported far steeper (Rs 20,000 bike / Rs 25,000 car, Karachi — reported). Motorways NHSO s.65: up to 6 months / Rs 1,000 / impound",
    "Learner matures: KP 45 days; Punjab guides report 42 days, DLIMS does not publish it (reported). Sample story: Haris Mehmood, 27, Lahore, car licence expired 14 months ago — renew 1 year now Rs 5,205 vs Rs 1,830 on time; waiting cost Rs 3,375 extra"
  ]
};
if (typeof module !== "undefined") module.exports = LicencePakData;
