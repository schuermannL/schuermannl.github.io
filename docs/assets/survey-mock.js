// Story explainer: mock survey screen. Group cards switch between the four texts.
// While scrolling, the 50 dots fall from the crowd into four groups right above their card (through empty space only).
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".sv").forEach(function (sv) {
    var src = Array.prototype.slice.call(sv.querySelectorAll(".sv-crowd i"));
    var cards = sv.querySelectorAll(".sv-pick"), gap = sv.querySelector(".sv-gap"), crowd = sv.querySelector(".sv-crowd");
    if (!src.length || cards.length !== 4 || !gap) return;
    var layer = document.createElement("div"); layer.className = "sv-layer"; sv.appendChild(layer);
    var grp = src.map(function (s) { return +((s.className.match(/g(\d)/) || [0, 0])[1]); });
    var dots = src.map(function (_, i) { var d = document.createElement("i"); d.className = "sv-dot g" + grp[i]; layer.appendChild(d); return d; });
    sv.classList.add("sv-live");
    var A = [], B = [];
    function rel(el) { var a = el.getBoundingClientRect(), b = sv.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; }
    function measure() {
      var g = rel(gap), seen = [0, 0, 0, 0], tot = [0, 0, 0, 0];
      grp.forEach(function (k) { tot[k]++; });
      src.forEach(function (s, i) {
        var r = rel(s); A[i] = [r.x, r.y];
        var k = grp[i], c = rel(cards[k]), n = seen[k]++;
        // full rows of 5 at the bottom, the short row centered on top
        var rows = Math.ceil(tot[k] / 5), row = Math.floor(n / 5), inRow = Math.min(5, tot[k] - row * 5), col = n % 5;
        B[i] = [c.x + c.w / 2 - (inRow * 13 - 3) / 2 + col * 13, g.y + g.h - 14 - (rows - 1 - row) * 13];
      });
    }
    function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
    var ticking = false;
    function frame() {
      ticking = false;
      var vh = window.innerHeight, c = crowd.getBoundingClientRect().top, k = cards[0].getBoundingClientRect().top;
      // starts when the crowd is at 75% of the screen, done when the cards reach 55%
      var p = reduce ? 1 : (vh * 0.75 - c) / Math.max(1, (vh * 0.75 - c) + (k - vh * 0.55));
      p = ease(Math.min(1, Math.max(0, p)));
      dots.forEach(function (d, i) {
        d.style.transform = "translate(" + (A[i][0] + (B[i][0] - A[i][0]) * p) + "px," + (A[i][1] + (B[i][1] - A[i][1]) * p) + "px)";
      });
    }
    function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    function remeasure() { measure(); request(); }
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("load", remeasure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
    remeasure();
  });

  document.querySelectorAll(".sv").forEach(function (sv) {
    var tabs = sv.querySelectorAll(".sv-pick"), texts = sv.querySelectorAll(".sv-text"), who = sv.querySelector(".sv-who");
    tabs.forEach(function (b) {
      b.addEventListener("click", function () {
        tabs.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        texts.forEach(function (p) { p.hidden = p.dataset.k !== b.dataset.k; });
        if (who) who.textContent = b.dataset.name;
      });
    });
  });
})();
