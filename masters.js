// The Masters page. Saved plan and shared pieces are in app.js, the upgrade rules in planner.js
const STOCK = [
  ["manuscripts", "Master's Manuscripts", "mastermanuscript.png"],
  ["emblems", "General Master Emblems", "generalmasteremblem.png"],
  ["spices", "Elite Spices", "elitespice.png", "+1,000 affinity"],
  ["goblets", "Silver Goblets", "goblet.png", "+100 affinity"],
  ["horns", "Copper Horns", "copperhorn.png", "+10 affinity"],
  ["speedups", "Learning speedups", "learningspeed.png", "in minutes"]
];

const stepper = (key, label, value, text, min, max) => `
  <div class="stepper" role="group" aria-label="${label}">
    <button type="button" data-act="${key}" data-d="-1" data-k="${key}-" aria-label="${label}: down" ${value <= min ? "disabled" : ""}>−</button>
    <output>${text}</output>
    <button type="button" data-act="${key}" data-d="1" data-k="${key}+" aria-label="${label}: up" ${value >= max ? "disabled" : ""}>+</button>
  </div>`;

/* ---- picker ---- */
function drawPicker() {
  $("picker").innerHTML = MASTERS.map(m => {
    const p = state.masters[m.id], g = goalOf(m, p);
    return `<button type="button" data-pick="${m.id}" data-k="pick-${m.id}" aria-pressed="${m.id === state.sel}">
      ${bust(m)}<strong>${m.name}</strong><small>${p.lv ? `Lv ${p.lv}${g.lv > p.lv ? ` to ${g.lv}` : ""}` : m.role}</small>${g.active ? `<i class="flag" title="In your plan"></i><span class="sr">In your plan</span>` : ""}</button>`;
  }).join("");
}

/* ---- relationship dial: the ring runs from level 0 at the lower left to 100 at the lower right ---- */
const RING = { c: 130, r: 111, start: 135, sweep: 270 };
const onRing = lv => { const a = (RING.start + lv / 100 * RING.sweep) * Math.PI / 180; return [RING.c + RING.r * Math.cos(a), RING.c + RING.r * Math.sin(a)].map(n => +n.toFixed(2)); };
const arc = (a, b, cls) => b > a ? `<path class="${cls}" d="M${onRing(a)}A${RING.r} ${RING.r} 0 ${(b - a) / 100 * RING.sweep > 180 ? 1 : 0} 1 ${onRing(b)}"/>` : "";
const knob = (key, label, lv, adv) => { const [x, y] = onRing(lv); return `<g class="knob ${key}" data-knob="${key}" data-k="knob-${key}" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${lv}" aria-valuetext="${relName(lv, adv)}" transform="translate(${x} ${y})"><circle class="hit" r="23"/><circle class="pearl" r="14.5"/><circle class="gem" r="5.5"/></g>`; };
const dial = (lv, goal, adv, goalAdv) => `<svg viewBox="0 0 260 236">
        <defs><linearGradient id="dial-now" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#3d2c74"/><stop offset="1" stop-color="#7d66c9"/></linearGradient><linearGradient id="dial-goal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffd977"/><stop offset="1" stop-color="#eda42f"/></linearGradient><radialGradient id="dial-pearl" cx=".36" cy=".3"><stop stop-color="#fff"/><stop offset=".6" stop-color="#fbf8ff"/><stop offset="1" stop-color="#e3daf3"/></radialGradient>
          <filter id="dial-sunk" x="-10%" y="-10%" width="120%" height="120%"><feOffset in="SourceAlpha" dx="3" dy="4"/><feGaussianBlur stdDeviation="3.5" result="soft"/><feComposite in="SourceAlpha" in2="soft" operator="out" result="cut"/><feFlood flood-color="#56408e" flood-opacity=".5"/><feComposite in2="cut" operator="in" result="shade"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/></feMerge></filter></defs>
        ${arc(0, 100, "rim")}${arc(0, 100, "groove")}${arc(lv, goal, "arc-goal")}${arc(0, lv, "arc-now")}${arc(0, 100, "ring-tap")}
        ${STAGES.slice(2).map((_, i) => { const at = (i + 1) * 10, [x, y] = onRing(at); return `<circle class="tick ${at <= lv ? "done" : at <= goal ? "plan" : ""}" cx="${x}" cy="${y}" r="2.4"/>`; }).join("")}
        ${goal ? knob("goal", "Goal level", goal, goalAdv) : ""}${knob("now", "Level now", lv, adv)}</svg>`;
