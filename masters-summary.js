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
      return `<li><a href="masters-edit.html#${id}">${bust(m)}<span class="mine-who"><strong>${m.name}</strong>${g.lv ? `<em>${planned(p, g)}</em>` : ""}${skills ? `<small>${skills}</small>` : ""}${more ? `<small class="short">${m.skills[3].name} needs ${more} more combined skill ${more === 1 ? "level" : "levels"}</small>` : ""}</span>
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
