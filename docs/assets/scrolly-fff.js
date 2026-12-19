// Scrollytelling map for the story on Fridays for Future and MPs (EN + DE).
// Based on Schürmann (2024), Journal of Elections, Public Opinion and Parties 34(3), 510–530.
// Data: data/fff_districts.geojson, 299 Bundestag districts (2017 boundaries, Bundeswahlleiterin),
//   properties nr, name, land, n = FFF protest events on 15 March 2019 (source: Fridays for Future Germany).
// Steps are <div class="step" data-step="..."> inside .scrolly; map and bars sit in #fff-chart.
(function () {
  const root = document.querySelector(".scrolly[data-geo]");
  if (!root) return;
  const de = document.documentElement.lang === "de";
  const BURGUNDY = "#7A1F1F", GREY = "#8f8f8f";
  const SCALE = ["#EFE7E6", "#E2B9BA", "#C4777A", "#9B3B3E", "#5E1414"];
  const T = de ? {
    legend: "Fridays-for-Future-Proteste am 15. März 2019, pro Wahlkreis",
    before: "vor dem Klimastreik", after: "nach dem Klimastreik",
    barsTitle: "Anteil der Abgeordneten, die erwähnen …",
    rows: [["die Klimastreik-Bewegung", "auf Facebook"], ["die Klimastreik-Bewegung", "im Bundestag"], ["Umweltpolitik", "auf Facebook"], ["Umweltpolitik", "im Bundestag"]],
    ev: (n) => n === 1 ? "1 Protest" : n + " Proteste",
    coefTitle: ["Effekt jedes weiteren Protests im Wahlkreis", "auf die Erwähnungen von …"],
    topics: ["der Klimastreik-Bewegung", "Umweltpolitik"], ch: ["auf Facebook", "im Bundestag"],
    axis: ["Regressionskoeffizient (Quasi-Poisson)", "mit 95-%-Konfidenzintervall"]
  } : {
    legend: "Fridays for Future protests on 15 March 2019, per district",
    before: "before the climate strike", after: "after the climate strike",
    barsTitle: "Share of MPs who mention …",
    rows: [["the climate strike movement", "on Facebook"], ["the climate strike movement", "in parliament"], ["environmental policy", "on Facebook"], ["environmental policy", "in parliament"]],
    ev: (n) => n === 1 ? "1 protest" : n + " protests",
    coefTitle: ["Effect of each additional protest in the district", "on mentions of …"],
    topics: ["the climate strike movement", "environmental policy"], ch: ["on Facebook", "in parliament"],
    axis: ["Regression coefficient (quasi-Poisson)", "with 95% confidence interval"]
  };
  // Appendix D of the paper, Model 4 (full model), Tables A.6-A.9: coefficient of
  // "number of protest events in electoral district" (quasi-Poisson), 95% CI = estimate +/- 1.96 SE.
  // Per topic: [Facebook, parliament] as [estimate, lower, upper].
  const ci = (b, se) => [b, +(b - 1.96 * se).toFixed(3), +(b + 1.96 * se).toFixed(3)];
  const COEF = [
    [ci(0.24, 0.09), ci(0.58, 0.25)],   // climate strike movement (A.6, A.8)
    [ci(0.08, 0.10), ci(0.41, 0.16)]    // environmental policy (A.7, A.9)
  ];
  // Table 2 of the paper: share of MPs, before (until 15 March) vs. after (15 March to 24 May 2019)
  const BARS = [[10.8, 25.8], [2.3, 5.2], [14.8, 20.0], [9.6, 12.2]];
  // What each step shows
  const STEPS = {
    blank:  { view: "map", fill: false },
    count:  { view: "map", fill: true },
    north:  { view: "map", fill: true, focus: (n) => n >= 2 },
    talk:   { view: "bars", rows: [0, 1] },
    policy: { view: "bars", rows: [0, 1, 2, 3] },
    coef:   { view: "coef", hl: [0, 1] },
    coefMove: { view: "coef", hl: [0] },
    coefPol:  { view: "coef", hl: [1] },
    four:   { view: "map", fill: true }
  };
  const chart = root.querySelector("#fff-chart");
  const legend = root.querySelector(".scrolly-legend");
  let geo = null, current = "blank", svg = null, paths = null, built = false;

  function buildLegend() {
    legend.innerHTML = '<span class="fff-leg-title">' + T.legend + '</span><span class="fff-leg-keys">' +
      SCALE.map((c, i) => '<span class="fff-key"><i style="background:' + c + '"></i>' + i + "</span>").join("") + "</span>";
  }
  function buildMap() {
    const w = chart.clientWidth || 400, h = Math.min(window.innerHeight * 0.68, w * 1.3);
    chart.innerHTML = "";
    const proj = d3.geoMercator().fitSize([w, h], geo);
    const path = d3.geoPath(proj);
    svg = d3.select(chart).append("svg").attr("viewBox", [0, 0, w, h]).attr("width", w).attr("height", h)
      .attr("role", "img").attr("aria-label", T.legend);
    paths = svg.append("g").selectAll("path").data(geo.features).join("path")
      .attr("d", path).attr("stroke", "#fff").attr("stroke-width", 0.5).attr("fill", "#E6E6E6");
    paths.append("title").text(d => d.properties.name + ": " + T.ev(d.properties.n));
    built = true;
  }
  function drawBars(rows) {
    const w = chart.clientWidth || 400, rowH = 64, h = 40 + rowH * 4;
    chart.innerHTML = "";
    svg = null; built = false;
    const x = d3.scaleLinear().domain([0, 30]).range([0, w - 52]);
    const s = d3.select(chart).append("svg").attr("viewBox", [0, 0, w, h]).attr("width", w).attr("height", h);
    s.append("text").attr("x", 0).attr("y", 14).attr("class", "fff-bars-title").text(T.barsTitle);
    const lg = s.append("g").attr("transform", "translate(0,30)").attr("class", "fff-bars-leg");
    [[GREY, T.before], [BURGUNDY, T.after]].forEach(([c, l], i) => {
      const g = lg.append("g").attr("transform", "translate(" + (i * Math.min(190, w / 2)) + ",0)");
      g.append("rect").attr("width", 10).attr("height", 10).attr("y", -9).attr("rx", 2).attr("fill", c);
      g.append("text").attr("x", 15).text(l);
    });
    BARS.forEach((v, i) => {
      const g = s.append("g").attr("transform", "translate(0," + (52 + i * rowH) + ")").style("opacity", rows.includes(i) ? 1 : 0.15);
      g.append("text").attr("y", 10).attr("class", "fff-bar-label").text(T.rows[i][0] + " ").append("tspan").attr("class", "fff-bar-where").text(T.rows[i][1]);
      [[v[0], GREY, 18], [v[1], BURGUNDY, 34]].forEach(([val, c, y]) => {
        g.append("rect").attr("y", y).attr("height", 12).attr("rx", 2).attr("fill", c).attr("width", x(val));
        g.append("text").attr("x", x(val) + 6).attr("y", y + 10).attr("class", "fff-bar-val").text(val.toLocaleString(de ? "de-DE" : "en-US", { minimumFractionDigits: 1 }) + " %");
      });
    });
  }
  function drawCoef(hl) {
    const w = chart.clientWidth || 400, right = 10, blockH = 86, top = 44, h = top + blockH * 2 + 52;
    chart.innerHTML = "";
    svg = null; built = false;
    const x = d3.scaleLinear().domain([-0.25, 1.15]).range([100, w - right]);
    const s = d3.select(chart).append("svg").attr("viewBox", [0, 0, w, h]).attr("width", w).attr("height", h)
      .attr("role", "img").attr("aria-label", T.coefTitle.join(" "));
    const tt = s.append("text").attr("class", "fff-bars-title");
    T.coefTitle.forEach((l, k) => tt.append("tspan").attr("x", 0).attr("y", 14 + k * 17).text(l));
    const y1 = top + blockH * 2;
    COEF.forEach((pair, t) => {
      const g = s.append("g").attr("transform", "translate(0," + (top + t * blockH) + ")")
        .style("opacity", hl.includes(t) ? 1 : 0.18);
      g.append("text").attr("x", 0).attr("y", 22).attr("class", "fff-bar-label").text(T.topics[t]);
      g.append("g").attr("class", "fff-grid").selectAll("line").data(x.ticks(6)).join("line")
        .attr("x1", d => x(d)).attr("x2", d => x(d)).attr("y1", 32).attr("y2", 82);
      g.append("line").attr("class", "fff-zero").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 32).attr("y2", 82);
      pair.forEach(([est, lo, hi], c) => {
        const y = 45 + c * 24, col = c === 1 ? BURGUNDY : GREY;
        g.append("text").attr("x", 0).attr("y", y + 4).attr("class", "fff-bar-where fff-coef-ch").text(T.ch[c]);
        g.append("line").attr("x1", x(lo)).attr("x2", x(hi)).attr("y1", y).attr("y2", y).attr("stroke", col).attr("stroke-width", 2.5);
        if (c === 0) g.append("rect").attr("x", x(est) - 5).attr("y", y - 5).attr("width", 10).attr("height", 10).attr("fill", col);
        else g.append("circle").attr("cx", x(est)).attr("cy", y).attr("r", 5.5).attr("fill", col);
      });
    });
    const ax = s.append("g").attr("transform", "translate(0," + y1 + ")").attr("class", "fff-axis");
    x.ticks(6).forEach(v => ax.append("text").attr("x", x(v)).attr("y", 12).attr("text-anchor", "middle")
      .text(v.toLocaleString(de ? "de-DE" : "en-US")));
    const at = ax.append("text").attr("text-anchor", "middle").attr("class", "fff-axis-title");
    T.axis.forEach((l, k) => at.append("tspan").attr("x", (x.range()[0] + x.range()[1]) / 2).attr("y", 30 + k * 15).text(l));
  }
  function draw(stepName) {
    current = stepName;
    if (!geo) return;
    const s = STEPS[stepName] || STEPS.blank;
    legend.style.visibility = s.view === "map" ? "visible" : "hidden";
    if (s.view === "bars") { drawBars(s.rows); return; }
    if (s.view === "coef") { drawCoef(s.hl); return; }
    if (!built) buildMap();
    paths.transition().duration(500)
      .attr("fill", d => s.fill ? SCALE[d.properties.n] : "#E6E6E6")
      .attr("opacity", d => !s.focus || s.focus(d.properties.n) ? 1 : 0.25);
  }
  function load() {
    fetch(root.dataset.geo).then(r => r.json()).then(g => { geo = g; buildLegend(); draw(current); });
  }
  const steps = root.querySelectorAll(".step");
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        steps.forEach(s => s.classList.toggle("is-active", s === e.target));
        draw(e.target.dataset.step);
      }
    });
  }, { rootMargin: "-60% 0px -30% 0px" });
  steps.forEach(s => io.observe(s));
  window.addEventListener("resize", () => { built = false; draw(current); });
  // d3 is bundled in assets/vendor (no CDN, no map service), loaded only on this page
  const base = root.dataset.vendor;
  const el = document.createElement("script"); el.src = base + "d3.v7.9.2.min.js"; el.onload = load; document.head.appendChild(el);
})();
