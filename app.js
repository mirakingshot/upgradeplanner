// Shared by every page: the saved plan, small pieces and the side menu
const KEY = "ks-master-planner-v1";
const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString("en-US");
const byId = Object.fromEntries(MASTERS.map(m => [m.id, m]));

/* ---- saved state ---- */
const int = (v, max) => Math.min(max, Math.max(0, Math.floor(Number(v)) || 0));
function load() {
  let raw = {};
  try { raw = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const st = { sel: byId[raw.sel] ? raw.sel : MASTERS[0].id, stock: blankStock(), masters: {}, order: [] };
  for (const k in st.stock) st.stock[k] = int(raw.stock?.[k], 1e9);
  for (const m of MASTERS) {
    const r = raw.masters?.[m.id] || {}, p = blankMaster();
    p.lv = int(r.lv, 100); p.adv = r.adv !== false; p.em = int(r.em, 1e6); p.goal = int(r.goal, 100); p.goalAdv = r.goalAdv !== false;
    p.prog = int(r.prog, maxProg(m, p.lv));
    m.skills.forEach((s, i) => { p.sk[i] = int(r.sk?.[i], s.man.length); p.skGoal[i] = int(r.skGoal?.[i], s.man.length); p.xp[i] = int(r.xp?.[i], maxXp(m, p, i)); });
    st.masters[m.id] = p;
  }
  st.order = [...new Set([...(Array.isArray(raw.order) ? raw.order : []), ...MASTERS.map(m => m.id)])].filter(id => byId[id]);
  return st;
}
const maxProg = (m, lv) => lv >= 100 ? 0 : m.aff[lv + 1] - m.aff[lv] - 1;
const maxXp = (m, p, i) => { const now = skillNow(m, p, i); return now ? xpBetween(m, i, now, m.skills[i].man.length) : 0; };
let state = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

/* ---- small pieces ---- */
const noBust = new Set(); // masters without a picture yet show their initial
const bust = (m, cls = "") => `<span class="bust ${cls}" data-id="${m.id}"><b aria-hidden="true">${m.name[0]}</b>${noBust.has(m.id) ? "" : `<img src="images/${m.id}.webp" alt="" onerror="noBust.add('${m.id}');this.remove()">`}</span>`;
// Masters that are not out yet get a badge, which goes away by itself on release day (00:00 UTC, same date as the home calendar)
const SOON = { olander: ["Gen 6", Date.UTC(2027, 1, 1)], catherine: ["Gen 6", Date.UTC(2027, 1, 1)] };
const soon = (m, long) => {
  const [gen, at] = SOON[m.id] || [];
  if (!at || Date.now() >= at) return "";
  const day = new Date(at).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return `<span class="soon" title="Releases with ${gen} on ${day}">${gen}${long ? `, ${day}` : ""}</span>`;
};
const icon = f => f ? `<img class="ico" src="images/${f}" alt="">` : `<span class="ico" aria-hidden="true"></span>`;
function time(sec) {
  const min = Math.ceil(sec / 60), d = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60), r = min % 60;
  return d ? `${fmt(d)}d ${h}h` : h ? `${h}h ${r}m` : `${r}m`;
}
const relName = (lv, adv = true) => lv < 1 ? "Not settled yet" : `Lv ${lv}, ${STAGES[stageOf(lv, adv)]}`;
const planned = (p, g) => g.lv > p.lv ? `Lv ${p.lv} to ${g.lv}` : g.lv ? `Advance to ${STAGES[g.stage]}` : "Skill upgrades";
const planSteps = () => {
  const all = state.order.flatMap(id => stepsFor(byId[id], state.masters[id]));
  return budget(all, state.stock, Object.fromEntries(MASTERS.map(m => [m.id, state.masters[m.id].em])));
};

