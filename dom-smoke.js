// LicencePak DOM smoke test — fake DOM, node dom-smoke.js
const fs = require("fs");
let n = 0;
function ok(cond, msg) { n++; if (!cond) { console.error("FAIL:", msg); process.exit(1); } }
function has(id, s, msg) { ok(els[id].innerHTML.includes(s) || els[id].textContent.includes(s), msg + " (missing: " + s + ")"); }

class El {
  constructor(tag) {
    this.tagName = tag; this.children = []; this.style = {}; this.className = "";
    this._innerHTML = ""; this.textContent = ""; this.value = ""; this.checked = false;
    this.selected = false; this.listeners = {};
  }
  set innerHTML(v) {
    this._innerHTML = v;
    const re = /id="([^"]+)"/g; let m;
    while ((m = re.exec(v))) { if (!els[m[1]]) els[m[1]] = new El("div"); }
  }
  get innerHTML() { return this._innerHTML; }
  appendChild(c) {
    this.children.push(c);
    if (c.selected) this.value = c.value;
    if (!this.value) this.value = c.value;
    return c;
  }
  addEventListener(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); }
  dispatch(ev) { (this.listeners[ev] || []).forEach(fn => fn()); }
}

const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const els = {};
let m; const idRe = /id="([^"]+)"/g;
while ((m = idRe.exec(html))) els[m[1]] = new El("div");
ok(Object.keys(els).length >= 20, "index.html exposes ids");
// Seed input values the way a browser would from value= attributes
const valRe = /id="([^"]+)"[^>]*value="([^"]*)"/g;
while ((m = valRe.exec(html))) els[m[1]].value = m[2];
// The selects default to their selected options
els["lic-province"].value = "punjab";
els["lic-category"].value = "car";
els["lic-kind"].value = "renewal";
els["lic-years"].value = "1";

global.document = {
  getElementById: id => { if (!els[id]) els[id] = new El("div"); return els[id]; },
  createElement: tag => new El(tag)
};

global.LicencePakData = require("./data.js");
global.LicencePakLogic = require("./logic.js");
require("./app.js");

// Initial checker render: Haris (sample) Rs 5,205, on time Rs 1,830
has("lic-result", "Rs 5,205 total", "canonical Haris total");
has("lic-result", "Rs 3,375", "late fine row");
has("lic-result", "Rs 1,830", "on-time total");
has("lic-result", "Rs 5,000 fine", "fine-risk warning");
has("lic-result", "NO EFFECTIVE LICENCE", "expired verdict");
has("lic-summary", "Haris Mehmood, 27, Lahore", "summary persona");
has("lic-summary", "waiting cost Rs 3,375 extra", "waiting cost in summary");
// New Punjab car 1 year = Rs 2,480; 5 years = Rs 7,880
els["lic-kind"].value = "new"; els["lic-months-late"].value = "0";
els["lic-btn"].dispatch("click");
has("lic-result", "Rs 2,480 total", "new car 1yr");
els["lic-years"].value = "5"; els["lic-years"].dispatch("change");
has("lic-result", "Rs 7,880 total", "new car 5yr");
// Bike renewal 2 months late = Rs 1,155
els["lic-category"].value = "bike"; els["lic-kind"].value = "renewal";
els["lic-years"].value = "1"; els["lic-months-late"].value = "2";
els["lic-btn"].dispatch("click");
has("lic-result", "Rs 1,155 total", "bike renewal 2mo late");
has("lic-result", "Rs 2,000 fine", "bike fine risk");
// KP fresh = Rs 3,650; renewal bands + unpublished intermediate
els["lic-province"].value = "kp"; els["lic-kind"].value = "new";
els["lic-btn"].dispatch("click");
has("lic-result", "Rs 3,650 total", "KP fresh");
has("lic-result", "KP pages disagree", "KP conflict shown");
els["lic-kind"].value = "renewal"; els["lic-months-late"].value = "0";
els["lic-btn"].dispatch("click");
has("lic-result", "Rs 2,500 total", "KP renewal within month");
els["lic-months-late"].value = "40"; els["lic-btn"].dispatch("click");
has("lic-result", "Rs 5,000 total", "KP renewal after 3 years");
els["lic-months-late"].value = "12"; els["lic-btn"].dispatch("click");
has("lic-result", "Confirm in Dastak", "KP intermediate unpublished, not guessed");
has("lic-result", "1915", "KP helpline shown");

// Planner steps + checklist
has("steps-list", "Rs 500", "learner fee in steps");
has("steps-list", "45 days", "KP wait in steps");
has("steps-list", "report 42", "Punjab wait labelled reported");
has("checklist-progress", "0 of 7", "checklist start");
els["check-item-0"].checked = true; els["check-item-0"].dispatch("change");
has("checklist-progress", "1 of 7", "checklist progress");

// Compare totals
has("compare-list", "Rs 2,480", "compare new car 1yr");
has("compare-list", "Rs 7,880", "compare new car 5yr");
has("compare-list", "Rs 1,480", "compare new bike 1yr");
has("compare-list", "Rs 3,280", "compare new bike 5yr");
has("compare-list", "Rs 5,205", "compare Haris");
has("compare-list", "Rs 3,650", "compare KP fresh");
has("compare-list", "Rs 5,000", "compare KP after 3 years");

// Spotter: traps, facts, quiz all-correct
has("flags-list", "Fake DLIMS site", "trap 1");
has("flags-list", "wrong province portal", "trap 8");
has("facts-strip", "no effective licence", "s.3 fact");
has("facts-strip", "1915", "helpline fact");
const D = global.LicencePakData;
D.quiz.forEach((q, i) => { els["quiz-" + i + (q.a ? "-true" : "-false")].checked = true; });
els["quiz-btn"].dispatch("click");
has("quiz-result", "8 of 8", "quiz perfect score");
has("quiz-result", "Rs 1,980 official", "quiz reward line");

// Tabs switch sections
els["tab-compare"].dispatch("click");
ok(els["section-compare"].style.display === "", "compare visible");
ok(els["section-checker"].style.display === "none", "checker hidden");
ok(els["tab-compare"].className.includes("active"), "compare tab active");
els["tab-planner"].dispatch("click");
ok(els["section-planner"].style.display === "", "planner visible");
els["tab-checker"].dispatch("click");
ok(els["section-checker"].style.display === "", "checker visible again");

// Reset restores defaults
els["reset-demo"].dispatch("click");
has("lic-result", "Rs 5,205 total", "reset checker");
ok(els["quiz-result"].innerHTML === "", "reset quiz cleared");

// HTML honesty + structure
["SAMPLE DATA", "not legal advice", "unofficial",
 "abbasmomand98@gmail.com", "Rs 1,980 official. Expired: Rs 5,000 fine.",
 "HARIS MEHMOOD", "Rs 5,205", "1915", "NO GRACE PERIOD TO DRIVE"].forEach(s => ok(html.includes(s), "html contains " + s));
["data.js", "logic.js", "app.js", "style.css"].forEach(f => ok(html.includes(f), "html loads " + f));

console.log(n + " DOM assertions passed");
