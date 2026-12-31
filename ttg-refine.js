// How refinement works: the price of each refinement in a week, from the TG Calendar Planner's refinement page
(() => {
  // Price and average TTG of one refinement in each block of 20, and the bar colors
  const PRICE = [20, 50, 100, 130, 160], TTG = [1.45, 2.15, 3.18, 3.435, 3.71], COLOR = ["#4d3a8c", "#eba92f", "#e4dcef"], INK = "#38235c", MUTE = "#6f6184";
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  let batch = 40, at = 0, g;
  const tier = i => Math.floor((i - 1) / 20), kind = i => i <= batch ? 0 : i <= batch + 6 ? 1 : 2; // Monday batch, 1 a day, not used
  const half = i => i === 1 || kind(i) === 1, price = i => PRICE[tier(i)] / (half(i) ? 2 : 1);
  function draw() {
    const w = $("chart").clientWidth, phone = w < 560, h = phone ? 220 : 270, L = 36, R = 4, T = 30, B = 26, step = (w - L - R) / 100, bar = Math.max(1, step - (step > 5 ? 2 : 1)), y = v => T + (1 - v / 160) * (h - T - B);
    const text = (x, y, s, more = "") => `<text x="${x}" y="${y}" text-anchor="middle" font-size="12" fill="${MUTE}" ${more}>${s}</text>`;
    g = { w, L, step };
    let s = PRICE.map((p, t) => `<rect x="${L + t * 20 * step}" y="${T - 24}" width="${20 * step}" height="${h - B - T + 24}" fill="${t % 2 ? "#fff" : "#f8f5fc"}"/>${text(L + (t * 20 + 10) * step, T - 8, p + (phone ? "" : " TG each"), `style="fill:${INK};font-weight:600"`)}`).join("");
    for (let v = 0; v <= 160; v += 40) s += `<line x1="${L}" x2="${w - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e9e1f3"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="${MUTE}">${v}</text>`;
    for (let i = 1; i <= 100; i++) s += `<rect x="${L + (i - 1) * step + (step - bar) / 2}" y="${y(price(i))}" width="${bar}" height="${y(0) - y(price(i))}" rx="${Math.min(2, bar / 2)}" fill="${COLOR[kind(i)]}"/>`;
    for (const i of [1, 20, 40, 60, 80, 100]) s += `<text x="${i === 100 ? w - R : L + (i - .5) * step}" y="${h - 7}" text-anchor="${i === 100 ? "end" : "middle"}" font-size="12" fill="${MUTE}">#${i}</text>`;
    s += `<rect id="hit" y="${T - 24}" width="${step}" height="${h - B - T + 24}" fill="${INK}" opacity=".12" style="display:none"/>`;
    $("chart").querySelector("svg")?.remove();
    $("chart").insertAdjacentHTML("afterbegin", `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`);
    let tg = 0, tt = 0;
    for (let i = 1; i <= batch + 6; i++) { tg += price(i); tt += TTG[tier(i)]; }
    $("bo").textContent = `×${batch}`;
    $("ks").innerHTML = [["Refinements used", `${batch + 6} of 100`], ["TG this week", fmt(tg)], ["TTG, average luck", `≈ ${fmt(tt)}`], ["TG per TTG", (tg / tt).toFixed(1)]].map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join("");
  }
  // One refinement up close: hover, tap or arrow keys. 0 hides it
  function look(i) {
    const tip = $("tip"), hit = $("hit");
    at = i; tip.classList.toggle("on", !!i); hit.style.display = i ? "" : "none";
    if (!i) return;
    const k = kind(i), x = g.L + (i - .5) * g.step;
    hit.setAttribute("x", x - g.step / 2);
    tip.innerHTML = `<b>Refinement #${i}</b><div><span>${["Monday batch", `${DAYS[i - batch]}, 1 a day`, "Not used"][k]}</span></div><div><span>Price</span><span>${price(i)} TG${half(i) ? " (½)" : ""}</span></div><div><span>TTG</span><span>≈ ${TTG[tier(i)]}</span></div>`;
    tip.style.left = `${Math.max(0, x + 14 + tip.offsetWidth > g.w ? x - 14 - tip.offsetWidth : x + 14)}px`;
  }
  const c = $("chart"), within = v => Math.min(100, Math.max(1, v)), point = e => look(within(Math.floor((e.clientX - c.getBoundingClientRect().left - g.L) / g.step) + 1));
  c.addEventListener("pointermove", point);
  c.addEventListener("pointerdown", point);
  c.addEventListener("pointerleave", () => look(0));
  c.addEventListener("blur", () => look(0));
  c.addEventListener("keydown", e => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); look(within(at + by)); } });
  $("bs").addEventListener("input", () => { batch = +$("bs").value; draw(); });
  // Tiers and odds: [TTG, chance %] for one refinement in each tier. VAR is each tier's variance, for the bad-luck figure over 20 refinements
  const ODDS = [[[1, 65], [2, 25], [3, 10]], [[2, 85], [3, 15]], [[3, 85], [4, 12.5], [5, 2], [6, .5]], [[3, 75], [4, 15], [5, 5], [6, 3], [7, 1], [8, .5], [9, .5]], [[3, 70], [4, 12], [5, 9], [6, 4], [7, 1.5], [8, 1], [9, 1], [10, .5], [11, .5], [12, .5]]];
  const VAR = [.4475, .1275, .2176, .8958, 2.1559], trim = v => +v.toFixed(3);
  $("odds").innerHTML = `<thead><tr class="grp"><th></th><th colspan="12"><span>TTG you get from one refinement</span></th><th colspan="3" class="sep"><span>TTG per refinement</span></th></tr>
    <tr><th>Tier</th>${Array.from({ length: 12 }, (_, i) => `<th class="face">${i + 1}</th>`).join("")}<th class="sep">Average</th><th>Shitty</th><th>Guaranteed</th></tr></thead><tbody>${ODDS.map((o, t) => {
    const chance = new Map(o), least = o[0][0];
    return `<tr><th scope="row"><b>${PRICE[t]} TG</b><small>#${t * 20 + 1}–${t * 20 + 20}</small></th>${Array.from({ length: 12 }, (_, i) => { const p = chance.get(i + 1); return p ? `<td class="pc${p >= 40 ? " hi" : ""}" style="--a:${Math.sqrt(p / 100).toFixed(3)}">${p}%</td>` : '<td class="nil">·</td>'; }).join("")}<td class="sep"><b>${TTG[t]}</b></td><td>${trim(Math.max(least, TTG[t] - .6745 * Math.sqrt(VAR[t] / 20)))}</td><td>${least}</td></tr>`;
  }).join("")}</tbody>`;
  let width = 0;
  new ResizeObserver(() => { if (c.clientWidth && c.clientWidth !== width) { // no width while its tile is closed
    width = c.clientWidth; draw(); } }).observe(c);
})();
