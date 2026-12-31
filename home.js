// The home page: the greeting and a short summary of the masters plan
const hour = new Date().getHours();
$("hello").textContent = `Good ${hour < 5 || hour >= 18 ? "evening" : hour < 12 ? "morning" : "afternoon"}, Governor`;
function drawHome() {
  const steps = planSteps(), ids = state.order.filter(id => steps.some(s => s.id === id)), c = costOf(steps);
  const line = (name, v) => v ? `<div class="tot"><dt>${name}</dt><dd>${v}</dd></div>` : "";
  $("masters-plan").innerHTML = !ids.length ? `<p class="empty">Relationship levels and skills for all ten masters. Set a goal and your plan shows up here.</p>`
    : `<ul class="planned">${ids.map(id => {
      const m = byId[id], p = state.masters[id], g = goalOf(m, p);
      return `<li><a href="masters.html#${id}">${bust(m)}<span><strong>${m.name}</strong><small>${planned(p, g)}</small></span></a></li>`;
    }).join("")}</ul>
    <dl class="total">${line("Manuscripts", c.manuscripts && fmt(c.manuscripts))}${line("Emblems", c.emblems && fmt(c.emblems))}${line("Affinity", c.affinity && fmt(c.affinity))}${line("Learning", c.xp && time(c.xp))}</dl>`;
}
drawHome();
// Coming back with the browser's back button can show a saved copy of this page, so read the plan again
addEventListener("pageshow", e => { if (e.persisted) { state = load(); drawHome(); } });