// At every 10th level a master can be on either side of the emblem payment, so the tile asks which stage
const sides = (m, key, label, lv, adv, stuck) => isGate(lv) ? `<div class="rel-side" role="group" aria-label="${label}: stage at Lv ${lv}">${[false, true].map(a => `<button type="button" data-side="${key}" data-adv="${a ? 1 : ""}" data-k="side-${key}-${a}" aria-pressed="${a === adv}" aria-label="${STAGES[stageOf(lv, a)]}" title="${a ? "After" : "Before"} paying ${m.emb[lv / 10]} emblems" ${!a && stuck ? "disabled" : ""}>${STAGES[stageOf(lv, a)].replace("Acquaintance", "Acq<span>uaintance</span><i>.</i>")}</button>`).join("")}</div>` : "";
const relCard = (key, label, stage, lv, low, high, side) => `<div class="rel ${key} ${key === "goal" && lv ? "set" : ""}"><div><label for="${key === "now" ? "lv" : "goal"}">${label}</label><strong>${stage}</strong></div>
            <div class="rel-set"><button type="button" data-rel="${key}" data-d="-1" data-k="rel-${key}-" aria-label="${label}: down" ${low ? "disabled" : ""}>−</button><input id="${key === "now" ? "lv" : "goal"}" data-in="${key === "now" ? "lv" : "goal"}" data-k="${key === "now" ? "lv" : "goal"}" type="number" inputmode="numeric" min="0" max="100" value="${key === "goal" ? lv || "" : lv}" placeholder="–"><button type="button" data-rel="${key}" data-d="1" data-k="rel-${key}+" aria-label="${label}: up" ${high ? "disabled" : ""}>+</button></div>${side}</div>`;
function setRel(m, p, key, lv) {
  lv = Math.max(0, Math.min(100, Math.round(lv)));
  if (key === "now") { if (lv !== p.lv) { p.lv = lv; p.adv = true; p.prog = 0; } }
  else setGoal(m, p, lv > p.lv || (lv === p.lv && isGate(lv) && !p.adv) ? lv : 0, lv === p.goal ? p.goalAdv || lv === p.lv : true);
}

