/* Neural-network background for the hero: drifting nodes, links, and a pull toward the cursor. */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var dark = matchMedia("(prefers-color-scheme:dark)").matches;
  var BLUE = dark ? "125,149,255" : "42,69,255", TEAL = dark ? "61,220,198" : "10,168,150";

  var cv = document.createElement("canvas");
  cv.id = "net-bg"; cv.setAttribute("aria-hidden", "true");
  var st = cv.style;
  st.position = "absolute"; st.left = "0"; st.top = "0"; st.width = "100%"; st.height = "100vh";
  st.zIndex = "-1"; st.pointerEvents = "none";
  st.webkitMaskImage = st.maskImage = "linear-gradient(#000 62%, transparent)";
  document.body.appendChild(cv);
  var ctx = cv.getContext("2d");
  if (!ctx) return;

  var W = 0, H = 0, dpr = 1, nodes = [], mouse = { x: -999, y: -999, on: false };
  var fine = matchMedia("(any-pointer:fine)").matches;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.max(24, Math.min(W < 700 ? 42 : 90, Math.round(W * H / 15000)));
    while (nodes.length < n) nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: 1.2 + Math.random() * 1.8, t: Math.random() < .14 });
    nodes.length = n;
    nodes.forEach(function (p) { if (p.x > W) p.x = Math.random() * W; if (p.y > H) p.y = Math.random() * H; });
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    var link = W < 700 ? 95 : 130, pull = 170, i, j, a, b, dx, dy, d;
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      if (!reduce) {
        if (mouse.on) { dx = mouse.x - a.x; dy = mouse.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < pull && d > 1) { a.vx += dx / d * .012; a.vy += dy / d * .012; } }
        a.vx *= .995; a.vy *= .995;
        var sp = Math.sqrt(a.vx * a.vx + a.vy * a.vy); if (sp > .9) { a.vx *= .9 / sp; a.vy *= .9 / sp; }
        a.x += a.vx; a.y += a.vy;
        if (a.x < -10) a.x = W + 10; else if (a.x > W + 10) a.x = -10;
        if (a.y < -10) a.y = H + 10; else if (a.y > H + 10) a.y = -10;
      }
    }
    ctx.lineWidth = 1;
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      for (j = i + 1; j < nodes.length; j++) {
        b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < link) { ctx.strokeStyle = "rgba(" + BLUE + "," + ((1 - d / link) * .34).toFixed(3) + ")"; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      if (mouse.on) { dx = a.x - mouse.x; dy = a.y - mouse.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < pull) { ctx.strokeStyle = "rgba(" + TEAL + "," + ((1 - d / pull) * .55).toFixed(3) + ")"; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); } }
    }
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i]; ctx.fillStyle = "rgba(" + (a.t ? TEAL : BLUE) + "," + (a.t ? .95 : .65) + ")";
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.2832); ctx.fill();
    }
  }

  function loop() {
    if (cv.getBoundingClientRect().bottom > 0 && !document.hidden) frame();   // pause once scrolled past the hero
    requestAnimationFrame(loop);
  }

  size();
  addEventListener("resize", function () { size(); if (reduce) frame(); });
  if (fine) {
    document.addEventListener("mousemove", function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true; }, { passive: true });
    document.addEventListener("mouseleave", function () { mouse.on = false; });
  }
  if (reduce) frame(); else loop();
  console.log("network background ready");
})();
