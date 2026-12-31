// The planning rules, with no page code, so they can be tested on their own.
const STAGES = ["Not settled", "Stranger", "Acquaintance 1", "Acquaintance 2", "Acquaintance 3", "Casual 1", "Casual 2", "Casual 3", "Close 1", "Close 2", "Close 3", "Kindred Soul"];
const GIFTS = [["spices", 1000], ["goblets", 100], ["horns", 10]];

// lv: relationship level 0-100 (0 = not settled). adv: at a 10th level, whether the emblems for that stage are already paid.
// prog: affinity already earned towards the next level. goal: planned level, 0 = none. goalAdv: like adv, for the goal. sk / skGoal: skill levels, now and planned.
// xp: learning XP earned on each skill since its current level. It can run past the next level, and the extra counts for later ones.
const blankMaster = () => ({ lv: 0, adv: true, prog: 0, em: 0, goal: 0, goalAdv: true, sk: [0, 0, 0, 0], skGoal: [0, 0, 0, 0], xp: [0, 0, 0, 0] });
const blankStock = () => ({ emblems: 0, manuscripts: 0, spices: 0, goblets: 0, horns: 0, speedups: 0 });

const isGate = lv => lv > 0 && lv % 10 === 0;
const stageOf = (lv, adv = true) => lv < 1 ? 0 : Math.floor(lv / 10) + 1 - (isGate(lv) && !adv ? 1 : 0);
const levelFor = stage => stage <= 1 ? stage : (stage - 1) * 10;
const sum = a => a.reduce((x, y) => x + y, 0);

// A skill opens at level 1 for free when its stage is reached
const openAt = (m, i) => m.skills[i].req[0].r;
const skillNow = (m, p, i) => p.sk[i] || (stageOf(p.lv, p.adv) >= openAt(m, i) ? 1 : 0);

// Learning XP between two levels of a skill, before anything already learned
const xpBetween = (m, i, from, to) => sum(m.skills[i].xp.slice(Math.max(from, 1), to));
// XP still to learn for a level range, after what is banked
const xpLeft = (m, p, i, from, to) => Math.max(0, xpBetween(m, i, from, to) - p.xp[i]);

// The stage a skill needs to reach a level, counting every level on the way
function stageFor(m, i, level) {
  let r = 0;
  m.skills[i].req.slice(0, level).forEach(q => { if (q && q.r) r = Math.max(r, q.r); });
  return r;
}
// Combined skill levels needed just before learning a level (only the fourth skill has these)
function comboFor(m, i, level) {
  let t = 0;
  m.skills[i].req.slice(0, level).forEach(q => { if (q && q.t) t = Math.max(t, q.t); });
  return t;
}

function goalOf(m, p) {
  const waits = isGate(p.lv) && !p.adv, adv = !isGate(p.goal) || p.goalAdv;
  const lv = p.goal > p.lv || (p.goal === p.lv && waits && adv) ? p.goal : 0;
  const stage = lv ? stageOf(lv, adv) : stageOf(p.lv, p.adv);
  const now = m.skills.map((_, i) => skillNow(m, p, i));
  const sk = m.skills.map((_, i) => Math.max(now[i], p.skGoal[i], stage >= openAt(m, i) ? 1 : 0));
  return { lv, adv, stage, now, sk, active: !!lv || sk.some((s, i) => s > now[i]) };
}

// Combined levels the plan is short of for the fourth skill, 0 when fine
function comboShort(m, p) {
  const g = goalOf(m, p), i = 3;
  if (g.sk[i] <= g.now[i]) return 0;
  return Math.max(0, comboFor(m, i, g.sk[i]) - (g.sk[0] + g.sk[1] + g.sk[2] + g.sk[i] - 1));
}

const affinityBetween = (m, a, b, prog = 0) => Math.max(0, m.aff[b] - m.aff[a] - prog);
function emblemsBetween(m, lv, adv, to, toAdv = true) {
  let e = 0;
  for (let s = stageOf(lv, adv) + 1; s <= stageOf(to, toAdv); s++) e += m.emb[s - 1];
  return e;
}
const statAt = (m, lv, adv = true) => lv < 1 ? 0 : (m.lvStat[lv] + m.rkStat[stageOf(lv, adv) - 1]) / 100;

