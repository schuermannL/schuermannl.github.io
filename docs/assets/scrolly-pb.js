// Scrollytelling chart for the story "Do road blockades hurt the climate cause?" (EN + DE).
// Mirrors Fig. 4/5 of Saldivia Gonzatti, Schürmann, Hunger & Hutter (2026, Political Behavior):
// mean agreement (0-100) per experimental condition, with confidence intervals.
// Data: data/pb2026_effects.csv with columns
//   outcome, condition, wave, group, mean, lower, upper
//   outcome:   legitimacy | sympathy | support | policy
//   condition: control | demonstration | art | blockade
//   wave:      2022 | 2023 | pooled     group: all | left | right
// Steps are <div class="step" data-step="..."> inside .scrolly; the chart sits in #pb-chart.
(function () {
  const root = document.querySelector(".scrolly[data-csv]");
  if (!root) return;
  const de = document.documentElement.lang === "de";
  const BURGUNDY = "#7A1F1F", ROSE = "#C4777A", GREY = "#8f8f8f", DARK = "#222";

  const T = de ? {
    legitimacy: "Legitimität des Protests", sympathy: "Sympathie für den Protest",
    support: "Unterstützung des Protests", policy: "Unterstützung für Klimapolitik",
    control: "Kontrollgruppe", demonstration: "Demonstration",
    art: "Essen auf Kunstwerk", blockade: "Straßenblockade",
    left: "Links", right: "Rechts",
    axis: "Zustimmung (0 = gar nicht, 100 = voll und ganz)",
    w2022: "Dez. 2022", w2023: "Dez. 2023",
    missing: "Hier erscheint die Grafik, sobald die Werte aus dem Paper eingetragen sind."
  } : {
    legitimacy: "Legitimacy of the protest", sympathy: "Sympathy for the protest",
    support: "Support for the protest", policy: "Climate policy preference",
    control: "Control group", demonstration: "Demonstration",
    art: "Food thrown at art", blockade: "Street blockade",
    left: "Left", right: "Right",
    axis: "Agreement (0 = none, 100 = full)",
    w2022: "Dec 2022", w2023: "Dec 2023",
    missing: "The chart appears here once the values from the paper are filled in."
  };
  const t = (s) => T[s] || s;
  const OUTCOMES = ["legitimacy", "sympathy", "support", "policy"];
  const COLOR = { control: DARK, demonstration: GREY, art: ROSE, blockade: BURGUNDY };

  // What each step shows
  const STEPS = {
    start:    { cond: ["control"] },
    demo:     { cond: ["control", "demonstration"] },
    confr:    { cond: ["control", "demonstration", "art", "blockade"] },
    ideology: { cond: ["demonstration", "blockade"], ideology: true },
    policy:   { cond: ["control", "demonstration", "art", "blockade"], focus: "policy" }
  };

  const chart = root.querySelector("#pb-chart");
  const legend = root.querySelector(".scrolly-legend");
  let data = null, current = "start", wave = "2022";

  function draw(stepName) {
    current = stepName;
    if (!data) return;
    const s = STEPS[stepName] || STEPS.start;
    let rows, key, keys;
    if (s.ideology) {
      rows = data.filter(d => d.wave === "pooled" && (d.group === "left" || d.group === "right") && s.cond.includes(d.condition));
      key = d => t(d.group) + " · " + t(d.condition);
      keys = ["left", "right"].flatMap(g => s.cond.map(c => t(g) + " · " + t(c)));
    } else {
      rows = data.filter(d => d.wave === wave && d.group === "all" && s.cond.includes(d.condition));
      key = d => t(d.condition);
      keys = ["control", "demonstration", "art", "blockade"].map(t);
    }
    const ctrl = s.ideology ? [] : data.filter(d => d.wave === wave && d.group === "all" && d.condition === "control");
    const op = d => (s.focus && d.outcome !== s.focus) ? 0.2 : 1;
    const w = chart.clientWidth || 600;
    const narrow = w < 520;
    const plot = Plot.plot({
      width: w, height: narrow ? 300 : 380,
      marginLeft: narrow ? 10 : 165, marginRight: 14, marginBottom: 40, marginTop: 6,
      style: { fontFamily: "Roboto, sans-serif", fontSize: "12px", color: DARK },
      x: { domain: [0, 100], ticks: [0, 25, 50, 75, 100], label: t("axis"), labelAnchor: "center", labelArrow: "none", grid: true },
      y: { domain: keys, axis: null, insetTop: narrow ? 16 : 4, insetBottom: 4 },
      fy: { domain: OUTCOMES, axis: narrow ? null : "left", tickFormat: t, label: null, padding: 0.18 },
      marks: [
        Plot.frame({ stroke: "#e6e6e6" }),
        // control mean as a dashed reference line in every row
        Plot.ruleX(ctrl, { fy: "outcome", x: "mean", stroke: DARK, strokeDasharray: "3,3", strokeOpacity: d => op(d) * 0.6 }),
        narrow ? Plot.text(OUTCOMES, { fy: d => d, text: t, frameAnchor: "top-right", dx: -4, dy: 3, fill: DARK, fontSize: 11 }) : null,
        Plot.ruleY(rows, { fy: "outcome", y: key, x1: "lower", x2: "upper", stroke: d => COLOR[d.condition], strokeWidth: 2, strokeOpacity: op }),
        Plot.dot(rows, { fy: "outcome", y: key, x: "mean", r: 5,
          fill: d => d.condition === "control" ? "#fff" : COLOR[d.condition],
          stroke: d => COLOR[d.condition], strokeWidth: 1.5, fillOpacity: op, strokeOpacity: op,
          symbol: d => s.ideology && d.group === "right" ? "square" : "circle",
          title: d => `${key(d)}: ${d.mean.toFixed(1)} (${d.lower.toFixed(1)}–${d.upper.toFixed(1)})` })
      ].filter(Boolean)
    });
    chart.replaceChildren(plot);
    drawLegend(s, rows);
  }

  // Legend is built once with all four groups in a fixed order; groups not yet shown keep their space
  // (invisible), so nothing jumps while scrolling. The year buttons stay in place too.
  const LEGEND_ORDER = ["control", "demonstration", "blockade", "art"];
  function buildLegend() {
    if (!legend) return;
    legend.innerHTML =
      `<span class="scrolly-chips">${LEGEND_ORDER.map(c =>
        `<span data-c="${c}"><i style="background:${c === "control" ? "#fff" : COLOR[c]};border:1.5px solid ${COLOR[c]}"></i>${t(c)}</span>`).join("")}</span>` +
      `<span class="scrolly-waves">${["2022", "2023"].map(v =>
        `<button type="button" data-wave="${v}" aria-pressed="${v === wave}">${t("w" + v)}</button>`).join("")}</span>`;
  }
  function drawLegend(s, rows) {
    if (!legend) return;
    if (!legend.querySelector(".scrolly-chips")) buildLegend();
    const seen = new Set(rows.map(d => d.condition));
    legend.querySelectorAll("[data-c]").forEach(el => el.classList.toggle("is-off", !seen.has(el.dataset.c)));
    legend.querySelectorAll("button[data-wave]").forEach(b => b.setAttribute("aria-pressed", b.dataset.wave === wave));
  }

  if (legend) legend.addEventListener("click", e => {
    const b = e.target.closest("button[data-wave]");
    if (b) { wave = b.dataset.wave; draw(current); }
  });

  function load() {
    fetch(root.dataset.csv).then(r => r.text()).then(txt => {
      const parsed = d3.csvParse(txt, d => ({
        outcome: d.outcome, condition: d.condition, wave: d.wave, group: d.group || "all",
        mean: +d.mean, lower: +d.lower, upper: +d.upper
      }));
      if (!parsed.some(d => Number.isFinite(d.mean))) {
        chart.innerHTML = `<p class="scrolly-missing">${t("missing")}</p>`; return;
      }
      data = parsed.filter(d => Number.isFinite(d.mean));
      draw(current);
    });
  }

  const steps = [...root.querySelectorAll(".step")];
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        steps.forEach(s => s.classList.toggle("is-active", s === e.target));
        draw(e.target.dataset.step);
      }
    });
  }, { rootMargin: "-60% 0px -30% 0px" });
  steps.forEach(s => io.observe(s));
  window.addEventListener("resize", () => draw(current));

  // d3 and Observable Plot are bundled in assets/vendor (no CDN), loaded only on this page
  const base = root.dataset.vendor;
  const add = (src) => new Promise(res => { const el = document.createElement("script"); el.src = src; el.onload = res; document.head.appendChild(el); });
  add(base + "d3.v7.9.2.min.js").then(() => add(base + "plot.v0.6.19.umd.min.js")).then(load);
})();
