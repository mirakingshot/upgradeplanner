// The Masters Summary page: what you have, what every goal still needs and which masters it is for. Masters are edited in masters.js
// Old links such as masters.html#wilson go to that master in the planner
if (byId[location.hash.slice(1)]) location.replace(`masters-edit.html${location.hash}`);
const STOCK = [
  ["manuscripts", "Master's Manuscripts", "mastermanuscript.png"],
  ["emblems", "General Master Emblems", "generalmasteremblem.png"],
  ["spices", "Elite Spices", "elitespice.png", "+1,000 affinity"],
  ["goblets", "Silver Goblets", "goblet.png", "+100 affinity"],
  ["horns", "Copper Horns", "copperhorn.png", "+10 affinity"],
  ["speedups", "Learning speedups", "learningspeed.png", "in minutes"]
];

function drawStock() {
  $("stock").innerHTML = STOCK.map(([k, name, img, note]) => `
    <label>${icon(img)}<span>${name}${note ? `<small>${note}</small>` : ""}</span>
    <input type="number" inputmode="numeric" min="0" data-stock="${k}" data-k="stock-${k}" value="${state.stock[k] || ""}" placeholder="0"></label>`).join("");
}
function drawNeed(steps) {
  const c = costOf(steps), miss = missing(steps);
  $("need").innerHTML = !steps.length ? `<p class="empty">Set a goal for a master and the full cost shows up here.</p>`
    : `<table class="need"><thead><tr><th scope="col"><span class="sr">Item</span></th><th scope="col">Needed</th><th scope="col">Still short</th></tr></thead><tbody>${costItems(c).map(([n, img, v]) => {
      const less = miss[n], gifts = n === "Affinity" && less ? `<small>about ${fmt(Math.ceil(less / 1000))} Elite Spices</small>` : "";
      return `<tr><th scope="row"><span>${icon(img)}${n}</span></th><td>${v}</td><td class="${less ? "short" : "ok"}">${!less ? "Covered" : n === "Learning" ? dhm(less) : fmt(less)}${gifts}</td></tr>`;
    }).join("") || `<tr><td colspan="3">Nothing to pay. You can upgrade now.</td></tr>`}</tbody></table>`;
}
function drawMine(steps) {
  const ids = state.order.filter(id => goalOf(byId[id], state.masters[id]).active);
  $("mine").innerHTML = !ids.length ? `<p class="empty">No goals yet. Open the planner, pick a master and set where you want them.</p>`
    : `<ul class="mine">${ids.map(id => {
      const m = byId[id], p = state.masters[id], g = goalOf(m, p), more = comboShort(m, p);
      const skills = m.skills.map((s, i) => g.sk[i] > g.now[i] ? `<span>${s.name} ${g.now[i]} to ${g.sk[i]}</span>` : "").join("");
      const cost = Object.fromEntries(costItems(costOf(steps.filter(s => s.id === id))).map(x => [x[0], x]));
      return `<li><a href="masters-edit.html#${id}">${bust(m)}<span class="mine-who"><strong>${m.name}${soon(m)}</strong>${g.lv ? `<em>${planned(p, g)}</em>` : ""}${skills ? `<small>${skills}</small>` : ""}${more ? `<small class="short">${m.skills[3].name} needs ${more} more combined skill ${more === 1 ? "level" : "levels"}</small>` : ""}</span>
        <span class="mine-cost">${["Emblems", "Affinity", "Manuscripts", "Learning"].map(n => cost[n] ? `<span><img src="images/${cost[n][1]}" alt="${n}"><b>${cost[n][2]}</b></span>` : "<span></span>").join("")}</span><i class="next" aria-hidden="true"></i></a></li>`;
    }).join("")}</ul>`;
}
const drawPlan = () => { const steps = planSteps(); drawNeed(steps); drawMine(steps); };
redraw = () => { drawStock(); drawPlan(); };

