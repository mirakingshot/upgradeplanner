// The home page's right column: what is running now and a calendar of what is coming to kingdom #1584.
// Game days change at 00:00 UTC, so everything here is in UTC.
const HOUR = 36e5, DAY = 24 * HOUR;
const KVK = { first: Date.UTC(2026, 11, 28), every: 28 * DAY, battle: 5 * DAY + 10 * HOUR, end: 5 * DAY + 22 * HOUR }; // prep opens Monday, battle is Saturday 10:00 to 22:00
const TRANSFER = { first: Date.UTC(2027, 0, 3), every: 56 * DAY, days: 7 };
// Add new ones here: year, month (1 to 12), day, name, detail
const MILESTONES = [
  [2027, 2, 1, "Gen 6 release", "Heroes, pets and two masters"],
  [2027, 2, 14, "Flamedragon Tyrant", "First competition"],
  [2027, 4, 26, "Gen 7 release", "Heroes, pets and a master"],
  [2027, 6, 7, "Advanced Truegold Research", "New War Academy research"],
  [2027, 7, 19, "Gen 8 release", "Heroes"],
  [2027, 10, 11, "Gen 9 release", "Heroes and Governor Gear Infusion"],
  [2027, 11, 22, "Truegold 9 and 10", "New building levels"]
];

// Where KvK stands at a moment: getting ready, fighting, or waiting for the next prep week
function kvkAt(now) {
  const start = KVK.first + Math.max(0, Math.floor((now - KVK.first) / KVK.every)) * KVK.every, day = Math.floor((now - start) / DAY);
  if (now < start) return { phase: "wait", start, to: start, day: -1 };
  if (now < start + KVK.battle) return { phase: "prep", start, to: start + KVK.battle, day };
  if (now < start + KVK.end) return { phase: "battle", start, to: start + KVK.end, day };
  return { phase: "wait", start: start + KVK.every, to: start + KVK.every, day: -1 };
}
const inUTC = (t, o) => new Date(t).toLocaleDateString("en-US", { ...o, timeZone: "UTC" });
const shortDay = t => inUTC(t, { month: "short", day: "numeric" });
// Everything running or still to come, soonest first. An event stays until its last day is over, KvK until the battle ends
function eventsAt(now) {
  const k = kvkAt(now), n = Math.max(0, Math.floor((now - TRANSFER.first) / TRANSFER.every));
  return [
    ...[0, 1, 2, 3].map(i => k.start + i * KVK.every).map(at => ({ kind: "prep", name: "KvK prep week", at, end: at + 6 * DAY })),
    ...[0, 1, 2].map(i => TRANSFER.first + (n + i) * TRANSFER.every).map(at => ({ kind: "move", name: "Kingdom transfer", at, end: at + TRANSFER.days * DAY })),
    ...MILESTONES.map(([y, m, d, name, note]) => ({ kind: name.startsWith("Flamedragon") ? "fire" : "new", name, note, at: Date.UTC(y, m - 1, d), end: Date.UTC(y, m - 1, d) + DAY }))
  ].filter(x => x.end > now).sort((a, b) => a.at - b.at);
}
function whenIs(x, now) {
  const days = Math.floor(x.at / DAY) - Math.floor(now / DAY);
  return days > 1 ? `in ${days} days` : days === 1 ? "Tomorrow" : x.end - x.at > DAY ? "Now" : "Today";
}
const left = ms => { const m = Math.max(0, Math.ceil(ms / 6e4)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); return d ? [`${d}d`, `${h}h`] : h ? [`${h}h`, `${m % 60}m`] : [`${m}m`]; };

