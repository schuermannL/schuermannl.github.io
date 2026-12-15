// Story explainer: 24 dots (6 per experimental group) travel through the survey as the reader scrolls.
// Stops: people -> their group's text card -> the shared questions -> four groups compared side by side.
(function () {
  const xp = document.querySelector(".xp");
  if (!xp) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const src = [...xp.querySelectorAll(".xp-dots i")];
  const cards = ["control", "demo", "blockade", "art"].map(k => xp.querySelector(".xp-" + k));
    const end = xp.querySelector(".xp-end");
  const mid = xp.querySelector(".xp-mid");
  if (!src.length || cards.some(c => !c) || !end || !mid) return;

  // group of dot i follows the colour pattern in the CSS (4n+1 control, 4n+2 demo, 4n+3 blockade, 4n art)
  const groupOf = i => i % 4;
  const layer = document.createElement("div");
  layer.className = "xp-layer";
  xp.appendChild(layer);
  const dots = src.map((s, i) => {
    const d = document.createElement("i");
    d.className = "xp-dot g" + groupOf(i);
    layer.appendChild(d);
    return d;
  });
  xp.classList.add("xp-live");

  let stops = [];
  const rel = (el) => { const a = el.getBoundingClientRect(), b = xp.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };
  // deterministic shuffle so the groups mix when everyone answers the same questions
  const jit = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

  function measure() {
    const S = 10, G = 15;
    const A = src.map(s => { const r = rel(s); return [r.x, r.y]; });
    const B = dots.map((_, i) => {
      const r = rel(cards[groupOf(i)]), n = Math.floor(i / 4);
      return [r.x + r.w - 12 - S - (n % 3) * G, r.y + 12 + Math.floor(n / 3) * G];
    });
    // everyone together, mixed, right above the shared questions
    const m = rel(mid), order = dots.map((_, i) => i).sort((a, b) => jit(a, 3) - jit(b, 3));
    const C = [];
    order.forEach((i, pos) => { C[i] = [m.x + m.w / 2 - 6 * G + (pos % 12) * G, m.y + Math.floor(pos / 12) * G]; });
    const e = rel(end), slot = e.w / 4;
    const D = dots.map((_, i) => {
      const g = groupOf(i), n = Math.floor(i / 4);
      return [e.x + slot * g + slot / 2 - G + (n % 3) * G - S / 2, e.y + 4 + Math.floor(n / 3) * G];
    });
    stops = [A, B, C, D];
  }

  const at = [0.0, 0.33, 0.62, 0.86];          // scroll progress where each stop is reached
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  let ticking = false;

  function frame() {
    ticking = false;
    if (!stops.length) return;
    const r = xp.getBoundingClientRect(), vh = window.innerHeight;
    let p = (vh * 0.55 - r.top) / Math.max(1, r.height);
    if (reduce) p = at[1];
    p = Math.min(1, Math.max(0, p));
    let k = 0;
    while (k < at.length - 2 && p > at[k + 1]) k++;
    const t = ease(Math.min(1, Math.max(0, (p - at[k]) / (at[k + 1] - at[k]))));
    dots.forEach((d, i) => {
      const a = stops[k][i], b = stops[k + 1][i];
      d.style.transform = `translate(${a[0] + (b[0] - a[0]) * t}px, ${a[1] + (b[1] - a[1]) * t}px)`;
    });
  }
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  const remeasure = () => { measure(); request(); };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  window.addEventListener("load", remeasure);
  remeasure();
})();
