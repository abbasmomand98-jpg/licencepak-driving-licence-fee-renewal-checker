// LicencePak demo wiring. "Today" is pinned to 2026-12-21 so the
// sample story (Haris, Lahore, expired 14 months ago) stays stable.
(function () {
  var D = LicencePakData, L = LicencePakLogic;
  var TODAY = D.today; // "2026-12-21"
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function row(name, sub, val) {
    return '<div class="row"><div><span class="name">' + esc(name) + '</span>' +
      '<div class="sub">' + esc(sub) + '</div></div><div class="val">' + esc(val) + '</div></div>';
  }

  // Tabs
  var tabs = ["checker", "planner", "compare", "spotter"];
  tabs.forEach(function (t) {
    el("tab-" + t).addEventListener("click", function () {
      tabs.forEach(function (u) {
        el("section-" + u).style.display = u === t ? "" : "none";
        el("tab-" + u).className = "tab-btn" + (u === t ? " active" : "");
      });
    });
  });

  // Checker — itemised official fee + late fine + fine-risk warning.
  function renderLicence() {
    var r = L.licenceCheck({
      province: el("lic-province").value,
      category: el("lic-category").value,
      kind: el("lic-kind").value,
      years: el("lic-years").value,
      monthsLate: el("lic-months-late").value
    });
    var big = r.total === null ? "Confirm in Dastak" : L.rs(r.total) + " total";
    var body = (r.province === "punjab" ? "Punjab (DLIMS/Dastak)" : "Khyber Pakhtunkhwa (Dastak KP)") +
      " · " + r.category + " · " + (r.kind === "new" ? "new licence" : "renewal") +
      (r.province === "punjab" ? " · " + r.years + (r.years === 1 ? " year" : " years") : "") +
      (r.kind === "renewal" && r.monthsLate > 0 ? " · " + r.monthsLate + " months late" : "") +
      ". Verdict: " + r.verdict + ". General information, not legal advice.";
    var html = '<div class="hero"><p class="eyebrow">OFFICIAL FEE · ' +
      esc(TODAY) + '</p><div class="big">' + esc(big) + '</div><p>' +
      esc(body) + '</p></div>';
    html += r.items.map(function (x) {
      return row(x[0], "official fee, pay by PSID/voucher", L.rs(x[1]));
    }).join("");
    if (r.total !== null) {
      html += row("Total to pay", "itemised above — nothing to an agent", L.rs(r.total));
    }
    if (r.onTimeTotal !== null && r.extra !== null && r.extra > 0) {
      html += row("On time it would have been", "waiting cost " + L.rs(r.extra) + " extra",
                  L.rs(r.onTimeTotal));
    }
    if (r.fineRisk !== null && r.kind === "renewal" && r.monthsLate > 0) {
      html += row("Driving expired risks (Punjab)",
                  "no valid licence fine + 4 penalty points, vehicle can be impounded",
                  L.rs(r.fineRisk) + " fine");
    }
    if (r.province === "kp") {
      html += row("KP pages disagree", D.kp.conflictNote, "CONFIRM");
    }
    el("lic-result").innerHTML = html;
    el("lic-summary").textContent = "Haris Mehmood, 27, Lahore (sample): car licence expired 14 months ago. Renew 1 year now Rs 5,205 (Rs 1,350 + Rs 3,375 late fine + Rs 480 courier); on time Rs 1,830; waiting cost Rs 3,375 extra. Driving expired risks a Rs 5,000 fine + 4 points.";
  }
  el("lic-btn").addEventListener("click", renderLicence);
  ["lic-province", "lic-category", "lic-kind", "lic-years", "lic-months-late"]
    .forEach(function (id) { el(id).addEventListener("change", renderLicence); });

  // Planner — journey steps plus the 7-check list.
  function renderPlanner() {
    el("steps-list").innerHTML = D.steps.map(function (s) {
      return row(s.when + " — " + s.what, s.sub, s.tag);
    }).join("");
    el("checklist-list").innerHTML = D.checklist.map(function (c, i) {
      return '<div class="check-item"><label><input type="checkbox" id="check-item-' + i +
        '"> ' + esc(c) + "</label></div>";
    }).join("");
    D.checklist.forEach(function (c, i) {
      el("check-item-" + i).addEventListener("change", renderProgress);
    });
    renderProgress();
  }
  function renderProgress() {
    var done = 0;
    D.checklist.forEach(function (c, i) { if (el("check-item-" + i).checked) done++; });
    var p = L.progress(done, D.checklist.length);
    el("checklist-progress").textContent = p.done + " of " + p.total +
      " before-you-drive checks done (" + p.pct + "%)";
  }

  // Compare — Punjab vs KP, computed from the same logic.
  function renderCompare() {
    var c = L.compareTotals();
    el("compare-list").innerHTML = [
      ["Punjab — new car licence, 1 year", "learner Rs 500 + test Rs 150 + Rs 1,350 + courier Rs 480", L.rs(c.punjabCarNew1)],
      ["Punjab — new car licence, 5 years", "learner Rs 500 + test Rs 150 + Rs 6,750 + courier Rs 480", L.rs(c.punjabCarNew5)],
      ["Punjab — new bike licence, 1 year", "learner Rs 500 + test Rs 50 + Rs 450 + courier Rs 480", L.rs(c.punjabBikeNew1)],
      ["Punjab — new bike licence, 5 years", "learner Rs 500 + test Rs 50 + Rs 2,250 + courier Rs 480", L.rs(c.punjabBikeNew5)],
      ["Punjab — car renewal on time, 1 year", "Rs 1,350 + courier Rs 480, no test", L.rs(c.punjabCarRenewOnTime1)],
      ["Punjab — car renewal 14 months late (Haris, sample)", "Rs 1,350 + Rs 3,375 late fine + Rs 480 courier", L.rs(c.punjabCarRenew14Late)],
      ["Punjab — bike renewal 2 months late, 1 year", "Rs 450 + Rs 225 late fine + Rs 480 courier", L.rs(c.punjabBikeRenew2Late)],
      ["KP — fresh licence, 5-year card", "learner Rs 1,000 + medical Rs 150 + test/e-test Rs 500 + card Rs 2,000", L.rs(c.kpFresh)],
      ["KP — renewal within 1 month of expiry", "procedure-page figure; older page lists less — confirm", L.rs(c.kpRenewWithinMonth)],
      ["KP — renewal after 3 years", "double the within-month fee", L.rs(c.kpRenewAfter3Years)]
    ].map(function (x) { return row(x[0], x[1], x[2]); }).join("");
  }

  // Spotter — quiz, traps, facts.
  function renderSpotter() {
    el("quiz-list").innerHTML = D.quiz.map(function (q, i) {
      return '<div class="quiz-item"><p>' + (i + 1) + ". " + esc(q.q) + "</p>" +
        '<label><input type="radio" name="quiz-' + i + '" id="quiz-' + i + '-true"> True</label> ' +
        '<label><input type="radio" name="quiz-' + i + '" id="quiz-' + i + '-false"> False</label></div>';
    }).join("");
    el("flags-list").innerHTML = D.traps.map(function (t, i) {
      return row((i + 1) + ". " + t.title, t.fix, "TRAP");
    }).join("");
    el("facts-strip").innerHTML = D.facts.map(function (f) {
      return row(f, "checked 21 Dec 2026", "FACT");
    }).join("");
  }
  function renderQuiz() {
    var answers = D.quiz.map(function (q, i) {
      if (el("quiz-" + i + "-true").checked) return true;
      if (el("quiz-" + i + "-false").checked) return false;
      return null;
    });
    var r = L.scoreQuiz(D.quiz, answers);
    var html = '<div class="hero"><p class="eyebrow">SPOTTER QUIZ</p>' +
      '<div class="big">' + r.score + " of " + r.total + "</div><p>" +
      (r.score === r.total ? "Rs 1,980 official — no agent, tout or fake site can fool you."
        : "Check the traps below, then try again before you pay.") + "</p></div>";
    html += r.detail.map(function (d, i) {
      return row("Q" + (i + 1) + (d.ok ? " — correct" : " — not yet"), d.why, d.ok ? "OK" : "TRAP");
    }).join("");
    el("quiz-result").innerHTML = html;
  }
  el("quiz-btn").addEventListener("click", renderQuiz);

  // Reset restores the canonical sample state.
  el("reset-demo").addEventListener("click", function () {
    el("lic-province").value = "punjab"; el("lic-category").value = "car";
    el("lic-kind").value = "renewal"; el("lic-years").value = "1";
    el("lic-months-late").value = "14";
    renderLicence(); renderPlanner(); renderCompare(); renderSpotter();
    el("quiz-result").innerHTML = "";
  });

  renderLicence(); renderPlanner(); renderCompare(); renderSpotter();
})();
