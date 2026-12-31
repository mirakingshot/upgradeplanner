// The living meadow on the home banner. Click a dandelion (or wait for a breeze) and its seeds blow away, then it grows back.
// Art: images/dandelion.webp has 9 frames from full to bare, images/seed.webp has 11 frames of a tumbling seed. Styles are in style.css under "meadow".
(() => {
  const root = document.querySelector(".welcome"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  // The last two numbers are left % and size on phones, where the page covers the bottom of the painting.
  // [left %, size, sway seconds, sway delay] for the dandelions you can blow; clumps are [picture, left %, size, seconds, delay]
  const PLANTS = [[22.5, 1, 5.2, -1, 38.5, 1.05], [44, .86, 4.6, -3, 48.5, 1.3], [53, 1.12, 5.8, -2, 60, 1.12], [66, .8, 4.9, -4, 70, .98]];
  const CLUMPS = [["clump1", 1, .8, 6.4, -2, 5, .8], ["clump3", 78, 1, 7, -4, 79, 1]];
  const FRAMES = 9, R = (a, b) => a + Math.random() * (b - a), wait = ms => new Promise(r => setTimeout(r, ms));
  const field = document.createElement("div");
  field.className = "meadow"; field.setAttribute("aria-hidden", "true");
  field.innerHTML = CLUMPS.map(([pic, x, s, t, d, mx, ms]) => `<img class="clump" src="images/${pic}.webp" alt="" style="--x:${x}%;--s:${s};--t:${t}s;--d:${d}s;--mx:${mx}%;--ms:${ms}">`).join("")
    + PLANTS.map(([x, s, t, d, mx, ms]) => `<span class="puff" style="--x:${x}%;--s:${s};--t:${t}s;--d:${d}s;--mx:${mx}%;--ms:${ms}"><i></i></span>`).join("");
  root.append(field);
  const puffs = [...field.querySelectorAll(".puff")];
  const show = (p, f) => { p.firstChild.style.backgroundPositionX = `${f / (FRAMES - 1) * 100}%`; };

  function seed(p) {
    const box = field.getBoundingClientRect(), at = p.getBoundingClientRect(), w = box.width, el = document.createElement("span");
    el.className = "fly"; el.innerHTML = "<i></i>";
    el.style.left = `${at.left - box.left + at.width * R(.35, .7)}px`; el.style.top = `${at.top - box.top + at.height * R(.05, .35)}px`;
    el.firstChild.style.animationDuration = `${R(1.1, 1.9)}s`;
    field.append(el);
    const dx = w * R(.12, .66), up = box.height * R(.2, .95), size = R(.75, 1.15), turn = R(-25, 40);
    el.animate([
      { transform: `translate(-50%, -50%) scale(${size * .5})`, opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * .1}px), calc(-50% - ${up * .22}px)) rotate(${turn * .3}deg) scale(${size})`, opacity: 1, offset: .1 },
      { transform: `translate(calc(-50% + ${dx * .45}px), calc(-50% - ${up * .42}px)) rotate(${turn}deg) scale(${size})`, offset: .42 },
      { transform: `translate(calc(-50% + ${dx * .75}px), calc(-50% - ${up * .82}px)) rotate(${turn * -.2}deg) scale(${size})`, opacity: 1, offset: .78 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% - ${up}px)) rotate(${turn * .6}deg) scale(${size * .8})`, opacity: 0 }
    ], { duration: R(4200, 8000), delay: R(0, 350), fill: "backwards", easing: "cubic-bezier(.3, .55, .55, 1)" }).finished.then(() => el.remove(), () => el.remove());
  }

  async function blow(p) {
    if (p.dataset.busy || calm.matches) return;
    p.dataset.busy = 1;
    p.animate([{ transform: "none" }, { transform: "rotate(-4deg)", offset: .1 }, { transform: "rotate(11deg)", offset: .4 }, { transform: "rotate(8deg)", offset: .65 }, { transform: "rotate(-3deg)", offset: .86 }, { transform: "none" }], { duration: 1700, easing: "ease-in-out" });
    await wait(170);
    for (let f = 1; f < FRAMES; f++) {
      show(p, f);
      for (let n = f > 1 && f < 8 ? 2 : 0; n--;) seed(p);
      await wait(f < 3 ? 80 : 125);
    }
    await wait(R(5000, 8000));
    // Grow back: the bare stem dips, then springs up with a full head
    const from = { transform: "none" }, dip = { transform: "scale(1.04, .8)" };
    const down = p.animate([from, dip], { duration: 240, easing: "ease-in", fill: "forwards" });
    await down.finished;
    show(p, 0);
    const spring = p.animate([dip, { transform: "scale(.97, 1.07)", offset: .45 }, { transform: "scale(1.01, .98)", offset: .75 }, from], { duration: 650, easing: "ease-out" });
    down.cancel();
    await spring.finished;
    delete p.dataset.busy;
  }

  puffs.forEach(p => p.addEventListener("click", () => blow(p)));
  // A breeze takes one now and then, while the banner is on screen
  let seen = true;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(root);
  (async () => {
    await wait(2500);
    for (;;) {
      const free = puffs.filter(p => !p.dataset.busy);
      if (seen && !document.hidden && free.length) blow(free[Math.floor(Math.random() * free.length)]);
      await wait(R(9000, 15000));
    }
  })();
})();
