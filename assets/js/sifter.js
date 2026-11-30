/* Sifter — small client-side helpers. Dates are always America/Los_Angeles, weeks start Monday. */
(function () {
  "use strict";
  var TZ = "America/Los_Angeles";

  // ---- Mobile menu -------------------------------------------------------
  var btn = document.querySelector(".menu-btn");
  if (btn) {
    btn.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Close" : "Menu";
    });
  }

  // ---- Date helpers (ISO strings "YYYY-MM-DD", math done in UTC) ---------
  function todayISO() {
    // en-CA formats as YYYY-MM-DD
    return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  }
  function parse(iso) { var p = iso.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function fmt(d) { return d.toISOString().slice(0, 10); }
  function addDays(iso, n) { var d = parse(iso); d.setUTCDate(d.getUTCDate() + n); return fmt(d); }
  function mondayOf(iso) { var dow = (parse(iso).getUTCDay() + 6) % 7; return addDays(iso, -dow); }
  function label(iso, opts) { return parse(iso).toLocaleDateString("en-US", Object.assign({ timeZone: "UTC" }, opts)); }

  // ---- Meal pages --------------------------------------------------------
  var cfg = window.SIFTER_MEAL;
  if (!cfg) return;

  var data = cfg.data || {};
  var weeks = data.weeks || {};
  var days = data.days || {};

  // A plan value is either "Meal name" or { meal, recipe, note }.
  function norm(v) {
    if (!v) return null;
    if (typeof v === "string") return v.trim() ? { meal: v } : null;
    return v.meal ? v : null;
  }
  function planFor(iso) {
    var day = norm((days[iso] || {})[cfg.meal]);
    if (day) return { plan: day, source: "day" };
    var wk = norm((weeks[mondayOf(iso)] || {})[cfg.meal]);
    if (wk) return { plan: wk, source: "week" };
    return null;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function mealNode(plan) {
    if (plan.recipe && cfg.recipes[plan.recipe]) {
      var a = el("a", "meal-link", plan.meal);
      a.href = cfg.recipeBase + plan.recipe + "/";
      return a;
    }
    return el("strong", "meal-name", plan.meal);
  }

  var today = todayISO();
  var box = document.getElementById("today");
  var r = planFor(today);
  box.innerHTML = "";
  if (r) {
    var p = el("p", "today-main");
    var parts = cfg.phrase.split("___");
    p.appendChild(document.createTextNode(parts[0]));
    p.appendChild(mealNode(r.plan));
    p.appendChild(document.createTextNode(parts[1] || ""));
    box.appendChild(p);
    if (r.plan.note) box.appendChild(el("p", "today-note", r.plan.note));
    box.appendChild(el("p", "source", r.source === "day"
      ? "From a day override for " + label(today, { weekday: "long" }) + "."
      : "From this week's plan."));
  } else {
    box.classList.add("is-empty");
    box.appendChild(el("p", "today-main", "You haven't decided yet — tell Claude."));
  }

  var mon = mondayOf(today);
  document.getElementById("week-title").textContent = "This week · " + label(mon, { month: "short", day: "numeric" }) + "–" + label(addDays(mon, 6), { month: "short", day: "numeric" });
  var list = document.getElementById("week");
  for (var i = 0; i < 7; i++) {
    var iso = addDays(mon, i);
    var li = el("li", "day" + (iso < today ? " is-past" : "") + (iso === today ? " is-today" : ""));
    var when = el("span", "day-name", label(iso, { weekday: "short" }));
    when.appendChild(el("span", "day-date", label(iso, { month: "short", day: "numeric" })));
    li.appendChild(when);
    var what = el("span", "day-meal");
    var dp = planFor(iso);
    if (dp) {
      what.appendChild(mealNode(dp.plan));
      if (dp.source === "day") what.appendChild(el("span", "tag", "override"));
    } else {
      what.appendChild(el("span", "muted", "Not decided"));
    }
    if (iso === today) what.appendChild(el("span", "tag tag--today", "today"));
    li.appendChild(what);
    list.appendChild(li);
  }
})();