/* ---- skills: four tiles to pick from, then one skill with its settings on one side and its levels on the other ---- */
let skill = 0;
// A small arc with one piece per level: violet is reached, gold is planned
function skillArc(now, to, max) {
  const at = a => [100 + 78 * Math.cos(a * Math.PI / 180), 100 + 78 * Math.sin(a * Math.PI / 180)].map(n => n.toFixed(1));
  const piece = (a, b) => `M${at(a)}A78 78 0 ${b - a > 180 ? 1 : 0} 1 ${at(b)}`, step = 270 / max;
  return `<svg class="sk-arc" viewBox="0 0 200 200" aria-hidden="true"><path class="rim" d="${piece(135, 405)}"/>${Array.from({ length: max }, (_, k) => {
    const l = k + 1;
    return `<path class="${l <= now ? "now" : l === to ? "goal" : l < to ? "plan" : ""}" d="${piece(135 + k * step + (k ? 1.6 : 0), 135 + l * step - (l < max ? 1.6 : 0))}"/>`;
  }).join("")}<text x="100" y="${to > now ? 116 : 120}" font-size="${to > now ? 44 - (to > 9 ? 6 : 0) : 56}">${to > now ? `${now}-${to}` : now}</text></svg>`;
}
function drawSkills(m, p, g) {
  const tiles = m.skills.map((s, i) => {
    const now = g.now[i], to = g.sk[i];
    return `<li class="sk-tile"><button type="button" class="sk-pick" data-skill="${i}" data-k="skill${i}" aria-pressed="${i === skill}">${skillArc(now, to, s.man.length)}<span><strong>${s.name}</strong><em>${s.short}</em><small>${to > now ? `Lv ${now} to ${to}` : now ? `Lv ${now}` : "Not open"}</small></span></button></li>`;
  }).join("");

  const i = skill, s = m.skills[i], now = g.now[i], to = g.sk[i], max = s.man.length, up = to > now, open = openAt(m, i), floor = Math.max(now, g.stage >= open ? 1 : 0);
  const man = sum(s.man.slice(Math.max(now, 1), to)), xp = xpLeft(m, p, i, now, to), need = now && now < max ? s.xp[now] : 0;
  let ready = now;
  while (now && ready < max && xpBetween(m, i, now, ready + 1) <= p.xp[i]) ready++;
  const xpNote = !now ? "Opens first" : now >= max ? "Maxed" : ready > now ? `Enough for Lv ${ready}` : `of ${fmt(need)} for Lv ${now + 1}`;
  const nextNeed = to && to < max && stageFor(m, i, to + 1) > g.stage ? stageFor(m, i, to + 1) : 0;
  // Every level with what it gives and what it costs. Clicking a row makes it the goal
  const levels = s.man.map((n, k) => {
    const l = k + 1, state = l === to && up ? "goal" : l === now ? "now" : l < now ? "done" : l < to ? "plan" : "";
    return `<button type="button" class="${state}" data-lvl="${i}" data-l="${l}" data-k="lvl${i}-${l}" ${l <= now ? "disabled" : ""} aria-pressed="${state === "goal"}"
      aria-label="Lv ${l}${state === "now" ? ", now" : ""}: ${s.fx[k]}. ${l > 1 ? `${fmt(s.xp[k])} XP, ${fmt(n)} manuscripts` : "Free"}"><b>${l}</b><span>${s.gives[k]}<small>${l > 1 ? `<i>${fmt(s.xp[k])} XP</i> <i><img src="images/mastermanuscript.png" alt="">${fmt(n)}</i>` : "Free"}</small></span></button>`;
  }).join("");
  return `<div class="skillbox"><div class="skills"><ul class="sk-tiles">${tiles}</ul>
    <div class="sk-panel" role="group" aria-label="${s.name}">
      <div class="sk-side">
        <div class="sk-name"><strong>${s.name}</strong><small>${s.does}</small>${now || to ? "" : `<small class="opens"><i aria-hidden="true">!</i><span>Opens at Lv ${levelFor(open)}, ${STAGES[open]}</span></small>`}</div>
        <div class="sk-lv">
          <div><span>Now</span>${stepper(`now${i}`, `${s.name}, level now`, now, now, stageOf(p.lv, p.adv) >= open ? 1 : 0, max)}</div>
          <div class="${up ? "set" : ""}"><span>Goal</span>${stepper(`goal${i}`, `${s.name}, goal level`, to, to, floor, max)}</div></div>
        <div class="sk-xp">
          <label for="xp${i}" title="Learning XP earned since this level">XP</label><input id="xp${i}" data-in="xp" data-i="${i}" data-k="xp${i}" type="number" inputmode="numeric" min="0" value="${p.xp[i] || ""}" placeholder="${need ? 0 : ""}" aria-label="${s.name}, learning XP earned since this level" aria-describedby="xpn${i}" ${need ? "" : "disabled"}>
          <small id="xpn${i}" class="${ready > now ? "ok" : ""}">${xpNote}</small></div>
        <div class="sk-cost"><small>Cost to reach your goal</small>
          <p>${man ? `<span><img src="images/mastermanuscript.png" alt="Manuscripts"><b>${fmt(man)}</b></span>` : ""}${xp ? `<span><img src="images/learningspeed.png" alt="Learning time"><b>${time(xp)}</b></span>` : ""}${man || xp ? "" : up ? "Free when it opens" : "No goal set"}</p>
          ${nextNeed ? `<em>Lv ${to + 1} needs ${STAGES[nextNeed]}</em>` : ""}</div>
        <button type="button" class="btn sk-clear" data-clear="${i}" data-k="clear${i}" aria-label="Clear the goal for ${s.name}" ${to > floor ? "" : "disabled"}>Clear</button>
      </div>
      <div class="levels">${levels}</div>
    </div></div></div>`;
}

