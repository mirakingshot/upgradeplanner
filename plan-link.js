// The save link: a whole plan packed into the part of the address after #, which browsers never send to the site.
// It looks like masters.html#plan=1.s-...roman-...b-...t-...check. Numbers are in base 36 to keep it short,
// and only letters, digits, dots, dashes and = are used, so chat apps keep the link in one piece.
const PlanLink = (() => {
  const STOCK_KEYS = ["manuscripts", "emblems", "spices", "goblets", "horns", "speedups"], LUCK = ["av", "sh", "mn"], FILL = ["tc", "tr", "ch"];
  const b36 = n => Math.max(0, Math.floor(Number(n)) || 0).toString(36), un = s => /^[0-9a-z]{1,9}$/.test(s) ? parseInt(s, 36) : NaN;
  const digits = a => a.map(b36).join(""), undigits = (s, n) => s.length === n ? [...s].map(un) : [NaN];
  // Catches a link that was cut short or changed on the way
  const check = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 1679616; return h.toString(36).padStart(4, "0"); };
  const levels = a => Array.isArray(a) && a.length === 8 && a.every(x => Number.isInteger(x) && x >= 0 && x <= 15);

  const master = (id, p) => [id, b36(p.lv), b36(p.prog), b36(p.em), b36(p.goal), (p.adv ? 1 : 0) + (p.goalAdv ? 2 : 0), digits(p.sk) + digits(p.skGoal), ...p.xp.map(b36)].join("-");
  // state: the masters plan. goal and today: what Plan Ahead and Use Today saved, if anything
  function pack(state, goal, today) {
    const parts = ["1", ["s", ...STOCK_KEYS.map(k => b36(state.stock[k]))].join("-")];
    for (const id of state.order) { const s = master(id, state.masters[id]); if (s !== master(id, blankMaster())) parts.push(s); }
    if (goal && levels(goal.cur) && levels(goal.goal)) parts.push(["b", digits(goal.cur), digits(goal.goal), b36(goal.tg), b36(goal.tt), Math.max(0, LUCK.indexOf(goal.mode)), b36(goal.pd), /^\d{4}-\d\d-\d\d$/.test(goal.end) ? goal.end.replace(/-/g, "") : "0"].join("-"));
    if (today && levels(today.cur) && levels(today.goal)) parts.push(["t", digits(today.cur), digits(today.goal), b36(today.tg), b36(today.tt), FILL.indexOf(today.fill) + 1].join("-"));
    const body = parts.join(".");
    return `${body}.${check(body)}`;
  }
  // Gives { plan, goal, today } ready to store, or null if the link is not complete
  function unpack(text) {
    const cut = text.lastIndexOf("."), body = text.slice(0, cut);
    if (cut < 0 || check(body) !== text.slice(cut + 1)) return null;
    const [version, ...parts] = body.split(".");
    if (version !== "1") return null;
    const out = { plan: { stock: {}, masters: {}, order: [] }, goal: null, today: null };
    for (const part of parts) {
      const [id, ...f] = part.split("-"), all = [];
      const num = s => { const n = un(s ?? ""); all.push(n); return n; }, list = (s, n) => { const a = undigits(s ?? "", n); all.push(...a); return a; };
      if (id === "s") STOCK_KEYS.forEach((k, i) => { out.plan.stock[k] = num(f[i]); });
      else if (id === "b") {
        out.goal = { cur: list(f[0], 8), goal: list(f[1], 8), tg: num(f[2]), tt: num(f[3]), mode: LUCK[num(f[4])], pd: num(f[5]), end: /^\d{8}$/.test(f[6]) ? f[6].replace(/(....)(..)(..)/, "$1-$2-$3") : null };
        if (!levels(out.goal.cur) || !levels(out.goal.goal)) return null;
      } else if (id === "t") {
        out.today = { cur: list(f[0], 8), goal: list(f[1], 8), tg: num(f[2]), tt: num(f[3]), fill: FILL[num(f[4]) - 1] || null };
        if (!levels(out.today.cur) || !levels(out.today.goal)) return null;
      } else if (MASTERS.some(m => m.id === id)) {
        const p = { lv: num(f[0]), prog: num(f[1]), em: num(f[2]), goal: num(f[3]) }, flags = num(f[4]), sk = list(f[5], 8);
        out.plan.masters[id] = { ...p, adv: !!(flags & 1), goalAdv: !!(flags & 2), sk: sk.slice(0, 4), skGoal: sk.slice(4), xp: [6, 7, 8, 9].map(i => num(f[i])) };
        out.plan.order.push(id);
      }
      if (all.some(Number.isNaN)) return null;
    }
    return out;
  }
  return { pack, unpack };
})();
if (typeof module !== "undefined") module.exports = PlanLink;
