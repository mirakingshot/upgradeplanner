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
const bust = (m, cls = "") => `<span class="bust ${cls}" data-id="${m.id}"><b aria-hidden="true">${m.name[0]}</b>${noBust.has(m.id) ? "" : `<img src="images/${m.id}.png" alt="" onerror="noBust.add('${m.id}');this.remove()">`}</span>`;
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

/* ---- side menu ---- */
const ICONS = {
  home: "M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z",
  masters: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7M3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 010 6M17.5 14.5c2.2.8 3.5 2.8 3.5 5.5",
  guide: "M7 4h11v13a3 3 0 01-3 3H6a2 2 0 01-2-2v-1h8v1a2 2 0 002 2M7 4a2 2 0 00-2 2v11M10 9h5M10 13h5",
  sim: "M4 4v16h16M8 15l3-4 3 2 5-7M15 6h4v4",
  out: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5",
  menu: "M4 7h16M4 12h16M4 17h16"
};
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;
const PAGES = [["index.html", "Home", "home"], ["masters.html", "Masters", "masters"]];
const LINKS = [["https://mirakingshot.github.io/ks-value-guide/", "Mira’s Value Guide", "guide"], ["https://mirakingshot.github.io/eventsim/", "Mira’s Value Sim", "sim"], ["https://mirakingshot.github.io/", "My other projects", "out"]];
$("side").innerHTML = `
  <a class="brand" href="index.html"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3l11 8-11 18L5 11z" fill="#e2a93c"/><path d="M5 11h22L16 29z" fill="#5d47a6"/><path d="M16 3l5 8H11z" fill="#fbdf9f"/></svg><span>Mira’s KS<small>Upgrade Planner</small></span></a>
  <button type="button" class="menu-btn" id="menu" aria-expanded="false" aria-controls="links" aria-label="Menu">${svg("menu")}</button>
  <nav id="links" class="links" aria-label="Pages">${PAGES.map(([h, t, i]) => `<a href="${h}" ${document.body.dataset.page === h ? 'aria-current="page"' : ""}>${svg(i)}${t}</a>`).join("")}<span class="gap"></span>${LINKS.map(([h, t, i]) => `<a class="ext" href="${h}" target="_blank" rel="noopener">${svg(i)}${t}</a>`).join("")}</nav>`;
const setMenu = open => { $("side").classList.toggle("open", open); $("menu").setAttribute("aria-expanded", String(open)); };
$("menu").addEventListener("click", () => setMenu(!$("side").classList.contains("open")));
document.addEventListener("click", e => { if (!e.target.closest("#menu")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("side").classList.contains("open")) { setMenu(false); $("menu").focus(); } });
$("today").textContent = `#1584 · ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })} UTC`;
