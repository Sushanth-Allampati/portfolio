
/* Name "decode" effect: scrambled characters lock into your real name, left to right. */
(function () {
  "use strict";

  var h = document.getElementById("name");
  if (!h || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var SET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}[]#%&";
  var initial = h.textContent;
  var real = null;
  var t0 = performance.now();
  var last = 0;

  h.setAttribute("aria-label", initial);
  h.style.minHeight = h.offsetHeight + "px";

  function rnd() {
    return SET.charAt(Math.floor(Math.random() * SET.length));
  }

  function scramble(text, locked) {
    var out = "";

    for (var i = 0; i < text.length; i++) {
      out += (i < locked || text.charAt(i) === " ")
        ? text.charAt(i)
        : rnd();
    }

    return out;
  }

  var start = null;

  function tick(now) {

    // Wait for app.js to load the profile, but never longer than 2.5 seconds
    if (real === null) {
      var t = document.getElementById("title");

      if ((t && t.textContent) || now - t0 > 2500) {
        real = (t && t.textContent) ? h.textContent : initial;
        start = now;
      }
    }

    // Update animation every 45 milliseconds
    if (now - last > 45) {
      last = now;

      if (real === null) {
        h.textContent = scramble(initial, 0);
      } else {

        // Decode characters from left to right over approximately 1.4 seconds
        var locked = Math.floor(
          (now - start) / 3500 * real.length
        );

        // Stop animation once the complete name is revealed
        if (locked >= real.length) {
          h.textContent = real;
          return;
        }

        h.textContent = scramble(real, locked);
      }
    }

    requestAnimationFrame(tick);
  }

  // Start animation once when the page loads
  requestAnimationFrame(tick);

  console.log("name decode ready");

})();
