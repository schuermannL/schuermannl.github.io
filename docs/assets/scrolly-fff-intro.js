// Intro animation for the Fridays for Future story (EN + DE): where MPs speak.
// Left: online communication (Facebook feed), right: parliament (Bundestag hemicycle),
// bottom: local protest asking for attention. Plain SVG + CSS, no libraries.
// Steps are <div class="step" data-step="mps|online|parl|both|ask"> inside .scrolly.fff-intro;
// the step name is written to data-state on the svg and styles.css does the rest.
(function () {
  const root = document.querySelector(".scrolly.fff-intro");
  if (!root) return;
  const de = document.documentElement.lang === "de";
  const T = de ? {
    online: "Online", parl: "Bundestag", mps: "Abgeordnete",
    capOnline: ["spricht mit", "Bürger*innen"], capParl: ["debattiert mit", "anderen Parteien"],
    protest: "Protest im Wahlkreis", label: "Abgeordnete sprechen online und im Bundestag. Protest im Wahlkreis fragt nach ihrer Aufmerksamkeit."
  } : {
    online: "Online", parl: "Parliament", mps: "Members of parliament",
    capOnline: ["talks to", "citizens"], capParl: ["debates the", "other parties"],
    protest: "Protest in the district", label: "MPs speak online and in parliament. Local protest asks for their attention."
  };
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const text = (x, y, s, cls, parent) => { const t = el("text", { x, y, class: cls }, parent); t.textContent = s; return t; };
  const person = (x, y, cls, parent) => {
    const g = el("g", { class: cls, transform: "translate(" + x + "," + y + ")" }, parent);
    el("circle", { cx: 0, cy: -9, r: 5 }, g);
    el("path", { d: "M-7,6 v-4 a7,7 0 0 1 14,0 v4 z" }, g);
    return g;
  };

  const box = root.querySelector("#fff-intro-chart");
  const svg = el("svg", { viewBox: "0 0 560 352", role: "img", "aria-label": T.label, "data-state": "mps" }, box);

  // Centre: members of parliament
  const mid = el("g", { class: "fi-mps" }, svg);
  text(280, 58, T.mps, "fi-title", mid);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) person(241 + c * 26, 98 + r * 30, "fi-mp", mid);

  // Left: phone with a feed of posts
  const left = el("g", { class: "fi-online" }, svg);
  text(95, 26, T.online, "fi-title", left);
  el("rect", { x: 40, y: 38, width: 110, height: 212, rx: 16, class: "fi-device" }, left);
  el("rect", { x: 80, y: 45, width: 30, height: 4, rx: 2, class: "fi-notch" }, left);
  for (let i = 0; i < 4; i++) {
    const g = el("g", { class: "fi-post fi-post-" + i }, left);
    const y = 60 + i * 46;
    el("rect", { x: 49, y, width: 92, height: 38, rx: 5, class: "fi-card" }, g);
    el("circle", { cx: 60, cy: y + 11, r: 6, class: "fi-avatar" }, g);
    el("rect", { x: 71, y: y + 8, width: 40, height: 5, rx: 2, class: "fi-line" }, g);
    el("rect", { x: 56, y: y + 23, width: 76, height: 4, rx: 2, class: "fi-line fi-light" }, g);
    el("rect", { x: 56, y: y + 30, width: 54, height: 4, rx: 2, class: "fi-line fi-light" }, g);
  }
  text(95, 274, T.capOnline[0], "fi-cap", left);
  text(95, 292, T.capOnline[1], "fi-cap", left);

  // Right: hemicycle of the Bundestag
  const right = el("g", { class: "fi-parl" }, svg);
  text(458, 26, T.parl, "fi-title", right);
  const cx = 458, cy = 205;
  [[44, 9], [61, 12], [78, 15], [95, 18]].forEach(([rad, n], ring) => {
    for (let i = 0; i < n; i++) {
      const a = Math.PI - (i + 0.5) * Math.PI / n;
      el("circle", { cx: (cx + rad * Math.cos(a)).toFixed(1), cy: (cy - rad * Math.sin(a)).toFixed(1), r: 4,
        class: "fi-seat", style: "--d:" + ((i / n) * 1.6 + ring * 0.12).toFixed(2) + "s" }, right);
    }
  });
  el("rect", { x: cx - 10, y: cy - 16, width: 20, height: 16, rx: 2, class: "fi-lectern" }, right);
  el("line", { x1: cx - 100, y1: cy + 6, x2: cx + 100, y2: cy + 6, class: "fi-floor" }, right);
  text(458, 274, T.capParl[0], "fi-cap", right);
  text(458, 292, T.capParl[1], "fi-cap", right);

  // Messages flying from the MPs to both channels
  const fly = el("g", { class: "fi-fly" }, svg);
  for (let i = 0; i < 3; i++) {
    el("circle", { cx: 236, cy: 120 + i * 18, r: 4, class: "fi-msg fi-msg-l", style: "--d:" + (i * 0.6) + "s" }, fly);
    el("circle", { cx: 324, cy: 120 + i * 18, r: 4, class: "fi-msg fi-msg-r", style: "--d:" + (i * 0.6) + "s" }, fly);
  }

  // Bottom: protest in the district, asking upwards
  const ask = el("g", { class: "fi-ask" }, svg);
  el("path", { d: "M280,272 V196", class: "fi-arrow" }, ask);
  el("path", { d: "M273,205 L280,194 L287,205", class: "fi-arrow-head" }, ask);
  text(303, 240, "?", "fi-q", ask);
  for (let i = 0; i < 6; i++) {
    const x = 210 + i * 28, y = 316;
    const g = el("g", { class: "fi-citizen", style: "--d:" + (i * 0.15) + "s" }, ask);
    person(x, y, "fi-person", g);
    if (i % 2 === 1) {
      el("line", { x1: x + 7, y1: y - 2, x2: x + 7, y2: y - 26, class: "fi-stick" }, g);
      el("rect", { x: x - 1, y: y - 36, width: 16, height: 11, rx: 1.5, class: "fi-sign" }, g);
    }
  }
  text(280, 347, T.protest, "fi-cap fi-cap-ask", ask);

  const steps = root.querySelectorAll(".step");
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        steps.forEach(s => s.classList.toggle("is-active", s === e.target));
        svg.setAttribute("data-state", e.target.dataset.step);
      }
    });
  }, { rootMargin: "-60% 0px -30% 0px" });
  steps.forEach(s => io.observe(s));
})();
