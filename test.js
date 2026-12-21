// LicencePak unit tests — node test.js
const D = require("./data.js");
const L = require("./logic.js");
let n = 0;
function eq(actual, expected, msg) {
  n++;
  if (actual !== expected) { console.error("FAIL:", msg, "got", actual, "want", expected); process.exit(1); }
}
function ok(cond, msg) { n++; if (!cond) { console.error("FAIL:", msg); process.exit(1); } }

// Canonical math (must match mockups, slides, copy).
eq(1350 + 3375 + 480, 5205, "Haris renewal arithmetic");
eq(1350 + 480, 1830, "on-time arithmetic");
eq(5205 - 1830, 3375, "waiting-cost arithmetic");
eq(500 + 150 + 1350 + 480, 2480, "new Punjab car 1yr arithmetic");
eq(500 + 150 + 6750 + 480, 7880, "new Punjab car 5yr arithmetic");
eq(500 + 50 + 450 + 480, 1480, "new Punjab bike 1yr arithmetic");
eq(500 + 50 + 2250 + 480, 3280, "new Punjab bike 5yr arithmetic");
eq(450 + 225 + 480, 1155, "bike renewal 2mo late arithmetic");
eq(1000 + 150 + 500 + 2000, 3650, "KP fresh arithmetic");
eq(150 + 1350 + 480, 1980, "car 1yr regular incl test (hero)");
eq(50 + 450 + 480, 980, "bike 1yr regular incl test");

// Late-fine bands
eq(L.punjabLateFine(1350, 0), 0, "on time no fine");
eq(L.punjabLateFine(1350, 1), 675, "car 1mo half fee");
eq(L.punjabLateFine(1350, 3), 675, "car 3mo half fee");
eq(L.punjabLateFine(1350, 4), 1350, "car 4mo full fee");
eq(L.punjabLateFine(1350, 12), 1350, "car 12mo full fee");
eq(L.punjabLateFine(1350, 13), 3375, "car 13mo 2.5x");
eq(L.punjabLateFine(1350, 14), 3375, "car 14mo 2.5x (Haris)");
eq(L.punjabLateFine(450, 2), 225, "bike 2mo half fee");
eq(L.punjabLateFine(450, 14), 1125, "bike >1yr 2.5x");
eq(L.punjabLateFine("x", null), 0, "junk late fine safe");

// Haris canonical checker result
const haris = L.licenceCheck({ province: "punjab", category: "car",
  kind: "renewal", years: 1, monthsLate: 14 });
eq(haris.total, 5205, "Haris total Rs 5,205");
eq(haris.onTimeTotal, 1830, "Haris on time Rs 1,830");
eq(haris.extra, 3375, "waiting cost Rs 3,375");
eq(haris.lateFine, 3375, "late fine Rs 3,375");
eq(haris.fineRisk, 5000, "fine risk Rs 5,000");
eq(haris.items.length, 3, "Haris itemised 3 rows");
eq(haris.items[0][1], 1350, "renewal fee row");
eq(haris.items[1][1], 3375, "late fine row");
eq(haris.items[2][1], 480, "courier row");
ok(haris.verdict.includes("NO EFFECTIVE LICENCE"), "expired verdict");

// New licences Punjab
eq(L.licenceCheck({ province: "punjab", category: "car", kind: "new", years: 1, monthsLate: 0 }).total, 2480, "new car 1yr");
eq(L.licenceCheck({ province: "punjab", category: "car", kind: "new", years: 5, monthsLate: 0 }).total, 7880, "new car 5yr");
eq(L.licenceCheck({ province: "punjab", category: "bike", kind: "new", years: 1, monthsLate: 0 }).total, 1480, "new bike 1yr");
eq(L.licenceCheck({ province: "punjab", category: "bike", kind: "new", years: 5, monthsLate: 0 }).total, 3280, "new bike 5yr");
eq(L.licenceCheck({ province: "punjab", category: "ltv", kind: "new", years: 1, monthsLate: 0 }).total, 2980, "new LTV 1yr 500+150+1850+480");
eq(L.licenceCheck({ province: "punjab", category: "bike", kind: "renewal", years: 1, monthsLate: 2 }).total, 1155, "bike renewal 2mo late");
eq(L.licenceCheck({ province: "punjab", category: "car", kind: "renewal", years: 1, monthsLate: 0 }).total, 1830, "car renewal on time");
eq(L.licenceCheck({ province: "punjab", category: "bike", kind: "renewal", years: 1, monthsLate: 14 }).fineRisk, 2000, "bike fine risk Rs 2,000");
eq(L.licenceCheck({ province: "punjab", category: "car", kind: "new", years: 9, monthsLate: 0 }).years, 5, "years clamped to 5");
eq(L.licenceCheck({ province: "punjab", category: "car", kind: "new", years: 0, monthsLate: 0 }).years, 1, "years clamped to 1");