/* ---- selected master ---- */
function drawMaster() {
  const m = byId[state.sel], p = state.masters[m.id], g = goalOf(m, p);
  const goalLv = g.lv || p.lv, waits = isGate(p.lv) && !p.adv, short = comboShort(m, p);
  const reached = Math.max(g.now[3], 1, ...stepsFor(m, p).filter(s => s.skill === 3).map(s => s.to));
  const opens = m.skills.filter((_, k) => openAt(m, k) > stageOf(p.lv, p.adv) && openAt(m, k) <= g.stage).map(s => `<b>${s.name}</b>`);

  $("master").innerHTML = `
    <div class="whobox"><div class="who">
      <div class="dial">${bust(m, "big")}${dial(p.lv, g.lv, p.adv, g.adv)}<span class="dial-lv">${g.lv > p.lv ? `${p.lv} to ${g.lv}` : `Lv ${p.lv}`}</span></div>
      <div class="who-text">
        <h2>${m.name}</h2><p>${m.title}. Best for ${m.role === "Daily income" || m.role === "Daily chests" ? m.role.toLowerCase() : m.role}.</p>
        <div class="rels">
          ${relCard("now", "Level now", p.lv < 1 ? "Not settled yet" : STAGES[stageOf(p.lv, p.adv)], p.lv, p.lv <= 0, p.lv >= 100, sides(m, "now", "Level now", p.lv, p.adv))}
          ${relCard("goal", "Goal level", g.lv ? STAGES[g.stage] : "No goal set", g.lv, !g.lv, goalLv >= 100 && (g.lv || !waits), sides(m, "goal", "Goal level", g.lv, g.adv, g.lv === p.lv))}
        </div>
        <p class="stat">${m.stat} <b>+${statAt(m, p.lv, p.adv).toFixed(2)}%</b>${g.lv ? ` becomes <b>+${statAt(m, g.lv, g.adv).toFixed(2)}%</b>` : ""}.${opens.length ? ` Opens ${opens.length > 1 ? `${opens.slice(0, -1).join(", ")} and ${opens.at(-1)}` : opens[0]}.` : ""}</p>
        <div class="quick">
          <button type="button" class="btn" data-preset="next" ${g.stage >= 11 ? "disabled" : ""}>Next stage</button>
          <button type="button" class="btn" data-preset="open" ${g.stage >= 5 ? "disabled" : ""}>Open all skills</button>
          <button type="button" class="btn" data-preset="max">Max</button>
          <button type="button" class="btn quiet" data-preset="clear" ${g.active ? "" : "disabled"}>Clear goal</button>
        </div>
      </div>
    </div></div>

    <div class="pair">
      <div><label for="prog">Affinity so far</label>
        <div class="field"><input id="prog" data-in="prog" data-k="prog" type="number" inputmode="numeric" min="0" max="${maxProg(m, p.lv)}" value="${p.prog || ""}" placeholder="0" ${p.lv >= 100 ? "disabled" : ""}><span>${p.lv < 100 ? `of ${fmt(maxProg(m, p.lv) + 1)}` : "Maxed"}</span></div></div>
      <div><label for="em">${m.name}'s own emblems</label>
        <div class="field"><input id="em" data-in="em" data-k="em" type="number" inputmode="numeric" min="0" value="${p.em || ""}" placeholder="0"><span>Used first</span></div></div>
    </div>

    <h3>Skills</h3>
    ${drawSkills(m, p, g)}
    ${short ? `<div class="warn" role="alert"><p>${m.skills[3].name} Lv ${g.sk[3]} also needs ${short} more combined skill ${short === 1 ? "level" : "levels"} on ${m.name}. Until then the plan stops at Lv ${reached}.</p><button type="button" class="btn" data-preset="fix">Raise the cheapest skills</button></div>` : ""}
    ${g.active ? "" : `<p class="sumline">Turn the dial or raise a skill goal to start a plan.</p>`}`;
}