// The costs follow along while you type. The box itself is tidied once you leave it
$("stock").addEventListener("input", e => { state.stock[e.target.dataset.stock] = int(e.target.value, 1e9); save(); drawNeed(planSteps()); });
$("stock").addEventListener("change", e => { e.target.value = state.stock[e.target.dataset.stock] || ""; });
$("reset").addEventListener("click", () => {
  if (!confirm("Clear every master, goal and item count? This can't be undone.")) return;
  localStorage.removeItem(KEY); state = load(); redraw();
});
redraw();

/* ---- save link: the packing itself is in plan-link.js ---- */
const stored = (...keys) => { for (const k of keys) try { const v = JSON.parse(localStorage.getItem(k)); if (v) return v; } catch {} return null; };
const packed = () => PlanLink.pack(state, stored("ks-ttg-goal", "tgMyGoal"), stored("ks-ttg-today", "tgUseToday"));
const saveLink = () => `${location.href.split(/[?#]/)[0]}#plan=${packed()}`;
const said = text => { $("keep-said").textContent = text; };
async function copyLink() {
  const url = saveLink();
  try { await navigator.clipboard.writeText(url); $("keep-link").hidden = true; said("Link copied. Paste it somewhere you will find it again."); }
  catch { // some in-app browsers block copying, so show the link to copy by hand
    $("keep-link").hidden = false; $("keep-link").value = url; $("keep-link").focus(); $("keep-link").select(); said("Copy this link and keep it somewhere safe.");
  }
}
// Phones get their own share menu first, with copying as the second choice
if (navigator.share && matchMedia("(pointer: coarse)").matches) { $("share").hidden = false; $("copy").classList.add("quiet"); }
$("copy").addEventListener("click", copyLink);
$("share").addEventListener("click", async () => {
  said("");
  try { await navigator.share({ title: "My Kingshot upgrade plan", url: saveLink() }); } catch (e) { if (e.name !== "AbortError") copyLink(); }
});

// Opening a save link. It only replaces a plan that is already here after asking
let waiting = null;
const note = (title, text, buttons = "") => { $("from-link").innerHTML = `<div><h2>${title}</h2><p>${text}</p></div>${buttons}`; $("from-link").hidden = false; };
const dropLink = () => { waiting = null; history.replaceState(null, "", location.pathname + location.search); };
function usePlan({ plan, goal, today }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ sel: plan.order[0], ...plan }));
    if (goal) localStorage.setItem("ks-ttg-goal", JSON.stringify(goal));
    if (today) localStorage.setItem("ks-ttg-today", JSON.stringify(today));
  } catch { note("Your plan could not be saved", "This browser is blocking saved data. Keep your link and open it in another browser."); return; }
  state = load(); redraw(); dropLink();
  note("Your plan is loaded", "It is saved in this browser again.", `<button type="button" class="btn quiet" data-link="close">Close</button>`);
}
function openLink() {
  if (!location.hash.startsWith("#plan=")) return;
  const text = location.hash.slice(6), got = PlanLink.unpack(text);
  if (!got) { dropLink(); note("This save link is not complete", "Nothing was changed. Copy the whole link and open it again.", `<button type="button" class="btn quiet" data-link="close">Close</button>`); return; }
  const mine = packed();
  if (mine === text || mine === PlanLink.pack({ stock: blankStock(), masters: {}, order: [] })) { usePlan(got); return; }
  waiting = got;
  const names = got.plan.order.map(id => byId[id].name), has = [names.length ? names.join(", ") : "no master goals", got.goal || got.today ? "your TTG Buildings plan" : ""].filter(Boolean).join(" and ");
  note("Load this saved plan?", `It has ${has}. Loading it replaces the plan saved in this browser.`, `<div class="keep-go"><button type="button" class="btn" data-link="load">Load saved plan</button><button type="button" class="btn quiet" data-link="keep">Keep current plan</button></div>`);
}
$("from-link").addEventListener("click", e => {
  const what = e.target.closest("[data-link]")?.dataset.link;
  if (what === "load" && waiting) usePlan(waiting);
  else if (what) { dropLink(); $("from-link").hidden = true; }
});
addEventListener("hashchange", openLink);
openLink();
