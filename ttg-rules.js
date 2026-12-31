// TTG Buildings: costs, prerequisites, refining odds and the saved plan. Same rules as the TG Calendar Planner
const TTG = (() => {
  const NAMES = ["Town Center", "Embassy", "Command Center", "Infirmary", "Barracks", "Stable", "Range", "War Academy"];
  // Shown in this order, under these headings. Saved plans go by the order above
  const ORDER = [0, 1, 2, 4, 5, 6, 7, 3], GROUPS = [["General", [0, 1, 2]], ["Troops", [4, 5, 6]], ["Other", [7, 3]]];
  // Each level is 5 upgrades. Per building: [TG, TTG] of each of upgrades 1-4, then [TG, TTG] of the 5th
  const UP = {
    6: [[200, 10, 100, 20], [50, 2, 25, 5], [40, 2, 20, 4], [40, 2, 20, 4], [90, 4, 45, 9], [90, 4, 45, 9], [90, 4, 45, 9], [90, 4, 45, 9]],
    7: [[240, 15, 120, 30], [60, 3, 30, 7], [48, 3, 24, 6], [48, 3, 24, 6], [108, 6, 54, 13], [108, 6, 54, 13], [108, 6, 54, 13], [108, 6, 54, 13]],
    8: [[240, 20, 120, 40], [60, 5, 30, 10], [48, 4, 24, 8], [48, 4, 24, 8], [108, 9, 54, 18], [108, 9, 54, 18], [108, 9, 54, 18], [108, 9, 54, 18]]
  };
  // Refining, by tier of 20 a week: TG price, fewest TTG, average TTG and its variance
  const PRICE = [20, 50, 100, 130, 160], LEAST = [1, 2, 3, 3, 3], MEAN = [1.45, 2.15, 3.18, 3.435, 3.71], VAR = [.4475, .1275, .2176, .8958, 2.1559];
  const Z75 = .6745; // "Shitty luck" is the TTG total 75% of players reach or beat

  /* ---- levels: a level is the number of upgrades past TG5, so 0 is TG5, 1 is TG5.1, 5 is TG6 and 15 is TG8 ---- */
  const TOP = 15, full = l => (l - 5) * 5, lvl = k => 5 + Math.floor(k / 5);
  const num = k => `${lvl(k)}${k % 5 ? `.${k % 5}` : ""}`, name = k => `TG${num(k)}`;
  const step = (b, k) => { const u = UP[lvl(k) + 1][b], i = k % 5 === 4 ? 2 : 0; return { tg: u[i], tt: u[i + 1] }; }; // the upgrade from k to k + 1
  // What finishing level l takes: [building, level]
  const pre = (b, l) => b === 0 ? (l === 7 ? [[1, 6], [6, 6]] : l === 8 ? [[1, 7], [5, 7]] : []) : b === 2 ? [[1, l], [0, l]] : [[0, l]];
  const reqs = (cur, goal, b) => { const r = []; for (let l = lvl(cur[b]) + 1; l <= lvl(goal[b]); l++) for (const [p, q] of pre(b, l)) r.push([p, full(q), l]); return r; };
  // Raise prerequisites to fit the goals, or lower the goals that lost theirs
  function raise(cur, goal) {
    const g = [...goal];
    for (let again = true; again;) { again = false; NAMES.forEach((_, b) => { for (const [p, k] of reqs(cur, g, b)) if (g[p] < k) { g[p] = k; again = true; } }); }
    return g;
  }
  function lower(cur, goal) {
    const g = [...goal];
    for (let again = true; again;) { again = false; NAMES.forEach((_, b) => { const x = reqs(cur, g, b).find(([p, k]) => g[p] < k); if (x) { g[b] = Math.max(cur[b], full(x[2] - 1)); again = true; } }); }
    return g;
  }
  const setTo = (cur, goal, b, k) => { const g = [...goal]; g[b] = Math.max(cur[b], k); return k < goal[b] ? lower(cur, g) : raise(cur, g); };
  const neededBy = (cur, goal, b) => ORDER.filter(x => x !== b && goal[b] > cur[b] && reqs(cur, goal, x).some(([p, k]) => p === b && k === goal[b]));
  function cost(cur, goal, b) { let tg = 0, tt = 0; for (let k = cur[b]; k < goal[b]; k++) { const u = step(b, k); tg += u.tg; tt += u.tt; } return { tg, tt }; }
  const needs = (cur, goal) => NAMES.reduce((q, _, b) => { const c = cost(cur, goal, b); return { tg: q.tg + c.tg, tt: q.tt + c.tt }; }, { tg: 0, tt: 0 });

  /* ---- dates: day 0 is Monday Dec 21 2026, when this group unlocked. Prep weeks are weeks 1, 5, 9... after it ---- */
  const DAY = 864e5, ZERO = Date.UTC(2026, 11, 21) / DAY;
  const today = () => Math.max(0, Math.floor(Date.now() / DAY) - ZERO), dateOf = n => new Date((ZERO + n) * DAY);
  const show = (n, o) => dateOf(n).toLocaleDateString("en-US", { ...o, timeZone: "UTC" });
  const firstPrep = s => { let w = 1; while (w * 7 + s.pd < s.start) w += 4; return w; };

  /* ---- refining: a batch on the first day of the week, then 1 a day. The first each day is half price ---- */
  const seen = new Map();
  function week(batch, total, used) { // used = already done that week, so prices carry on from there
    const key = batch * 1e6 + total * 1e3 + used;
    if (seen.has(key)) return seen.get(key);
    const r = { tg: 0, mn: 0, av: 0, vr: 0 };
    for (let i = 1; i <= total; i++) { const t = Math.floor((used + i - 1) / 20); r.tg += i === 1 || i > batch ? PRICE[t] / 2 : PRICE[t]; r.mn += LEAST[t]; r.av += MEAN[t]; r.vr += VAR[t]; }
    seen.set(key, r);
    return r;
  }
  const midWeek = s => s.start % 7 !== 0, used = s => midWeek(s) && s.left !== null ? 100 - s.left : 0;
  function weeksTo(s, w) {
    const end = w * 7 + s.pd, out = [];
    for (let m = s.start - s.start % 7; m <= end; m += 7) { const x = Math.max(m, s.start); out.push({ s: x, n: Math.min(m + 6, end) - x + 1, u: out.length ? 0 : used(s) }); }
    return out;
  }
  // A part-used first week only tops up to the same weekly batch, and never goes past what is left
  function fit(B, x) {
    const left = 100 - x.u, b = B ? Math.min(Math.max(B - x.u, Math.min(1, left)), Math.max(left - x.n + 1, Math.min(1, left))) : 0, total = b ? Math.min(b + x.n - 1, left) : 0;
    return { b, total, r: week(b, total, x.u) };
  }
  // The smallest equal weekly batch, up to 94, that reaches the TTG. If 94 is short, the last week can use the rest of its 100
  function solve(s, w) {
    const n = needs(s.cur, s.goal), need = Math.max(0, n.tt - s.tt), W = weeksTo(s, w), last = W.at(-1);
    const add = (rs, k) => rs.reduce((q, r) => q + r[k], 0), low = rs => Math.max(add(rs, "mn"), add(rs, "av") - Z75 * Math.sqrt(add(rs, "vr")));
    const got = (B, Y) => { const rs = W.map(x => fit(x === last ? Y : B, x).r); return s.luck === "sh" ? low(rs) : add(rs, s.luck); };
    const done = (B, Y, ok) => {
      for (const x of W) { const g = fit(x === last ? Y : B, x); x.batch = g.b; x.total = g.total; x.r = { ...g.r }; }
      const rs = W.map(x => x.r), av = add(rs, "av"), vr = add(rs, "vr"), short = av - low(rs);
      for (const r of rs) r.sh = r.av - (vr ? short * r.vr / vr : 0); // shared out so the weeks add up to the total
      return { w, end: w * 7 + s.pd, n, need, W, B, Y, ok, refine: add(rs, "tg"), got: B ? got(B, Y) : 0 };
    };
    if (!need) return done(0, 0, true);
    for (let B = 1; B <= 94; B++) if (got(B, B) >= need - 1e-9) return done(B, B, true);
    const most = 101 - last.n;
    for (let Y = 95; Y <= most; Y++) if (got(94, Y) >= need - 1e-9) return done(94, Y, true);
    return done(94, most, false);
  }
  const earliest = (s, from = firstPrep(s)) => { let w = from, p = solve(s, w); while (!p.ok && w < 400) p = solve(s, w += 4); return p; };
  const onDay = (x, d) => d === x.s ? x.batch : x.batch + d - x.s <= x.total ? 1 : 0;

  /* ---- ready-made goals: name, level, buildings ---- */
  const PICKS = [["Town Center + troops", 6, [0, 4, 5, 6]], ["Town Center + troops", 7, [0, 4, 5, 6]], ["Town Center, troops + Command Center", 7, [0, 2, 4, 5, 6]], ["Town Center + Barracks", 8, [0, 4]], ["Town Center + troops", 8, [0, 4, 5, 6]], ["Town Center, troops + Command Center", 8, [0, 2, 4, 5, 6]], ["Everything", 8, [0, 1, 2, 3, 4, 5, 6, 7]]];
  const pickGoal = (cur, [, l, bs]) => raise(cur, cur.map((c, b) => bs.includes(b) ? Math.max(c, full(l)) : c));
  // Finished buildings are never mentioned
  function pickName(cur, [t, l, bs]) {
    const left = ORDER.filter(b => bs.includes(b) && cur[b] < full(l));
    if (left.length === bs.length) return t;
    if (bs.length === NAMES.length && left.length > 3) return "Everything else";
    const all = [4, 5, 6].every(b => left.includes(b)), n = left.filter(b => !all || b < 4 || b > 6).map(b => NAMES[b]);
    if (all) n.push("troops");
    return n.length > 1 ? `${n.slice(0, -1).join(", ")} + ${n.at(-1)}` : n[0];
  }

  /* ---- spending today ---- */
  const fits = (cur, goal, have) => { const n = needs(cur, goal); return n.tg <= have.tg && n.tt <= have.tt; };
  // Build b up to k with its prerequisites, or null if it costs too much
  const reach = (cur, goal, have, b, k) => { const g = [...goal]; g[b] = Math.max(g[b], k); const r = raise(cur, g); return fits(cur, r, have) ? r : null; };
  function autoFill(cur, have, how) {
    let g = raise(cur, cur);
    if (!fits(cur, g, have)) return [...cur];
    if (how === "tr") for (let l = 6; l <= 8; l++) for (const b of [4, 5, 6]) g = reach(cur, g, have, b, full(l)) || g;
    if (how === "ch") for (;;) { // the next upgrade that uses the smallest share of what they have
      let best = null;
      for (const b of ORDER) { const r = g[b] < TOP && reach(cur, g, have, b, g[b] + 1); if (r) { const n = needs(cur, r), c = n.tg / have.tg + n.tt / have.tt; if (!best || c < best.c - 1e-12) best = { c, r }; } }
      if (!best) break;
      g = best.r;
    }
    for (const b of how === "tr" ? [4, 5, 6, ...ORDER] : ORDER) for (let k = TOP; k > g[b]; k--) { const r = reach(cur, g, have, b, k); if (r) { g = r; break; } }
    return g;
  }
  // An order that works: each building goes as far as its prerequisites allow, then the next one
  function inOrder(cur, goal) {
    const c = [...cur], out = [];
    for (let again = true; again;) {
      again = false;
      for (const b of ORDER) {
        const from = c[b]; let tg = 0, tt = 0;
        while (c[b] < goal[b]) { if (c[b] % 5 === 4 && pre(b, lvl(c[b]) + 1).some(([p, q]) => c[p] < full(q))) break; const u = step(b, c[b]); tg += u.tg; tt += u.tt; c[b]++; }
        if (c[b] > from) { again = true; out.push({ b, from, to: c[b], tg, tt }); }
      }
    }
    return out;
  }

  /* ---- saved plan ---- */
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const good = a => Array.isArray(a) && a.length === NAMES.length && a.every(x => Number.isInteger(x) && x >= 0 && x <= TOP);
  const whole = (v, max) => Math.min(max, Math.max(0, Math.floor(Number(v)) || 0));
  // What Plan Ahead saved, or the TG Calendar Planner before the first visit. The start day is always today, as on that page
  function load() {
    const r = read("ks-ttg-goal") || read("tgMyGoal") || {}, cur = good(r.cur) ? [...r.cur] : NAMES.map(() => 0);
    const s = { cur, goal: raise(cur, good(r.goal) ? r.goal.map((x, b) => Math.max(x, cur[b])) : cur), tg: whole(r.tg, 1e9), tt: whole(r.tt, 1e9),
      luck: ["av", "sh", "mn"].includes(r.mode) ? r.mode : "av", pd: [0, 1, 4].includes(r.pd) ? r.pd : 0, start: today(), left: null };
    const end = Date.parse(r.end + "T00:00Z") / 864e5 - ZERO, first = firstPrep(s);
    s.week = (end - s.pd) % 28 === 7 && end >= first * 7 ? (end - s.pd) / 7 : first;
    return s;
  }
  const planOf = s => s.week === null ? earliest(s) : solve(s, s.week);

  return { NAMES, ORDER, GROUPS, TOP, PICKS, full, lvl, num, name, step, pre, raise, setTo, neededBy, cost, needs, today, dateOf, show, firstPrep, midWeek, solve, earliest, planOf, onDay, pickGoal, pickName, reach, fits, autoFill, inOrder, load, ZERO };
})();
if (typeof module !== "undefined") module.exports = TTG;
