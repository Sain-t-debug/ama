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
    .then(function (data) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;

      // Check if FormSubmit successfully received and routed the submission
      if (data && (data.success === "true" || data.success === true)) {
        feedback.className = "form-feedback success";
        feedback.textContent = "Thank you! Your message has been sent successfully. I'll get back to you shortly.";
        form.reset();

        setTimeout(function () {
          feedback.textContent = "";
        }, 7000);
      } else {
        feedback.className = "form-feedback error";
        var msg = (data && data.message) ? data.message : "Unable to deliver message.";
        var mailtoFallback = "mailto:muhammedawwal069@gmail.com?subject=" + 
          encodeURIComponent(subject.trim()) + 
          "&body=" + encodeURIComponent("Name: " + name.trim() + "\nEmail: " + email.trim() + "\n\n" + message.trim());

        if (msg.toLowerCase().indexOf("activation") !== -1 || msg.toLowerCase().indexOf("activate") !== -1) {
          feedback.innerHTML = "<strong>Action required:</strong> FormSubmit has sent a one-time activation link to <em>muhammedawwal069@gmail.com</em>. Please check your inbox or spam folder and click <strong>'Activate Form'</strong> once to start receiving messages directly!<br><a href='" + mailtoFallback + "' class='direct-mail-btn'>Click here to send directly via email instead</a>";
        } else if (msg.toLowerCase().indexOf("web server") !== -1 || window.location.protocol === "file:") {
          feedback.innerHTML = "Cannot send via AJAX when opening page directly from file storage. <a href='" + mailtoFallback + "' class='direct-mail-btn'>Click here to send directly via Email</a>";
        } else {
          feedback.innerHTML = msg + " <a href='" + mailtoFallback + "' class='direct-mail-btn'>Send via Email App</a>";
        }
      }
    })
    .catch(function () {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
      var mailtoFallback = "mailto:muhammedawwal069@gmail.com?subject=" + 
        encodeURIComponent(subject.trim()) + 
        "&body=" + encodeURIComponent("Name: " + name.trim() + "\nEmail: " + email.trim() + "\n\n" + message.trim());

      feedback.className = "form-feedback error";
      feedback.innerHTML = "Unable to reach email service. <a href='" + mailtoFallback + "' class='direct-mail-btn'>Click here to send directly via Email App</a>";
    });
  });
})();

