// The living parts of the home banner, drawn over the painting in its own 1670 x 942 coordinates:
// Cassia blinks, the castle windows light up and its flags wave, a star shoots by now and then.
// Tap Cassia for a level up, or the tree for falling leaves and a sleepy owl. Styles are in style.css under "living banner".
(() => {
  const root = document.querySelector(".welcome");
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), phone = matchMedia("(max-width: 640px)");
  const R = (a, b) => a + Math.random() * (b - a), NS = "http://www.w3.org/2000/svg", PLUM = "#4a2440";
  const star = (s, c) => `<path d="M0-22C2-6 6-2 22 0 6 2 2 6 0 22-2 6-6 2-22 0-6-2-2-6 0-22Z" fill="${c}" transform="scale(${s})"/>`;
  // castle windows [x, y, size]
  const WIN = [[1413.3,479,1],[1422.7,480,1],[1426.7,480,1],[1502,483.3,1],[1506.7,483.3,1],[1504,493.3,1],[1525.7,507.7,1],[1534.3,508.3,1],[1542.3,508.3,1],[1547.3,509.3,1],[1612.7,494.3,1],[1617,494.3,1],[1452.3,526.7,1],[1458.3,526,1],[1465,526,1],[1575,534.3,1],[1581,534.3,1],[1577.7,542,1],[1316.7,525.3,1],[1325,526,1],[1234,573.3,1],[1253.3,572.7,1],[1385.7,564,1],[1400,564.3,1],[1407.3,564.3,1],[1420,564.3,1],[1433.3,565,1],[1342.7,580.7,1],[1351.7,580,1],[1361.3,609,1.3],[1368.3,609,1.3],[1365.7,622.7,1.3],[1466.7,609,1.3],[1651.7,607.3,1.3],[1656.7,626.7,1.3]];
  const FLAGS = [[1554,390.5,1.12,0],[1421.5,437,.8,-.5],[1322.5,489,.58,-.9],[1247.5,524,.56,-.3],[1612,456,.58,-1.1],[902.5,566,.72,-.7],[1097.5,552.5,.72,-.2]];
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "fx"); svg.setAttribute("viewBox", "0 0 1670 942"); svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `<defs>
    <radialGradient id="fxWarm"><stop offset="0" stop-color="#ffdf8a" stop-opacity=".85"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>
    <linearGradient id="fxRing" gradientUnits="userSpaceOnUse" x1="-215" x2="215" y1="0" y2="0"><stop offset="0" stop-color="#ffe59a" stop-opacity="0"/><stop offset=".25" stop-color="#ffd25e"/><stop offset=".5" stop-color="#fffbe2"/><stop offset=".75" stop-color="#ffd25e"/><stop offset="1" stop-color="#ffe59a" stop-opacity="0"/></linearGradient>
    <radialGradient id="fxAura"><stop offset="0" stop-color="#ffe08a" stop-opacity=".5"/><stop offset=".55" stop-color="#ffdc86" stop-opacity=".24"/><stop offset="1" stop-color="#ffdc86" stop-opacity="0"/></radialGradient>
    <linearGradient id="fxTail" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cdbbff" stop-opacity="0"/></linearGradient>
    <clipPath id="fxPerch"><path d="M600-60H900V150H795L786 122 772 109 750 100 728 103 719 117 704 122 690 126 675 150H600Z"/></clipPath></defs>
    <g><g class="fx-lids"><path fill="#fdbfa5" stroke="#fdbfa5" stroke-width="3" stroke-linejoin="round" d="M473 356.5H497L503 370Q505 386 492 386 481 385 477 372ZM550.5 332 564 325.5 571.5 345Q573 357 564.5 357 557 356 554.5 346Z"/><path d="M478 368q11 8 22 1M554 343q8 6 16-2" fill="none" stroke="#4c2330" stroke-width="5.5" stroke-linecap="round"/></g></g>
    <g class="fx-joy"><path fill="#fdbfa5" stroke="#fdbfa5" stroke-width="3" stroke-linejoin="round" d="M473 356.5H497L503 370Q505 386 492 386 481 385 477 372ZM550.5 332 564 325.5 571.5 345Q573 357 564.5 357 557 356 554.5 346Z"/><path fill="#fdc0a7" stroke="#fdc0a7" stroke-width="3" stroke-linejoin="round" d="M454.5 345Q455 342 460 342H492Q499 343 498 358H459Q454 357 454.5 345ZM563 309.5 569 310 570.5 316 567 328 552 336 547.5 331 548.5 323 558 317Z"/><path d="M476 371q12-17 24-2M554 346q7-15 16-3" fill="none" stroke="#4c2330" stroke-width="6.5" stroke-linecap="round"/><g fill="#ff8b85" opacity=".55"><ellipse cx="461" cy="394" rx="21" ry="14"/><ellipse cx="581" cy="357" rx="11" ry="12"/></g></g>
    <g>${WIN.map(([x, y, s], i) => `<g class="fx-win" style="--d:${(.3 + i * 2.37 % 5.2).toFixed(2)}s;--t:${(1.6 + i * .7 % 1.9).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="${20 * s}" fill="url(#fxWarm)"/><rect x="${x - 3.2 * s}" y="${y - 4.8 * s}" width="${6.4 * s}" height="${9.6 * s}" rx="1.8" fill="#ffec9e" stroke="#b5603f" stroke-width="1"/></g>`).join("")}
      <g class="fx-win" style="--d:1s;--t:2.6s"><circle cx="1542.3" cy="476" r="38" fill="url(#fxWarm)"/><path d="M1538 486v-14a4.3 5 0 0 1 8.6 0v14Z" fill="#ffe08c"/></g>
      <g class="fx-win" style="--d:.2s;--t:3s"><path d="M1395.5 688V640a17.5 17.5 0 0 1 35 0V688Z" fill="#ffc765" opacity=".62"/><ellipse cx="1413" cy="672" rx="42" ry="36" fill="url(#fxWarm)"/></g>
      ${FLAGS.map(([x, y, s, d]) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="fx-flag" style="--d:${d}s" d="M0-12C12-18 20-7 37-11L31-1 37 9C20 13 12 4 0 10Z" fill="#e2566a" stroke="#7d2f52" stroke-width="2.6" stroke-linejoin="round"/></g>`).join("")}</g>
    <g><g transform="translate(1345 -18)"><g class="fx-shoot"><path d="M0 0 170-72 4 9Z" fill="url(#fxTail)"/>${star(.7, "#fff")}</g></g></g>
    <g class="fx-play"></g><g class="fx-sign"></g>
    <path class="fx-hit" data-tap="level" d="M225 300Q250 155 400 150 620 165 640 330L610 440 665 600 640 870H400L430 690 300 560Z"/><path class="fx-hit" data-tap="tree" d="M0-10H940V110L790 190H690L640 130 380 130 210 190 90 260 0 400Z"/>`;
  root.querySelector("img").after(svg);
  const stage = svg.querySelector(".fx-play");
  const mk = (h, p) => { const g = document.createElementNS(NS, "g"); g.innerHTML = h; p.append(g); return g; };
  // Adds a piece at a spot, plays it once and takes it away
  const fly = (h, x, y, k, o, into = stage) => { const spot = mk("", into), n = mk(h, spot); spot.setAttribute("transform", `translate(${x} ${y})`); n.animate(k, { fill: "both", ...o }).onfinish = () => spot.remove(); };
  const layer = (attr, v, ms) => { const g = mk("", stage); g.setAttribute(attr, v); setTimeout(() => g.remove(), ms); return g; };
  let joy;
  const play = {
    level() {
      clearTimeout(joy); svg.classList.add("happy"); joy = setTimeout(() => svg.classList.remove("happy"), 2600);
      const big = phone.matches ? 1.9 : 1;
      if (!calm.matches) {
        fly(`<ellipse cy="-330" rx="300" ry="470" fill="url(#fxAura)"/><ellipse cy="-6" rx="250" ry="62" fill="url(#fxAura)"/>`, 485, 850, [{ opacity: 0, transform: "scale(.7, .3)" }, { opacity: 1, transform: "none", offset: .25 }, { opacity: 1, offset: .6 }, { opacity: 0, transform: "scale(.85, 1.05)" }], { duration: 2000, easing: "ease-out" });
        for (let i = 0; i < 3; i++) fly(`<path d="M-215 0A215 52 0 0 0 215 0" fill="none" stroke="url(#fxRing)" stroke-width="30" opacity=".4"/><path d="M-215 0A215 52 0 0 0 215 0" fill="none" stroke="url(#fxRing)" stroke-width="11" stroke-linecap="round"/>`, 485, 835, [{ transform: "translateY(0) scale(.6)", opacity: 0 }, { transform: "translateY(-60px) scale(1)", opacity: 1, offset: .15 }, { transform: "translateY(-520px) scale(.95)", opacity: 1, offset: .75 }, { transform: "translateY(-680px) scale(.7)", opacity: 0 }], { duration: 1500, delay: i * 260, easing: "cubic-bezier(.35,.1,.4,1)" });
        for (let i = 0; i < 20; i++) fly(i % 4 ? star(R(.5, 1.1), ["#fff6cf", "#ffd76a", "#ffc0d8"][i % 3]) : `<path d="M-15 8 0-8 15 8M-15 24 0 8 15 24" fill="none" stroke="#ffe08a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, 485 + R(-230, 230), R(560, 850), [{ transform: "translateY(40px) scale(0)", opacity: 0 }, { transform: "translateY(-30px) scale(1)", opacity: 1, offset: .25 }, { transform: `translate(${R(-20, 20)}px, ${R(-380, -230)}px) scale(.4)`, opacity: 0 }], { duration: R(1100, 1900), delay: R(0, 800), easing: "ease-out" });
      }
      fly(`<g transform="scale(${big})"><rect x="-122" y="-36" width="244" height="72" rx="36" fill="#3a2152"/><rect x="-116" y="-30" width="232" height="60" rx="30" fill="#583873" stroke="#e9b673" stroke-width="3.5"/><text y="12.5" text-anchor="middle" font-family="Outfit, sans-serif" font-weight="700" font-size="37" fill="#ffe3ae">Level up!</text></g>`, phone.matches ? 590 : 480, phone.matches ? 90 : 100,
        [{ transform: "translateY(50px) scale(0)", opacity: 0 }, { transform: "translateY(-6px) scale(1.14)", opacity: 1, offset: .14 }, { transform: "scale(.97)", offset: .21 }, { transform: "none", opacity: 1, offset: .28 }, { transform: "translateY(-5px)", opacity: 1, offset: .86 }, { transform: "translateY(-34px) scale(.9)", opacity: 0 }], { duration: 2500, delay: 350 }, svg.querySelector(".fx-sign"));
    },
    tree() {
      if (calm.matches) return;
      for (let i = 0; i < 20; i++) fly(`<path d="M0-15C15-8 15 10 0 17-15 10-15-8 0-15ZM0-9V24" fill="${["#d9a24e", "#b9905a", "#efbe69"][i % 3]}" stroke="${PLUM}" stroke-width="2.6" stroke-linecap="round"/>`, R(40, 900), R(10, 110), [{ transform: "none", opacity: 0 }, { opacity: 1, offset: .08 }, { transform: `translate(${R(30, 90)}px, 260px) rotate(${R(-160, 160)}deg)`, offset: .5 }, { opacity: 1, offset: .85 }, { transform: `translate(${R(40, 190)}px, ${R(520, 720)}px) rotate(${R(-360, 360)}deg)`, opacity: 0 }], { duration: R(2600, 4200), delay: R(0, 600), easing: "ease-in-out" });
      const perch = layer("clip-path", "url(#fxPerch)", 4700), s = phone.matches ? 1.2 : 1;
      fly(`<g transform="scale(${s})" stroke="${PLUM}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"><path d="M-37-30-34-62-15-50H15L34-62 37-30Q44 0 36 50H-36Q-44 0-37-30Z" fill="#a9855f"/><path d="M-22 4Q0-8 22 4L24 50H-24Z" fill="#f2dcb4" stroke="none"/><path d="M-12 14q4 5 8 0M4 14q4 5 8 0M-4 25q4 5 8 0" fill="none" stroke="#b98f63" stroke-width="2.6"/><circle cx="-16" cy="-24" r="18" fill="#f8e7c6"/><circle cx="16" cy="-24" r="18" fill="#f8e7c6"/><g class="e" stroke="none" fill="#3a1f33"><circle cx="-14" cy="-23" r="9"/><circle cx="14" cy="-23" r="9"/><g fill="#fff"><circle cx="-11" cy="-26.5" r="3"/><circle cx="17" cy="-26.5" r="3"/></g></g><g class="l" opacity="0"><circle cx="-15" cy="-23.5" r="13" fill="#f8e7c6" stroke="none"/><circle cx="15" cy="-23.5" r="13" fill="#f8e7c6" stroke="none"/><path d="M-23-23q8 7 16 0M7-23q8 7 16 0" fill="none"/></g><path d="M-5-15H5L0-5Z" fill="#f0a24a" stroke-width="2.6"/></g>`, 737, 96,
        [{ transform: "translateY(110px)" }, { transform: "translateY(38px)", offset: .12 }, { transform: "translateY(38px)", offset: .24 }, { transform: "translateY(-8px)", offset: .31 }, { transform: "none", offset: .35 }, { transform: "rotate(-9deg)", offset: .5 }, { transform: "rotate(9deg)", offset: .64 }, { transform: "none", offset: .74 }, { transform: "translateY(-4px)", offset: .84 }, { transform: "translateY(110px)", offset: .93 }, { transform: "translateY(110px)" }], { duration: 4400, easing: "ease-in-out" }, perch);
      const lids = perch.querySelector(".l"); lids.animate([{ opacity: 1 }, { opacity: 1, offset: .2 }, { opacity: 0, offset: .21 }, { opacity: 0, offset: .42 }, { opacity: 1, offset: .43 }, { opacity: 1, offset: .46 }, { opacity: 0, offset: .47 }, { opacity: 0, offset: .76 }, { opacity: 1, offset: .77 }, { opacity: 1 }], { duration: 4400, fill: "both" });
    }
  };
  const WAIT = { level: 2900, tree: 4700 }, next = {};
  const tap = k => { const now = performance.now(); if (now < (next[k] || 0)) return; next[k] = now + WAIT[k]; play[k](); };
  svg.addEventListener("click", e => { const k = e.target.dataset.tap; if (k) tap(k); });
})();
