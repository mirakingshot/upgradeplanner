// The home page: the greeting and a short summary of the masters plan
const hour = new Date().getHours();
$("hello").textContent = `Good ${hour < 5 || hour >= 18 ? "evening" : hour < 12 ? "morning" : "afternoon"}, Governor`;
function drawHome() {
  const steps = planSteps(), ids = state.order.filter(id => steps.some(s => s.id === id)), c = costOf(steps);
  const line = (name, v) => v ? `<div class="tot"><dt>${name}</dt><dd>${v}</dd></div>` : "";
  $("masters-plan").innerHTML = !ids.length ? `<p class="empty">Relationship levels and skills for all ten masters. Set a goal and your plan shows up here.</p>`
    : `<ul class="planned">${ids.map(id => {
      const m = byId[id], p = state.masters[id], g = goalOf(m, p);
      return `<li><a href="masters-edit.html#${id}">${bust(m)}<span><strong>${m.name}</strong><small>${planned(p, g)}</small></span></a></li>`;
    }).join("")}</ul>
    <dl class="total">${line("Manuscripts", c.manuscripts && fmt(c.manuscripts))}${line("Emblems", c.emblems && fmt(c.emblems))}${line("Affinity", c.affinity && fmt(c.affinity))}${line("Learning", c.xp && time(c.xp))}</dl>`;
}
// The buildings plan: what is still needed and when it finishes
function drawBuildings() {
  const s = TTG.load(), n = TTG.needs(s.cur, s.goal), p = n.tg ? TTG.planOf(s) : null, line = (name, v) => `<div class="tot"><dt>${name}</dt><dd>${v}</dd></div>`;
  $("ttg-plan").innerHTML = !p ? `<p class="empty">Truegold upgrades from TG5 to TG8. Set a goal and your plan shows up here.</p>`
    : `<p class="empty">${p.ok ? `Finishing ${TTG.show(p.end, { month: "short", day: "numeric", year: "numeric" })}` : "Your prep week is too soon for these goals"}</p>
    <dl class="total">${line("TG still needed", p.ok ? fmt(Math.max(0, p.refine + n.tg - s.tg)) : "–")}${line("TTG still needed", fmt(p.need))}${p.ok && p.B ? line(p.W.length > 1 ? "Each Monday" : "Refinements", `×${p.W.length > 1 ? p.B : p.W[0].batch}`) : ""}</dl>`;
}
drawHome(); drawBuildings();
// Coming back with the browser's back button can show a saved copy of this page, so read the plan again
addEventListener("pageshow", e => { if (e.persisted) { state = load(); drawHome(); drawBuildings(); } });