// Ordered steps for one master: train what is already allowed, and raise the relationship only when a skill needs it
function stepsFor(m, p) {
  const g = goalOf(m, p), steps = [];
  if (!g.active) return steps;
  let lv = p.lv, adv = p.adv || !isGate(p.lv), prog = p.prog;
  const sk = g.now.slice(), bank = p.xp.slice();
  // One step per stage, since each one is its own emblem payment in the game
  // pay: whether to also pay for the stage that starts at the goal level
  const rel = (goal, pay = true) => {
    while (lv < goal || (!adv && pay)) {
      const to = lv === 0 ? Math.min(goal, 10) : isGate(lv) && !adv ? lv : Math.min(goal, (Math.floor(lv / 10) + 1) * 10);
      const toAdv = pay || to < goal;
      steps.push({ kind: "rel", id: m.id, from: lv, to, wasAdv: adv, toAdv, affinity: to > lv ? affinityBetween(m, lv, to, prog) : 0, emblems: emblemsBetween(m, lv, adv, to, toAdv), manuscripts: 0, xp: 0 });
      if (to > lv) prog = 0;
      lv = to; adv = toAdv;
      sk.forEach((s, i) => { if (!s && stageOf(lv, adv) >= openAt(m, i)) sk[i] = 1; });
    }
  };
  const comboOk = i => sum(sk) >= comboFor(m, i, sk[i] + 1);
  let last = -1;
  for (;;) {
    const open = [0, 1, 2, 3].filter(i => sk[i] < g.sk[i]);
    if (!open.length) break;
    const stage = stageOf(lv, adv);
    const ready = open.filter(i => stageFor(m, i, sk[i] + 1) <= stage && comboOk(i));
    if (ready.length) {
      const i = ready.includes(last) ? last : ready[0], s = m.skills[i], n = sk[i];
      const xp = Math.max(0, s.xp[n] - bank[i]);
      bank[i] = Math.max(0, bank[i] - s.xp[n]);
      const prev = steps[steps.length - 1];
      if (prev && prev.kind === "skill" && prev.skill === i) { prev.to++; prev.manuscripts += s.man[n]; prev.xp += xp; }
      else steps.push({ kind: "skill", id: m.id, skill: i, from: n, to: n + 1, affinity: 0, emblems: 0, manuscripts: s.man[n], xp });
      sk[i]++; last = i;
      continue;
    }
    const needs = open.map(i => stageFor(m, i, sk[i] + 1)).filter(r => r > stage);
    if (needs.length) { rel(Math.max(levelFor(Math.min(...needs)), lv)); continue; }
    break; // only a combined-level shortage is left; comboShort reports it
  }
  if (g.lv && (lv < g.lv || (lv === g.lv && !adv && g.adv))) rel(g.lv, g.adv);
  return steps;
}

const costOf = steps => ({
  affinity: sum(steps.map(s => s.affinity)), emblems: sum(steps.map(s => s.emblems)),
  manuscripts: sum(steps.map(s => s.manuscripts)), xp: sum(steps.map(s => s.xp))
});

// Set a skill goal and lift the relationship goal if that level needs a higher stage
function setSkillGoal(m, p, i, level) {
  p.skGoal[i] = level;
  const need = Math.max(stageFor(m, i, level), 0), g = goalOf(m, p);
  if (level > g.now[i] && need > g.stage) { p.goal = levelFor(need); p.goalAdv = true; }
}
// Set a relationship goal and lower any skill goal it no longer allows
function setGoal(m, p, level, adv = true) {
  p.goal = level; p.goalAdv = adv;
  const stage = goalOf(m, p).stage;
  p.skGoal = p.skGoal.map((s, i) => { while (s > 0 && stageFor(m, i, s) > stage) s--; return s; });
}
// Raise the cheapest other skills until the fourth skill's goal is allowed
function fixCombo(m, p) {
  while (comboShort(m, p) > 0) {
    const g = goalOf(m, p);
    const pick = [0, 1, 2].filter(i => g.sk[i] < m.skills[i].man.length)
      .sort((a, b) => stageFor(m, a, g.sk[a] + 1) - stageFor(m, b, g.sk[b] + 1) || m.skills[a].man[g.sk[a]] - m.skills[b].man[g.sk[b]])[0];
    if (pick === undefined) return;
    setSkillGoal(m, p, pick, g.sk[pick] + 1);
  }
}

// Walk the steps in order, spending stock. A master's own emblems go before general ones.
function budget(steps, stock, own) {
  const left = { affinity: sum(GIFTS.map(([k, v]) => stock[k] * v)), manuscripts: stock.manuscripts, emblems: stock.emblems };
  const mine = { ...own };
  const take = (o, k, n) => { const t = Math.min(o[k] || 0, n); o[k] = (o[k] || 0) - t; return n - t; };
  return steps.map(s => ({
    ...s,
    short: {
      affinity: take(left, "affinity", s.affinity),
      emblems: take(left, "emblems", take(mine, s.id, s.emblems)),
      manuscripts: take(left, "manuscripts", s.manuscripts)
    }
  }));
}

// Raising a skill uses up the XP for those levels and keeps the rest
function levelUp(m, p, i, from, to) {
  p.xp[i] = Math.max(0, p.xp[i] - xpBetween(m, i, from, to));
  p.sk[i] = to;
}

// Mark a step done: move the master on and remove what it cost from the stock
function finishStep(m, p, stock, s) {
  if (s.kind === "rel") { if (s.to > p.lv) p.prog = 0; p.lv = s.to; p.adv = s.toAdv; }
  else levelUp(m, p, s.skill, s.from, s.to);
  const own = Math.min(p.em, s.emblems);
  p.em -= own;
  stock.emblems = Math.max(0, stock.emblems - (s.emblems - own));
  stock.manuscripts = Math.max(0, stock.manuscripts - s.manuscripts);
  let a = s.affinity;
  GIFTS.forEach(([k, v]) => { const n = Math.min(stock[k], Math.floor(a / v)); stock[k] -= n; a -= n * v; });
  // Whatever is left is smaller than the next gift up, so open the smallest gift that covers it
  if (a > 0) { const g = GIFTS.slice().reverse().find(([k, v]) => stock[k] > 0 && v >= a); if (g) stock[g[0]]--; }
}

if (typeof module !== "undefined") module.exports = { xpBetween, xpLeft, levelUp, STAGES, GIFTS, blankMaster, blankStock, stageOf, levelFor, stageFor, comboFor, goalOf, comboShort, stepsFor, costOf, setSkillGoal, setGoal, fixCombo, budget, finishStep, statAt, skillNow, emblemsBetween, affinityBetween };