// Days, hours and minutes, leaving out any that are zero
const dhm = sec => { const min = Math.ceil(sec / 60); return [[Math.floor(min / 1440), "d"], [Math.floor(min % 1440 / 60), "h"], [min % 60, "m"]].filter(([n]) => n).map(([n, u]) => fmt(n) + u).join(" "); };
// What steps cost, always in this order: [name, picture, amount]. Affinity has no picture of its own, so it borrows the Elite Spice
const costItems = c => [["Emblems", "generalmasteremblem.png", c.emblems && fmt(c.emblems)], ["Affinity", "elitespice.png", c.affinity && fmt(c.affinity)],
  ["Manuscripts", "mastermanuscript.png", c.manuscripts && fmt(c.manuscripts)], ["Learning", "learningspeed.png", c.xp && time(c.xp)]].filter(x => x[2]);
// What the plan is still short of after everything you have
const missing = steps => { const miss = k => sum(steps.map(s => s.short[k])); return { Emblems: miss("emblems"), Affinity: miss("affinity"), Manuscripts: miss("manuscripts"), Learning: Math.max(0, costOf(steps).xp - state.stock.speedups * 60) }; };
// The plan can change on another page or tab. Pages set redraw to show it, so an old copy is never saved over it
let redraw = null;
const resync = () => { if (!redraw) return; const sel = state.sel; state = load(); state.sel = sel; redraw(); };
addEventListener("pageshow", e => { if (e.persisted) resync(); });
addEventListener("storage", e => { if (!e.key || e.key === KEY) resync(); });

/* ---- side menu ---- */
const ICONS = {
  home: "M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z",
  masters: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7M3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 010 6M17.5 14.5c2.2.8 3.5 2.8 3.5 5.5",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  building: "M4 21V6h3v3h3V6h4v3h3V6h3v15zM10 21v-4a2 2 0 014 0v4",
  calc: "M6 3h12a1 1 0 011 1v16a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01",
  ask: "M12 3a9 9 0 100 18 9 9 0 000-18M9.5 9.5a2.5 2.5 0 114 2c-.9.7-1.5 1.2-1.5 2.2M12 16.8h.01",
  out: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5",
  menu: "M4 7h16M4 12h16M4 17h16"
};
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;
const here = document.body.dataset.page;
const PAGES = [ // [page, name, icon, heading above it, links under it]; no page = just a label
  ["index.html", "Home", "home"],
  ["masters.html", "Summary", "list", "Masters"],
  ["masters-edit.html", "Planner", "masters"],
  ["", "Planner", "calc", "TTG Buildings", [["ttg-goal.html", "Plan Ahead"], ["ttg-today.html", "Use Today"]]],
  ["ttg.html", "Explanation", "ask"],
  ["ttg-costs.html", "RSS Cost Breakdown", "building"]
];
const link = (h, t) => `<a href="${h}" ${here === h ? 'aria-current="page"' : ""}>${t}</a>`;
const LINKS = [["https://mirakingshot.github.io/", "My other projects", "out"]];
$("side").innerHTML = `
  <a class="brand" href="index.html"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3L27 11L16 29L5 11z" fill="#b8741a"/><path d="M5 11L27 11L16 29z" fill="#ffdf9a"/><path d="M16 3L21 11L11 11z" fill="#e9ac40"/></svg><span>Mira’s KS<small>Upgrade Planner</small></span></a>
  <button type="button" class="menu-btn" id="menu" aria-expanded="false" aria-controls="links" aria-label="Menu">${svg("menu")}</button>
  <nav id="links" class="links" aria-label="Pages">${PAGES.map(([h, t, i, group, subs]) => `${group ? `<p>${group}</p>` : ""}${h ? link(h, svg(i) + t) : `<span class="label">${svg(i)}${t}</span>`}${subs ? `<span class="subs">${subs.map(s => link(...s)).join("")}</span>` : ""}`).join("")}<span class="gap"></span>${LINKS.map(([h, t, i]) => `<a class="ext" href="${h}" target="_blank" rel="noopener">${svg(i)}${t}</a>`).join("")}</nav>`;
const setMenu = open => { $("side").classList.toggle("open", open); $("menu").setAttribute("aria-expanded", String(open)); };
$("menu").addEventListener("click", () => setMenu(!$("side").classList.contains("open")));
document.addEventListener("click", e => { if (!e.target.closest("#menu")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("side").classList.contains("open")) { setMenu(false); $("menu").focus(); } });
$("today").textContent = `#1584 · ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })} UTC`;