/* ---- stock and totals ---- */
function drawStock() {
  $("stock").innerHTML = STOCK.map(([k, name, img, note]) => `
    <label>${icon(img)}<span>${name}${note ? `<small>${note}</small>` : ""}</span>
    <input type="number" inputmode="numeric" min="0" data-stock="${k}" data-k="stock-${k}" value="${state.stock[k] || ""}" placeholder="0"></label>`).join("");
}
/* ---- floating plan pill: the cost at a glance, tap for who it is for and what is missing ---- */
// Days, hours and minutes, leaving out any that are zero
const dhm = sec => { const min = Math.ceil(sec / 60); return [[Math.floor(min / 1440), "d"], [Math.floor(min % 1440 / 60), "h"], [min % 60, "m"]].filter(([n]) => n).map(([n, u]) => fmt(n) + u).join(" "); };
function drawPill(steps) {
  $("pill").hidden = !steps.length;
  if (!steps.length) { openPill(false); return; }
  const c = costOf(steps), miss = k => sum(steps.map(s => s.short[k])), wait = Math.max(0, c.xp - state.stock.speedups * 60);
  // Always in this order. Affinity has no picture of its own, so it borrows the Elite Spice
  const items = c => [["Emblems", "generalmasteremblem.png", c.emblems && fmt(c.emblems)], ["Affinity", "elitespice.png", c.affinity && fmt(c.affinity)],
    ["Manuscripts", "mastermanuscript.png", c.manuscripts && fmt(c.manuscripts)], ["Learning", "learningspeed.png", c.xp && time(c.xp)]].filter(x => x[2]);
  // Closed, it shows emblems and manuscripts. A plan that needs neither shows what it does need
  const all = items(c), top = all.filter(([n]) => n === "Emblems" || n === "Manuscripts"), shown = top.length ? top : all;
  const main = shown.map(([, img, v]) => `<b><img src="images/${img}" alt="">${v}</b>`).join("") || "<b>Ready to upgrade</b>";
  if ($("pill-main").dataset.v !== main) {
    const first = !$("pill-main").dataset.v;
    $("pill-main").innerHTML = main; $("pill-main").dataset.v = main;
    $("pill-btn").setAttribute("aria-label", `Your plan: ${shown.map(([n, , v]) => `${v} ${n.toLowerCase()}`).join(", ") || "ready to upgrade"}. Show details`);
    if (!first && !matchMedia("(prefers-reduced-motion: reduce)").matches) $("pill-main").animate([{ transform: "scale(1.12)", color: "#ffd98a" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.23, 1, .32, 1)" });
  }
  const ids = state.order.filter(id => steps.some(s => s.id === id));
  const m = miss("manuscripts"), e = miss("emblems"), a = miss("affinity");
  const short = { Emblems: e && `${fmt(e)} short`, Affinity: a && `${fmt(a)} short, about ${fmt(Math.ceil(a / 1000))} Elite Spices`, Manuscripts: m && `${fmt(m)} short`, Learning: wait && `${dhm(wait)} of speedups short` };
  $("pill-more").innerHTML = `<h2>Your plan</h2>
    ${all.map(([n, img, v]) => `<div class="pp-row">${icon(img)}<span>${n}</span><b>${v}</b><small class="${short[n] ? "short" : "ok"}">${short[n] || "Covered"}</small></div>`).join("")}
    <h3>Masters</h3>
    <ul>${ids.map(id => {
      const mm = byId[id], p = state.masters[id], g = goalOf(mm, p), on = id === state.sel;
      return `<li><button type="button" data-pick="${id}" data-k="plan-${id}" ${on ? 'aria-current="true"' : ""}>${bust(mm)}<span><strong>${mm.name}</strong><small>${planned(p, g)}</small></span></button>
        ${on ? `<p class="pp-cost">${items(costOf(steps.filter(s => s.id === id))).map(([n, img, v]) => `<span><img src="images/${img}" alt="${n}"><b>${v}</b></span>`).join("") || "Nothing to pay"}</p>` : ""}</li>`;
    }).join("")}</ul>`;
}
function openPill(open) { $("pill-more").hidden = !open; $("pill-btn").setAttribute("aria-expanded", String(open)); }
$("pill-btn").addEventListener("click", () => openPill($("pill-more").hidden));
// Capture phase: a click inside redraws the card, so check where it landed before that happens
document.addEventListener("click", e => {
  if (!e.target.closest("#pill, .stepper, .levels, .whobox, .skillbox")) openPill(false);
}, true);
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("pill-more").hidden) { openPill(false); $("pill-btn").focus(); } });