// What is running, as the words and the countdown for the top tile. KvK comes first if two things overlap
function runningAt(now, events) {
  const x = events.filter(e => e.at <= now).sort((a, b) => (b.kind === "prep") - (a.kind === "prep"))[0], k = kvkAt(now);
  if (!x) return null;
  const day = Math.floor((now - x.at) / DAY), days = Math.round((x.end - x.at) / DAY);
  if (x.kind !== "prep") return { x, day, days, to: x.end, name: x.name, sub: days > 1 ? `Day ${day + 1} of ${days}` : "Today", note: x.note || `Open until ${shortDay(x.end - DAY)}` };
  return { x, day, days, to: k.to, battle: true, name: k.phase === "battle" ? "KvK battle is on" : "KvK prep week", sub: day < 5 ? `Day ${day + 1} of 5` : "Battle day", note: k.phase === "battle" ? "Ends at 22:00 UTC" : "Battle Sat, 10:00 UTC" };
}
// The arc from the skill tiles, one piece per day
function dayArc(r, now) {
  const at = a => [100 + 78 * Math.cos(a * Math.PI / 180), 100 + 78 * Math.sin(a * Math.PI / 180)].map(n => n.toFixed(1)), step = 270 / r.days, [big, small] = left(r.to - now);
  const piece = (a, b) => `M${at(a)}A78 78 0 ${b - a > 180 ? 1 : 0} 1 ${at(b)}`;
  return `<svg class="sk-arc" viewBox="0 0 200 200" aria-hidden="true"><path class="rim" d="${piece(135, 405)}"/>${Array.from({ length: r.days }, (_, i) => `<path class="${i < r.day ? "now" : r.battle && i === 5 ? "goal" : i === r.day ? "on" : ""}" d="${piece(135 + i * step + (i ? 1.6 : 0), 135 + (i + 1) * step - (i < r.days - 1 ? 1.6 : 0))}"/>`).join("")}<text x="100" y="${small ? 112 : 117}" font-size="46">${big}</text>${small ? `<text x="100" y="142">${small}</text>` : ""}</svg>`;
}
// Nine weeks from the Monday of this week, in a block per month. A week belongs to the month its Sunday is in.
// Each event is a line under its days with its name and how far off it is. Lines and names that would meet go a row lower
const WEEKS = 9;
function weekRow(mon, events, now, isLast) {
  const today = Math.floor(now / DAY), month = new Date(mon + 6 * DAY).getUTCMonth(), here = events.filter(e => e.at < mon + 7 * DAY && e.end > mon);
  const days = Array.from({ length: 7 }, (_, d) => {
    const t = mon + d * DAY, cls = [t / DAY === today ? "today" : t / DAY < today || new Date(t).getUTCMonth() !== month ? "off" : "", here.some(e => e.kind === "prep" && t === e.at + 5 * DAY) ? "battle" : ""];
    return `<span class="${cls.filter(Boolean).join(" ")}">${!d && new Date(t).getUTCMonth() !== month ? `<small>${inUTC(t, { month: "short" })}</small> ` : ""}${new Date(t).getUTCDate()}</span>`;
  }).join("");
  const taken = [], place = (row, a, b) => { while (taken.some(t => t[0] === row && a < t[2] && b > t[1])) row += 2; taken.push([row, a, b]); return row; };
  const col = (row, a, b) => `style="grid-area:${row}/${a + 1}/${row + 1}/${b + 1}"`;
  const lines = here.map(e => {
    const a = Math.max(0, (e.at - mon) / DAY), b = Math.min(7, (e.end - mon) / DAY), one = e.end - e.at <= DAY, row = place(2, a, b);
    const line = `<i class="${e.kind}" ${col(row, a, b)}></i>`;
    // A short start is named in the next week, where the rest of it is, unless the calendar ends here
    if (!one && b - a < 3 && !isLast) return line;
    const [from, to, side] = b - a >= 3 ? [a, b, "wide"] : a > 3 ? [0, 7, "right"] : [0, 7, ""];
    const pad = side || one && a === 0 ? "" : `;padding-left:calc(${a}/7*100% + 4px)`;
    return `${line}<p class="${e.kind} ${side}" ${col(place(row + 1, from, to), from, to).replace(/"$/, pad + '"')}>${e.name}<b>${whenIs(e, now)}</b></p>`;
  }).join("");
  return `<div class="week">${days}${lines}</div>`;
}
function calendarTile(events, now) {
  const first = (Math.floor(now / DAY) - (new Date(now).getUTCDay() + 6) % 7) * DAY, here = events.filter(e => e.at < first + WEEKS * 7 * DAY), months = [];
  for (let w = 0; w < WEEKS; w++) {
    const mon = first + w * 7 * DAY, name = inUTC(mon + 6 * DAY, { month: "long" });
    if (months.at(-1)?.name !== name) months.push({ name, weeks: "" });
    months.at(-1).weeks += weekRow(mon, here, now, w === WEEKS - 1);
  }
  return `<h2 class="cal-h" id="cal-h">Next 2 Months</h2><section class="cal" aria-labelledby="cal-h"><ul class="sr">${here.map(x => `<li>${x.name}, ${shortDay(x.at)}, ${whenIs(x, now)}</li>`).join("")}</ul>
    ${months.map(m => `<div class="month" aria-hidden="true"><h3>${m.name}</h3><div class="dow">${["M", "T", "W", "T", "F", "S", "S"].map(d => `<span>${d}</span>`).join("")}</div>${m.weeks}</div>`).join("")}</section>`;
}
function calendarHTML(now) {
  const events = eventsAt(now), r = runningAt(now, events), next = events.find(x => x.at > now);
  const top = r ? `<div class="live">${dayArc(r, now)}<div><strong>${r.name}</strong><em>${r.sub}</em><small>${r.note}</small><span class="sr">${left(r.to - now).join(" ")} left</span></div></div>`
    : `<div class="idle"><strong>No event right now</strong>${next ? `<p>${next.name} ${next.kind === "new" ? "is" : "starts"} in <b>${left(next.at - now).join(" ")}</b></p>` : ""}</div>`;
  return top + calendarTile(events, now);
}
if (typeof document !== "undefined") {
  const draw = () => { document.getElementById("when").innerHTML = calendarHTML(Date.now()); };
  draw();
  // Redraw as each minute turns over, and at once when the tab comes back
  (function tick() { setTimeout(() => { draw(); tick(); }, 60050 - Date.now() % 6e4); })();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) draw(); });
}
if (typeof module !== "undefined") module.exports = { kvkAt, eventsAt, runningAt, calendarHTML, whenIs, shortDay };
