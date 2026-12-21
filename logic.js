// LicencePak pure logic — no DOM, unit-testable in Node.
// Fees checked 21 Dec 2026 (see data.js for sources + the KP
// conflict note). General information, not legal advice.
const LicencePakLogic = (() => {
  function rs(n) { return "Rs " + Number(n).toLocaleString("en-US"); }
  function num(v) { return Math.max(0, Number(v) || 0); }

  const PUNJAB = {
    learner: 500, courier: 480,
    categories: {
      bike: { test: 50, yearly: 450, duplicate: 100, fine: 2000 },
      car: { test: 150, yearly: 1350, duplicate: 150, fine: 5000 },
      ltv: { test: 150, yearly: 1850, duplicate: null, fine: 5000 }
    }
  };
  const KP = { learner: 1000, medical: 150, test: 500, card: 2000,
               duplicate: 2000, renewWithinMonth: 2500,
               renewAfter3Years: 5000 };

  // Punjab late-renewal fine: 1-3 months = half the yearly fee,
  // 3 months-1 year = full yearly fee, over 1 year = 2.5x.
  // Canonical: car 14 months late -> Rs 3,375; bike 2 months -> 225.
  function punjabLateFine(yearly, monthsLate) {
    const y = num(yearly), m = num(monthsLate);
    if (m <= 0) return 0;
    if (m <= 3) return y / 2;
    if (m <= 12) return y;
    return y * 2.5;
  }

  // The checker. input: { province: "punjab"|"kp",
  // category: "bike"|"car"|"ltv", kind: "new"|"renewal",
  // years: 1-5 (Punjab), monthsLate: number }
  // Canonical sample (Haris, sample): Punjab car renewal, 1 year,
  // 14 months late -> 1,350 + 3,375 + 480 = Rs 5,205; on time
  // Rs 1,830; waiting cost Rs 3,375 extra; driving expired risks
  // the Rs 5,000 Punjab fine + 4 penalty points.
  function licenceCheck(input) {
    const province = input.province === "kp" ? "kp" : "punjab";
    const category = PUNJAB.categories[input.category]
      ? input.category : "car";
    const kind = input.kind === "new" ? "new" : "renewal";
    const years = Math.min(5, Math.max(1, Math.round(num(input.years)) || 1));
    const monthsLate = num(input.monthsLate);
    const cat = PUNJAB.categories[category];
    const items = [];
    let total = null, onTimeTotal = null, lateFine = 0, verdict = "";

    if (province === "punjab" && kind === "new") {
      items.push(["Learner licence (online, 180 days)", PUNJAB.learner]);
      items.push(["Test fee", cat.test]);
      items.push(["Licence fee (" + years + (years === 1 ? " year" : " years") + ")",
                  cat.yearly * years]);
      items.push(["Courier (one-off)", PUNJAB.courier]);
      total = items.reduce((a, x) => a + x[1], 0);
      onTimeTotal = total;
      verdict = "OFFICIAL PUNJAB JOURNEY — PAY BY PSID ON DLIMS/DASTAK";
    } else if (province === "punjab") {
      lateFine = punjabLateFine(cat.yearly, monthsLate);
      items.push(["Renewal fee (" + years + (years === 1 ? " year" : " years") + ", no test)",
                  cat.yearly * years]);
      if (lateFine > 0) items.push(["Late fine (" + monthsLate + " months late)", lateFine]);
      items.push(["Courier (one-off)", PUNJAB.courier]);
      total = items.reduce((a, x) => a + x[1], 0);
      onTimeTotal = cat.yearly * years + PUNJAB.courier;
      verdict = monthsLate > 0
        ? "EXPIRED = NO EFFECTIVE LICENCE — RENEW BEFORE YOU DRIVE"
        : "RENEW ON TIME — NO TEST, NO LATE FINE";
    } else if (kind === "new") {
      items.push(["Learner licence", KP.learner]);
      items.push(["Medical", KP.medical]);
      items.push(["Test + e-test", KP.test]);
      items.push(["Card (valid 5 years)", KP.card]);
      total = items.reduce((a, x) => a + x[1], 0); // Rs 3,650
      onTimeTotal = total;
      verdict = "OFFICIAL KP JOURNEY — CONFIRM IN DASTAK (PAGES DISAGREE)";
    } else if (monthsLate <= 1) {
      items.push(["KP renewal (within 1 month of expiry)", KP.renewWithinMonth]);
      total = KP.renewWithinMonth; onTimeTotal = KP.renewWithinMonth;
      verdict = "WITHIN 1 MONTH — THE CHEAPER KP RENEWAL BAND";
    } else if (monthsLate > 36) {
      items.push(["KP renewal (after 3 years)", KP.renewAfter3Years]);
      total = KP.renewAfter3Years; onTimeTotal = KP.renewWithinMonth;
      verdict = "AFTER 3 YEARS — DOUBLE THE WITHIN-MONTH KP FEE";
    } else {
      // Intermediate KP band is not published — say so, never guess.
      total = null; onTimeTotal = KP.renewWithinMonth;
      verdict = "KP INTERMEDIATE BAND NOT PUBLISHED — CONFIRM IN DASTAK / AT BRANCH (HELPLINE 1915)";
    }

    const extra = (total !== null && onTimeTotal !== null)
      ? total - onTimeTotal : null;
    // Fine risk is only stated where sourced: Punjab schedule.
    const fineRisk = province === "punjab" ? cat.fine : null;
    return { province, category, kind, years, monthsLate, items,
             total, onTimeTotal, extra, lateFine, fineRisk, verdict };
  }

  // Punjab vs KP totals for the Compare tab — all computed, so the
  // numbers can never drift from the checker.
  function compareTotals() {
    const p = (category, kind, years, monthsLate) =>
      licenceCheck({ province: "punjab", category, kind, years, monthsLate }).total;
    const k = (kind, monthsLate) =>
      licenceCheck({ province: "kp", category: "car", kind, years: 5, monthsLate }).total;
    return {
      punjabCarNew1: p("car", "new", 1, 0),       // Rs 2,480
      punjabCarNew5: p("car", "new", 5, 0),       // Rs 7,880
      punjabBikeNew1: p("bike", "new", 1, 0),     // Rs 1,480
      punjabBikeNew5: p("bike", "new", 5, 0),     // Rs 3,280
      punjabCarRenewOnTime1: p("car", "renewal", 1, 0),   // Rs 1,830
      punjabCarRenew14Late: p("car", "renewal", 1, 14),   // Rs 5,205
      punjabBikeRenew2Late: p("bike", "renewal", 1, 2),   // Rs 1,155
      kpFresh: k("new", 0),                       // Rs 3,650
      kpRenewWithinMonth: k("renewal", 0),        // Rs 2,500
      kpRenewAfter3Years: k("renewal", 40)        // Rs 5,000
    };
  }

  function scoreQuiz(quiz, answers) {
    let score = 0; const detail = quiz.map((item, i) => {
      const ok = answers[i] === item.a; if (ok) score++;
      return { ok, why: item.why };
    });
    return { score, total: quiz.length, detail };
  }
  function progress(done, totalItems) {
    return { done, total: totalItems, pct: totalItems ? Math.round(done / totalItems * 100) : 0 };
  }
  return { rs, punjabLateFine, licenceCheck, compareTotals,
           scoreQuiz, progress };
})();
if (typeof module !== "undefined") module.exports = LicencePakLogic;
