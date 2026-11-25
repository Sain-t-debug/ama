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
  var pagination = document.getElementById("archive-pagination");
  var prevBtn = document.getElementById("archive-prev-btn");
  var nextBtn = document.getElementById("archive-next-btn");
  var pagesContainer = document.getElementById("archive-pages-container");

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
  var pageSize = 3; // 3 projects per page for desktop/tablet
  var currentPage = 1;
  var currentCategory = "all";
  var currentQuery = "";
  var totalPages = 1;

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

  function scrollToArchiveTop() {
    var section = document.getElementById("archive-section");
    if (!section) return;
    var rect = section.getBoundingClientRect();
    if (rect.top < -40) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function render() {
    // 1. Filter matching items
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
    var visibleCards = matched.slice(startIndex, endIndex);

    // 2. Set card visibility
    cardsData.forEach(function (item) {
      var isVisible = visibleCards.indexOf(item) !== -1;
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
      if (resetFiltersBtn) resetFiltersBtn.style.display = "inline";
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

      if (resetFiltersBtn) {
        resetFiltersBtn.style.display = (currentCategory !== "all" || currentQuery !== "") ? "inline" : "none";
      }
    }

    // 4. Clear button toggle
    if (clearBtn) {
      clearBtn.style.display = currentQuery.length > 0 ? "flex" : "none";
    }

    // 5. Update pagination controls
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
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "page-num-btn" + (pageNum === currentPage ? " active" : "");
          btn.textContent = pageNum;
          btn.setAttribute("aria-label", "Page " + pageNum);
          if (pageNum === currentPage) {
            btn.setAttribute("aria-current", "page");
          }
          btn.addEventListener("click", function () {
            if (currentPage !== pageNum) {
              currentPage = pageNum;
              render();
              scrollToArchiveTop();
            }
          });
          pagesContainer.appendChild(btn);
        })(p);
      }
    }
  }

  // Bind Search Input
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      currentQuery = searchInput.value.trim().toLowerCase();
      currentPage = 1;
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
      currentPage = 1;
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
        currentPage = 1;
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
    currentPage = 1;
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
          currentPage = 1;
          render();
          searchInput.focus();
        }
      });
    });
  }

  // Prev / Next button clicks
  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      if (currentPage > 1) {
        currentPage--;
        render();
        scrollToArchiveTop();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      if (currentPage < totalPages) {
        currentPage++;
        render();
        scrollToArchiveTop();
      }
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

  // Initial render
  render();
})();