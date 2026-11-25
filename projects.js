// ==========================================
// Projects Showcase & Directory Controller
// Adeoye Muhammed Awwal (Saint) Portfolio
// ==========================================

(function () {
  "use strict";

  // Elements
  var grid = document.getElementById("archive-grid");
  var searchInput = document.getElementById("archive-search-input");
  var clearBtn = document.getElementById("archive-clear-btn");
  var filterTabs = document.querySelectorAll(".project-filter-tabs .filter-tab");
  var countText = document.getElementById("archive-count-text");
  var totalCountBadge = document.getElementById("archive-total-count");
  var resetFiltersBtn = document.getElementById("archive-reset-filters");
  var emptyState = document.getElementById("archive-empty-state");
  var emptyResetBtn = document.getElementById("archive-empty-reset");

  // Current year in footer
  var yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Parse cards metadata
  var cardElements = Array.prototype.slice.call(document.querySelectorAll("#archive-grid .project-card"));
  if (totalCountBadge) {
    totalCountBadge.textContent = cardElements.length;
  }

  var cardsData = cardElements.map(function (card) {
    var titleEl = card.querySelector(".project-title");
    var descEl = card.querySelector(".project-description");
    var tagEls = card.querySelectorAll(".tag-sm");
    var featureEls = card.querySelectorAll(".project-features-list li");
    var mockTitleEl = card.querySelector(".mock-title");
    var category = (card.getAttribute("data-category") || "").toLowerCase();

    var title = titleEl ? titleEl.textContent : "";
    var desc = descEl ? descEl.textContent : "";
    var mock = mockTitleEl ? mockTitleEl.textContent : "";
    var tags = Array.prototype.map.call(tagEls, function (t) { return t.textContent; }).join(" ");
    var features = Array.prototype.map.call(featureEls, function (f) { return f.textContent; }).join(" ");

    var searchableText = (title + " " + desc + " " + mock + " " + tags + " " + features + " " + category).toLowerCase();

    return {
      el: card,
      category: category,
      text: searchableText
    };
  });

  // State
  var currentCategory = "all";
  var currentQuery = "";

  // Read URL query parameters if present (e.g. ?q=react or ?filter=fullstack)
  try {
    var params = new URLSearchParams(window.location.search);
    if (params.has("q")) {
      currentQuery = (params.get("q") || "").trim().toLowerCase();
      if (searchInput) searchInput.value = params.get("q");
    }
    if (params.has("filter")) {
      var filterParam = (params.get("filter") || "").toLowerCase();
      filterTabs.forEach(function (tab) {
        var match = tab.getAttribute("data-filter") === filterParam;
        tab.classList.toggle("active", match);
        tab.setAttribute("aria-selected", match ? "true" : "false");
        if (match) currentCategory = filterParam;
      });
    }
  } catch (e) {
    // Ignore URLSearchParams error in older environments
  }

  function render() {
    // Filter matching items
    var totalMatched = 0;

    cardsData.forEach(function (item) {
      var matchCategory = currentCategory === "all" || item.category.indexOf(currentCategory) !== -1;
      var matchQuery = !currentQuery || item.text.indexOf(currentQuery) !== -1;
      var isMatch = matchCategory && matchQuery;

      if (isMatch) {
        totalMatched++;
        item.el.classList.remove("is-filtered-out", "is-paginated-out");
        item.el.style.display = "";
      } else {
        item.el.classList.add("is-filtered-out");
        item.el.style.display = "none";
      }
    });

    // Empty state & Status bar
    if (totalMatched === 0) {
      if (grid) grid.style.display = "none";
      if (emptyState) emptyState.style.display = "block";
      if (countText) countText.textContent = "0 projects found";
      if (resetFiltersBtn) resetFiltersBtn.style.display = "inline";
    } else {
      if (grid) grid.style.display = "flex";
      if (emptyState) emptyState.style.display = "none";

      if (countText) {
        if (totalMatched === cardsData.length) {
          countText.textContent = "Showing all " + totalMatched + " projects";
        } else {
          countText.textContent = "Showing " + totalMatched + " of " + cardsData.length + " projects";
        }
      }

      if (resetFiltersBtn) {
        resetFiltersBtn.style.display = (currentCategory !== "all" || currentQuery !== "") ? "inline" : "none";
      }
    }

    // Clear button toggle
    if (clearBtn) {
      clearBtn.style.display = currentQuery.length > 0 ? "flex" : "none";
    }
  }

  // Bind Search Input
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      currentQuery = searchInput.value.trim().toLowerCase();
      render();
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
      render();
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
        render();
      });
    });
  }

  // Reset Filters Handler
  function resetAll() {
    currentCategory = "all";
    currentQuery = "";
    if (searchInput) searchInput.value = "";
    filterTabs.forEach(function (t) {
      var isAll = t.getAttribute("data-filter") === "all";
      t.classList.toggle("active", isAll);
      t.setAttribute("aria-selected", isAll ? "true" : "false");
    });
    render();
  }

  if (resetFiltersBtn) resetFiltersBtn.addEventListener("click", resetAll);
  if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAll);

  // Suggestion tags
  var suggestions = document.querySelectorAll(".empty-tag-suggestion");
  if (suggestions.length) {
    suggestions.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var keyword = btn.getAttribute("data-suggest") || btn.textContent.trim();
        if (searchInput) {
          searchInput.value = keyword;
          currentQuery = keyword.toLowerCase();
          render();
          searchInput.focus();
        }
      });
    });
  }

  // Bind Demo request buttons to store intent for contact form
  var demoBtns = document.querySelectorAll(".link-demo[data-project]");
  if (demoBtns.length) {
    demoBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var proj = btn.getAttribute("data-project");
        if (proj) {
          try {
            sessionStorage.setItem("saint_demo_project", proj);
          } catch (e) {}
        }
      });
    });
  }

  // Initial render (shows all projects)
  render();
})();