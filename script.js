// ---------- light / dark split ----------
// The split sweeps in on load, drifts gently by itself (so phones see it move too),
// follows the mouse on desktop, and can be dragged with the handle on touch screens.
(function () {
  var hero = document.getElementById("hero");
  var handle = document.getElementById("handle");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var current = reduce ? 50 : 0;   // where the split is now (%)
  var target = 50;                 // where it is heading (%)
  var lastTouch = -10000;          // time of the last user interaction
  var dragging = false;
  var visible = true;
  var raf = 0;

  function clamp(n) { return Math.min(90, Math.max(10, n)); }

  function render() {
    hero.style.setProperty("--split", current.toFixed(2) + "%");
    handle.setAttribute("aria-valuenow", Math.round(current));
  }

  function tick(time) {
    if (!visible) { raf = 0; return; }
    // when nobody is interacting, drift slowly around the middle
    if (!reduce && !dragging && time - lastTouch > 2500) {
      target = 50 + 6 * Math.sin(time / 1800);
    }
    current += (target - current) * (dragging ? 0.35 : 0.08);
    render();
    raf = requestAnimationFrame(tick);
  }

  function wake() { if (!raf) raf = requestAnimationFrame(tick); }

  function moveTo(clientX) {
    var box = hero.getBoundingClientRect();
    target = clamp(((clientX - box.left) / box.width) * 100);
    lastTouch = performance.now();
    wake();
  }

  // mouse: the split follows the cursor
  hero.addEventListener("pointermove", function (e) {
    if (e.pointerType === "mouse" && !dragging) moveTo(e.clientX);
  });

  // touch + mouse: drag the handle
  handle.addEventListener("pointerdown", function (e) {
    dragging = true;
    handle.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  });
  handle.addEventListener("pointermove", function (e) { if (dragging) moveTo(e.clientX); });
  function stopDrag() { dragging = false; lastTouch = performance.now(); }
  handle.addEventListener("pointerup", stopDrag);
  handle.addEventListener("pointercancel", stopDrag);

  // keyboard: arrow keys move the handle
  handle.addEventListener("keydown", function (e) {
    var step = e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0;
    if (!step) return;
    e.preventDefault();
    target = clamp(target + step);
    lastTouch = performance.now();
    wake();
  });

  // pause the animation while the hero is off screen
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) wake();
    }).observe(hero);
  }

  render();
  wake();
})();

// ---------- rotating tech word ----------
(function () {
  var word = document.getElementById("word");
  var list = ["MongoDB", "Express", "React", "Node.js"];
  var i = 0;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  setInterval(function () {
    word.classList.add("out");                    // fade out
    setTimeout(function () {
      i = (i + 1) % list.length;
      word.textContent = list[i];
      word.classList.remove("out");               // fade in the next word
    }, 350);
  }, 2200);
})();