// KP
eq(L.licenceCheck({ province: "kp", category: "car", kind: "new", years: 5, monthsLate: 0 }).total, 3650, "KP fresh Rs 3,650");
eq(L.licenceCheck({ province: "kp", category: "car", kind: "renewal", years: 5, monthsLate: 0 }).total, 2500, "KP renewal within month");
eq(L.licenceCheck({ province: "kp", category: "car", kind: "renewal", years: 5, monthsLate: 1 }).total, 2500, "KP renewal 1mo");
eq(L.licenceCheck({ province: "kp", category: "car", kind: "renewal", years: 5, monthsLate: 40 }).total, 5000, "KP renewal after 3yrs");
eq(L.licenceCheck({ province: "kp", category: "car", kind: "renewal", years: 5, monthsLate: 40 }).extra, 2500, "KP double = Rs 2,500 extra");
const kpMid = L.licenceCheck({ province: "kp", category: "car", kind: "renewal", years: 5, monthsLate: 12 });
eq(kpMid.total, null, "KP intermediate band unpublished -> null, never guessed");
ok(kpMid.verdict.includes("NOT PUBLISHED"), "KP intermediate verdict honest");
eq(kpMid.fineRisk, null, "KP fine risk not stated, not invented");

// Compare totals agree with canonical
const c = L.compareTotals();
eq(c.punjabCarNew1, D.canonical.newCar1, "compare car new 1");
eq(c.punjabCarNew5, D.canonical.newCar5, "compare car new 5");
eq(c.punjabBikeNew1, D.canonical.newBike1, "compare bike new 1");
eq(c.punjabBikeNew5, D.canonical.newBike5, "compare bike new 5");
eq(c.punjabCarRenew14Late, D.canonical.renewCarLate, "compare Haris");
eq(c.punjabBikeRenew2Late, D.canonical.bikeRenewLate2, "compare bike late");
eq(c.kpFresh, D.canonical.kpFresh, "compare KP fresh");
eq(c.kpRenewWithinMonth, 2500, "compare KP within month");
eq(c.kpRenewAfter3Years, 5000, "compare KP after 3 years");
eq(c.kpRenewAfter3Years, c.kpRenewWithinMonth * 2, "KP renewal doubles");

// Canonical data integrity
eq(D.today, "2026-12-21", "today pinned");
eq(D.persona.name, "Haris Mehmood", "persona name");
eq(D.persona.age, 27, "persona age");
eq(D.persona.city, "Lahore", "persona city");
eq(D.persona.expiredMonthsAgo, 14, "expired 14 months");
eq(D.punjab.learner, 500, "Punjab learner Rs 500");
eq(D.punjab.learnerValidDays, 180, "learner valid 180 days");
eq(D.punjab.courier, 480, "courier Rs 480");
eq(D.punjab.categories.car.yearly, 1350, "car yearly");
eq(D.punjab.categories.bike.yearly, 450, "bike yearly");
eq(D.punjab.categories.ltv.yearly, 1850, "LTV yearly");
eq(D.punjab.categories.bike.duplicate, 100, "bike duplicate");
eq(D.punjab.categories.car.duplicate, 150, "car duplicate");
eq(D.kp.card, 2000, "KP card Rs 2,000");
eq(D.kp.duplicate, 2000, "KP duplicate Rs 2,000");
eq(D.kp.helpline, "1915", "KP helpline");
ok(D.kp.conflictNote.includes("1,000 / 1,500 / 3,000"), "KP conflict stated");
eq(D.steps.length, 6, "6 journey steps");
eq(D.traps.length, 8, "8 traps");
eq(D.quiz.length, 8, "8 quiz");
eq(D.checklist.length, 7, "7 checks");
ok(D.facts.some(f => f.includes("no effective licence")), "s.3 fact");
ok(D.facts.some(f => f.includes("reported")), "Sindh/Punjab-wait reported labels");
ok(D.facts.some(f => f.includes("1915")), "helpline fact");
ok(D.traps.some(t => t.title.includes("Fake DLIMS")), "fake site trap");
ok(D.traps.some(t => t.fix.includes("PSID")), "PSID trap fix");

// Quiz scoring
eq(L.scoreQuiz(D.quiz, D.quiz.map(q => q.a)).score, 8, "quiz all right");
eq(L.scoreQuiz(D.quiz, D.quiz.map(q => !q.a)).score, 0, "quiz all wrong");
eq(L.scoreQuiz(D.quiz, D.quiz.map(() => null)).score, 0, "quiz unanswered");
for (let i = 0; i < 8; i++) {
  const ans = D.quiz.map(q => q.a); ans[i] = !ans[i];
  eq(L.scoreQuiz(D.quiz, ans).score, 7, "quiz one wrong " + i);
}

// Rupee formatting
eq(L.rs(5205), "Rs 5,205", "rs Haris total");
eq(L.rs(1980), "Rs 1,980", "rs hero");
eq(L.rs(5000), "Rs 5,000", "rs fine");
eq(L.rs(480), "Rs 480", "rs courier");
eq(L.rs(0), "Rs 0", "rs 0");

// Progress
for (let done = 0; done <= 7; done++) {
  const p = L.progress(done, 7);
  eq(p.done, done, "progress done"); eq(p.pct, Math.round(done / 7 * 100), "progress pct");
}
eq(L.progress(0, 0).pct, 0, "progress empty");

console.log(n + " unit assertions passed");
