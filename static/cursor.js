/* Translucent circle that follows the mouse. Self-contained: no CSS file needed. */
(function () {
  "use strict";
  // remove any circle left over from earlier attempts
  document.querySelectorAll("#follower,.cursor,#cursor-ring").forEach(function (n) { n.remove(); });
  // skip only devices with no mouse or touchpad at all (phones, most tablets)
  if (window.matchMedia && !matchMedia("(any-pointer:fine)").matches) return;

  var dark = window.matchMedia && matchMedia("(prefers-color-scheme:dark)").matches;
  var base = dark ? "125,149,255" : "42,69,255";   // blue
  var hot = dark ? "61,220,198" : "10,168,150";    // teal, shown over links and buttons

  var ring = document.createElement("div");
  ring.id = "cursor-ring";
  ring.setAttribute("aria-hidden", "true");
  var s = ring.style;
  s.position = "fixed"; s.left = "0"; s.top = "0";
  s.width = "36px"; s.height = "36px"; s.borderRadius = "50%";
  s.pointerEvents = "none"; s.zIndex = "2147483647";
  s.opacity = "0"; s.willChange = "transform";
  s.background = "rgba(" + base + ",.20)";
  s.border = "1.5px solid rgba(" + base + ",.55)";
  s.transition = "opacity .25s, background .25s, border-color .25s";
  document.documentElement.appendChild(ring);   // attached to <html>, so it can never be clipped by <body>

  var x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, size = 1, target = 1;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;

  document.addEventListener("mousemove", function (e) {
    x = e.clientX; y = e.clientY; s.opacity = "1";
  }, { passive: true });
  document.addEventListener("mouseleave", function () { s.opacity = "0"; });
  document.addEventListener("mouseover", function (e) {
    var t = e.target, over = !!(t && t.closest && t.closest("a,button,input,textarea,label"));
    target = over ? 1.8 : 1;
    s.background = "rgba(" + (over ? hot : base) + (over ? ",.22)" : ",.20)");
    s.borderColor = "rgba(" + (over ? hot : base) + ",.6)";
  });
  document.addEventListener("mousedown", function () { target = 0.8; });
  document.addEventListener("mouseup", function () { target = 1; });

  (function loop() {
    var k = calm ? 1 : 0.2;
    cx += (x - cx) * k; cy += (y - cy) * k; size += (target - size) * 0.25;
    s.transform = "translate3d(" + (cx - 18) + "px," + (cy - 18) + "px,0) scale(" + size + ")";
    requestAnimationFrame(loop);
  })();

  console.log("cursor circle ready");
})();