// ---------- dynamic projects loader, search filter & pagination ----------
(function () {
  var grid = document.querySelector(".projects-grid");
  var allTab = document.querySelector(".filter-tab[data-filter='all']");
  var rawProjects = localStorage.getItem("saint_portfolio_projects");

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  // Load dynamic projects if present in localStorage
  if (rawProjects && grid) {
    try {
      var projects = JSON.parse(rawProjects);
      if (Array.isArray(projects) && projects.length > 0) {
        var html = projects.map(function (proj, idx) {
          var gradientClass = "preview-gradient-" + ((idx % 3) + 1);
          var tagsHtml = (proj.tags || "")
            .split(",")
            .map(function (t) { return t.trim(); })
            .filter(Boolean)
            .map(function (t) { return '              <span class="tag-sm">' + escapeHtml(t) + '</span>'; })
            .join("\n");

          var imgHtml = proj.image
            ? '<div class="mockup-screen">\n                  <img src="' + escapeAttr(proj.image) + '" alt="' + escapeAttr(proj.title) + ' Preview" class="mockup-img" loading="lazy">\n                </div>'
            : '<div class="mockup-content">\n                  <div class="mock-line line-header"></div>\n                  <div class="mock-line line-sub"></div>\n                  <div class="mock-cards-row">\n                    <div class="mock-mini-card"></div>\n                    <div class="mock-mini-card"></div>\n                  </div>\n                </div>';

          var demoTarget = proj.demoUrl || "#contact";
          var isContactDemo = demoTarget === "#contact" || demoTarget.indexOf("#") === 0;

          return '        <!-- Dynamic Project ' + (idx + 1) + ' -->\n' +
            '        <article class="project-card" data-category="' + escapeAttr(proj.category || "fullstack") + '">\n' +
            '          <div class="project-image-wrapper">\n' +
            '            <div class="project-preview ' + gradientClass + '">\n' +
            '              <div class="preview-badge">' + escapeHtml(proj.badge || "Featured Work") + '</div>\n' +
            '              <div class="mockup-window">\n' +
            '                <div class="mockup-bar">\n' +
            '                  <span class="mock-dot red"></span>\n' +
            '                  <span class="mock-dot yellow"></span>\n' +
            '                  <span class="mock-dot green"></span>\n' +
            '                  <span class="mock-title">' + escapeHtml(proj.mockTitle || "project.app") + '</span>\n' +
            '                </div>\n' +
            '                ' + imgHtml + '\n' +
            '              </div>\n' +
            '            </div>\n' +
            '          </div>\n' +
            '          <div class="project-info">\n' +
            '            <div class="project-tags">\n' +
            tagsHtml + '\n' +
            '            </div>\n' +
            '            <h3 class="project-title">' + escapeHtml(proj.title) + '</h3>\n' +
            '            <p class="project-description">\n' +
            '              <span class="text-desktop">' + escapeHtml(proj.descDesktop || "") + '</span>\n' +
            '              <span class="text-mobile">' + escapeHtml(proj.descMobile || proj.descDesktop || "") + '</span>\n' +
            '            </p>\n' +
            '            <div class="project-links">\n' +
            '              <a href="' + escapeAttr(proj.sourceUrl || "https://github.com/Sain-t-debug") + '" target="_blank" rel="noopener noreferrer" class="link-btn">\n' +
            '                <span>View Source</span> &rarr;\n' +
            '              </a>\n' +
            '              <a href="' + escapeAttr(demoTarget) + '" ' + (isContactDemo ? 'class="link-btn link-demo" data-project="' + escapeAttr(proj.title) + '"' : 'target="_blank" rel="noopener noreferrer" class="link-btn"') + '>\n' +
            '                <span>' + (isContactDemo ? 'Request Demo' : 'Live Demo') + '</span> &#8599;\n' +
            '              </a>\n' +
            '            </div>\n' +
            '          </div>\n' +
            '        </article>';
        }).join("\n\n");

        grid.innerHTML = html;
      }
    } catch (e) {
      console.warn("Could not load dynamic projects:", e);
    }
  }

  // Gather project card elements & their metadata
  var cardElements = Array.prototype.slice.call(document.querySelectorAll(".projects-grid .project-card"));
  var totalCountElements = document.querySelectorAll(".projects-total-count");
  if (totalCountElements.length) {
    totalCountElements.forEach(function (el) {
      el.textContent = cardElements.length;
    });
  }
  if (allTab) {
    allTab.textContent = "All Projects (" + cardElements.length + ")";
  }

  var cardsData = cardElements.map(function (card) {
    var titleEl = card.querySelector(".project-title");
    var descEl = card.querySelector(".project-description");
    var tagEls = card.querySelectorAll(".tag-sm");
    var mockTitleEl = card.querySelector(".mock-title");
    var category = (card.getAttribute("data-category") || "").toLowerCase();

    var titleText = titleEl ? titleEl.textContent : "";
    var descText = descEl ? descEl.textContent : "";
    var mockText = mockTitleEl ? mockTitleEl.textContent : "";
    var tagsText = Array.prototype.map.call(tagEls, function (t) { return t.textContent; }).join(" ");

    var fullSearchText = (titleText + " " + descText + " " + mockText + " " + tagsText + " " + category).toLowerCase();

    return {
      el: card,
      category: category,
      text: fullSearchText
    };
  });

  // State
  var pageSize = 2; // 2 projects per page on main page for clean pagination UX
  var currentPage = 1;
  var currentCategory = "all";
  var currentQuery = "";
  var totalPages = 1;

  // DOM Elements
  var searchInput = document.getElementById("project-search-input");
  var clearBtn = document.getElementById("search-clear-btn");
  var filterTabs = document.querySelectorAll(".project-filter-tabs .filter-tab");
  var countText = document.getElementById("status-count-text");
  var resetBtn = document.getElementById("btn-reset-filters");
  var emptyState = document.getElementById("projects-empty-state");
  var emptyResetBtn = document.getElementById("empty-reset-btn");
  var pagination = document.getElementById("projects-pagination");
  var prevBtn = document.getElementById("pagination-prev");
  var nextBtn = document.getElementById("pagination-next");
  var pagesContainer = document.getElementById("pagination-pages");

  function scrollToProjectsSection() {
    var section = document.getElementById("projects");
    if (!section) return;
    var rect = section.getBoundingClientRect();
    if (rect.top < 0) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function renderProjects() {
    // 1. Filter
    var matched = cardsData.filter(function (item) {
      var matchCategory = currentCategory === "all" || item.category.indexOf(currentCategory) !== -1;
      var matchQuery = !currentQuery || item.text.indexOf(currentQuery) !== -1;
      return matchCategory && matchQuery;
    });

    var totalMatched = matched.length;
    totalPages = Math.max(1, Math.ceil(totalMatched / pageSize));

    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    var startIndex = (currentPage - 1) * pageSize;
    var endIndex = Math.min(startIndex + pageSize, totalMatched);
    var visibleSlice = matched.slice(startIndex, endIndex);

    // 2. Set card visibility
    cardsData.forEach(function (item) {
      var isVisible = visibleSlice.indexOf(item) !== -1;
      var isMatch = matched.indexOf(item) !== -1;

      if (isVisible) {
        item.el.classList.remove("is-filtered-out", "is-paginated-out");
      } else if (isMatch) {
        item.el.classList.remove("is-filtered-out");
        item.el.classList.add("is-paginated-out");
      } else {
        item.el.classList.add("is-filtered-out", "is-paginated-out");
      }
    });

    // 3. Empty state & Status bar
    if (totalMatched === 0) {
      if (grid) grid.style.display = "none";
      if (emptyState) emptyState.style.display = "block";
      if (pagination) pagination.style.display = "none";
      if (countText) countText.textContent = "0 projects found";
      if (resetBtn) resetBtn.style.display = "inline";
    } else {
      if (grid) grid.style.display = "flex";
      if (emptyState) emptyState.style.display = "none";
      if (pagination) pagination.style.display = "flex";

      if (countText) {
        var rangeText = "Showing " + (startIndex + 1) + "–" + endIndex + " of " + totalMatched + " project" + (totalMatched > 1 ? "s" : "");
        if (totalMatched < cardsData.length) {
          rangeText += " (filtered from " + cardsData.length + " total)";
        }
        countText.textContent = rangeText;
      }

      if (resetBtn) {
        resetBtn.style.display = (currentCategory !== "all" || currentQuery !== "") ? "inline" : "none";
      }
    }

    // 4. Clear search button toggle
    if (clearBtn) {
      clearBtn.style.display = currentQuery.length > 0 ? "flex" : "none";
    }

    // 5. Pagination controls
    if (prevBtn) {
      prevBtn.disabled = currentPage <= 1;
    }
    if (nextBtn) {
      nextBtn.disabled = currentPage >= totalPages;
    }

    if (pagesContainer) {
      pagesContainer.innerHTML = "";
      for (var p = 1; p <= totalPages; p++) {
        (function (pageNum) {
          var pageBtn = document.createElement("button");
          pageBtn.type = "button";
          pageBtn.className = "page-num-btn" + (pageNum === currentPage ? " active" : "");
          pageBtn.textContent = pageNum;
          pageBtn.setAttribute("aria-label", "Page " + pageNum);
          if (pageNum === currentPage) {
            pageBtn.setAttribute("aria-current", "page");
          }
          pageBtn.addEventListener("click", function () {
            if (currentPage !== pageNum) {
              currentPage = pageNum;
              renderProjects();
              scrollToProjectsSection();
            }
          });
          pagesContainer.appendChild(pageBtn);
        })(p);
      }
    }
  }

  // Bind Search Input
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      currentQuery = searchInput.value.trim().toLowerCase();
      currentPage = 1;
      renderProjects();
    });
  }

  // Bind Clear Button
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      currentQuery = "";
      currentPage = 1;
      renderProjects();
    });
  }

  // Bind Category Filter Tabs
  if (filterTabs.length) {
    filterTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        filterTabs.forEach(function (t) {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");

        currentCategory = tab.getAttribute("data-filter") || "all";
        currentPage = 1;
        renderProjects();
      });
    });
  }

  // Reset helper
  function resetAllFilters() {
    currentCategory = "all";
    currentQuery = "";
    if (searchInput) searchInput.value = "";
    filterTabs.forEach(function (t) {
      var isAll = t.getAttribute("data-filter") === "all";
      t.classList.toggle("active", isAll);
      t.setAttribute("aria-selected", isAll ? "true" : "false");
    });
    currentPage = 1;
    renderProjects();
  }

  if (resetBtn) resetBtn.addEventListener("click", resetAllFilters);
  if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAllFilters);

  // Bind empty state suggestions
  var suggestionBtns = document.querySelectorAll(".empty-tag-suggestion");
  if (suggestionBtns.length) {
    suggestionBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var keyword = btn.getAttribute("data-suggest") || btn.textContent.trim();
        if (searchInput) {
          searchInput.value = keyword;
          currentQuery = keyword.toLowerCase();
          currentPage = 1;
          renderProjects();
          searchInput.focus();
        }
      });
    });
  }

  // Bind Pagination Prev / Next buttons
  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      if (currentPage > 1) {
        currentPage--;
        renderProjects();
        scrollToProjectsSection();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      if (currentPage < totalPages) {
        currentPage++;
        renderProjects();
        scrollToProjectsSection();
      }
    });
  }

  // Bind demo request buttons
  function bindDemoButtons() {
    var demoBtns = document.querySelectorAll(".link-demo[data-project]");
    var subjectInput = document.getElementById("subject");
    if (demoBtns.length && subjectInput) {
      demoBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var project = btn.getAttribute("data-project");
          if (project) {
            subjectInput.value = "Demo Request: " + project;
          }
        });
      });
    }

    // Auto pre-fill if redirected with demo intent from projects.html
    try {
      var storedDemo = sessionStorage.getItem("saint_demo_project");
      if (storedDemo && subjectInput) {
        subjectInput.value = "Demo Request: " + storedDemo;
        sessionStorage.removeItem("saint_demo_project");
      }
    } catch (e) {}
  }
  bindDemoButtons();

  // Initial render
  renderProjects();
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
