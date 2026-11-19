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
  if (!word) return;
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

// ---------- current year in footer ----------
(function () {
  var year = new Date().getFullYear();
  var yearEls = document.querySelectorAll("#current-year, .current-year-val");
  yearEls.forEach(function (el) {
    el.textContent = year;
  });
})();

// ---------- interactive contact form ----------
(function () {
  var form = document.getElementById("contact-form");
  var submitBtn = document.getElementById("submit-btn");
  var feedback = document.getElementById("form-feedback");
  if (!form || !submitBtn || !feedback) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var name = (document.getElementById("name") || {}).value || "";
    var email = (document.getElementById("email") || {}).value || "";
    var subject = (document.getElementById("subject") || {}).value || "";
    var message = (document.getElementById("message") || {}).value || "";

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      feedback.className = "form-feedback error";
      feedback.textContent = "Please fill in all required fields.";
      return;
    }

    // Basic email pattern check
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      feedback.className = "form-feedback error";
      feedback.textContent = "Please provide a valid email address.";
      return;
    }

    var originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = "<span>Sending message...</span>";
    feedback.className = "form-feedback";
    feedback.textContent = "";

    // Send to email endpoint
    fetch("https://formsubmit.co/ajax/muhammedawwal069@gmail.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        _subject: "Portfolio Message: " + subject.trim(),
        message: message.trim(),
        _template: "table",
        _captcha: "false"
      })
    })
    .then(function (response) {
      if (!response.ok) {
        throw new Error("HTTP error " + response.status);
      }
      return response.json();
    })
    .then(function () {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
      feedback.className = "form-feedback success";
      feedback.textContent = "Thank you! Your message has been sent successfully. I'll get back to you shortly.";
      form.reset();

      setTimeout(function () {
        feedback.textContent = "";
      }, 7000);
    })
    .catch(function (error) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
      feedback.className = "form-feedback error";
      feedback.textContent = "Unable to send message right now. Please try again or email me directly at muhammedawwal069@gmail.com.";
    });
  });
})();

// ---------- active nav link highlight on scroll ----------
(function () {
  var sections = document.querySelectorAll("section[id], header[id]");
  var navLinks = document.querySelectorAll(".nav a[href^='#']");
  if (!sections.length || !navLinks.length) return;

  function updateNav() {
    var scrollPos = window.scrollY + 120;
    var currentId = "";

    sections.forEach(function (sec) {
      var top = sec.offsetTop;
      var height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = sec.getAttribute("id");
      }
    });

    navLinks.forEach(function (link) {
      var href = link.getAttribute("href");
      if (href === "#" + currentId) {
        link.style.opacity = "1";
        if (!link.classList.contains("cta")) {
          link.style.background = "rgba(255, 255, 255, 0.12)";
        }
      } else {
        if (!link.classList.contains("cta")) {
          link.style.background = "transparent";
          link.style.opacity = "0.85";
        }
      }
    });
  }

  window.addEventListener("scroll", updateNav, { passive: true });
  updateNav();
})();