/* ---- draw, keeping focus where it was ---- */
function draw({ stock = false } = {}) {
  const k = document.activeElement?.dataset?.k;
  drawPicker(); drawMaster(); if (stock) drawStock(); drawPill(planSteps());
  if (k) {
    let el = document.querySelector(`[data-k="${CSS.escape(k)}"]`);
    if (el?.disabled) el = k.startsWith("clear") ? document.querySelector(`[data-k="skill${skill}"]`) : el.parentElement.querySelector("button:not(:disabled)") || el;
    if (el && el !== document.activeElement) el.focus({ preventScroll: true });
  }
  save();
}

/* ---- events ---- */
document.addEventListener("click", e => {
  const t = e.target.closest("[data-pick],[data-skill],[data-clear],[data-rel],[data-side],[data-act],[data-lvl],[data-preset],#reset");
  if (!t) return;
  const m = byId[state.sel], p = state.masters[m.id], d = t.dataset, g = goalOf(m, p);
  if (d.pick) { if (d.pick !== state.sel) skill = 0; state.sel = d.pick; history.replaceState(null, "", `#${d.pick}`); }
  else if (d.skill) skill = +d.skill;
  else if (d.clear) p.skGoal[+d.clear] = 0;
  else if (d.side === "now") p.adv = !!d.adv;
  else if (d.side) setGoal(m, p, g.lv, !!d.adv);
  // With this level's emblems still to pay, the first step up is paying them
  else if (d.rel === "goal" && !g.lv && isGate(p.lv) && !p.adv) setGoal(m, p, p.lv);
  else if (d.rel) setRel(m, p, d.rel, (d.rel === "now" ? p.lv : g.lv || p.lv) + +d.d);
  else if (d.lvl) setSkillGoal(m, p, +d.lvl, +d.l);
  else if (d.act) {
    const i = +d.act.slice(-1), by = +d.d;
    if (d.act.startsWith("now")) {
      if (by > 0) levelUp(m, p, i, g.now[i], g.now[i] + 1);
      else p.sk[i] = Math.max(0, g.now[i] - 1);
    }
    else setSkillGoal(m, p, i, g.sk[i] + by);
  }
  else if (d.preset === "next") setGoal(m, p, levelFor(Math.min(11, Math.max(g.stage + 1, 2))));
  else if (d.preset === "open") setGoal(m, p, levelFor(5));
  else if (d.preset === "max") { p.goal = 100; p.goalAdv = true; p.skGoal = m.skills.map(s => s.man.length); }
  else if (d.preset === "clear") { p.goal = 0; p.skGoal = [0, 0, 0, 0]; }
  else if (d.preset === "fix") fixCombo(m, p);
  else if (t.id === "reset") {
    if (!confirm("Clear every master, goal and item count? This can't be undone.")) return;
    localStorage.removeItem(KEY); state = load();
  }
  const fromPill = d.pick && t.closest("#pill");
  draw({ stock: !!t.id });
  if (fromPill) $("master").scrollIntoView();
});
// Turning the dial. Each move starts again from how the master was when picked up, so passing over a low level
// on the way loses no skill goals or affinity. #master holds the pointer because its contents redraw underneath
let held = null;
function levelAt(e) {
  const b = document.querySelector(".dial svg").getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.width / 2; // the ring is centred on the width, the picture is cut shorter below
  const a = ((Math.atan2(y, x) * 180 / Math.PI - RING.start) % 360 + 360) % 360;
  return a <= RING.sweep ? Math.round(a / RING.sweep * 100) : a > RING.sweep + (360 - RING.sweep) / 2 ? 0 : 100;
}
$("master").addEventListener("pointerdown", e => {
  const key = e.target.closest("[data-knob]")?.dataset.knob || (e.target.closest(".ring-tap") && "goal");
  if (!key || e.button) return;
  e.preventDefault();
  // Taking focus first saves anything half typed in a box, so it is part of the starting point
  if (e.target.closest("[data-knob]")) document.querySelector(`[data-knob="${key}"]`).focus({ preventScroll: true });
  held = { key, at: -1, from: JSON.stringify(state.masters[state.sel]), tap: !e.target.closest("[data-knob]") };
  if (held.tap) { held.key = ""; held.x = e.clientX; held.y = e.clientY; return; }
  $("master").setPointerCapture(e.pointerId);
  $("master").classList.add("turning");
});
$("master").addEventListener("pointermove", e => {
  if (!held?.key) return;
  const lv = levelAt(e);
  // Crossing the gap at the bottom would jump from one end to the other
  if (lv === held.at || (held.at >= 0 && Math.abs(lv - held.at) > 60)) return;
  held.at = lv;
  const p = state.masters[state.sel] = JSON.parse(held.from);
  setRel(byId[state.sel], p, held.key, lv);
  draw();
});
$("master").addEventListener("pointerup", e => {
  if (held?.tap && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 10) { setRel(byId[state.sel], state.masters[state.sel], "goal", levelAt(e)); draw(); }
});
for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { held = null; $("master").classList.remove("turning"); });
$("master").addEventListener("keydown", e => {
  const key = e.target.dataset.knob, p = state.masters[state.sel], m = byId[state.sel];
  if (!key) return;
  const at = key === "now" ? p.lv : goalOf(m, p).lv;
  const to = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, PageUp: at + 10, PageDown: at - 10, Home: 0, End: 100 }[e.key];
  if (to === undefined) return;
  e.preventDefault(); setRel(m, p, key, to); draw();
});
let pressing = false;
document.addEventListener("pointerdown", () => { pressing = true; }, true);
["pointerup", "pointercancel"].forEach(ev => document.addEventListener(ev, () => { pressing = false; }, true));
document.addEventListener("change", e => {
  const t = e.target, m = byId[state.sel], p = state.masters[m.id];
  if (t.dataset.stock) state.stock[t.dataset.stock] = int(t.value, 1e9);
  else if (t.dataset.in === "lv") setRel(m, p, "now", int(t.value, 100));
  else if (t.dataset.in === "goal") setRel(m, p, "goal", int(t.value, 100));
  else if (t.dataset.in === "prog") p.prog = int(t.value, maxProg(m, p.lv));
  else if (t.dataset.in === "xp") p.xp[+t.dataset.i] = int(t.value, maxXp(m, p, +t.dataset.i));
  else if (t.dataset.in === "em") p.em = int(t.value, 1e6);
  else return;
  // Wait until focus has moved on. If a click ended the typing, let that click land before its button is redrawn
  const later = () => setTimeout(draw, 0);
  if (pressing) document.addEventListener("pointerup", later, { once: true }); else later();
});

// masters.html#wilson opens on Wilson
const fromLink = () => { const id = location.hash.slice(1); if (byId[id]) { if (id !== state.sel) skill = 0; state.sel = id; } };
addEventListener("hashchange", () => { if (byId[location.hash.slice(1)]) { fromLink(); draw(); } });
fromLink();
draw({ stock: true });
