/**
 * Saint Portfolio Admin & Project Upload Portal
 * Client-side secure project manager with zero-backend local sync & deployment export
 */

(function () {
  "use strict";

  // Storage keys
  const STORAGE_KEY_PROJECTS = "saint_portfolio_projects";
  const STORAGE_KEY_PASS_HASH = "saint_admin_pass_hash";
  const SESSION_KEY_AUTH = "saint_admin_session";

  // Default seed projects (matches the current portfolio)
  const DEFAULT_PROJECTS = [
    {
      id: "proj_rideline",
      title: "RideLine — Intercity Transit & Live Freight Tracking",
      mockTitle: "rideline.app",
      category: "fullstack",
      badge: "Featured Full-Stack",
      tags: "MongoDB, Express, React, Node.js",
      descDesktop: "A full-stack logistics and travel platform featuring passenger and cargo reservations, driver dispatch workflows, interactive OpenStreetMap live GPS trip tracking, and role-based access control with secure HTTP-only JWT authentication.",
      descMobile: "Full-stack transit & logistics platform with passenger bookings, driver console, and live GPS map tracking.",
      image: "images/rideline.png",
      sourceUrl: "https://github.com/Sain-t-debug",
      demoUrl: "#contact",
      demoProjectName: "RideLine Transit & Freight"
    },
    {
      id: "proj_adorne",
      title: "Adorne By Heeba — Luxury Jewelry Storefront & Seller Portal",
      mockTitle: "adornebyheeba.com",
      category: "ecommerce fullstack",
      badge: "E-Commerce",
      tags: "MongoDB, Express, React, Node.js",
      descDesktop: "An artisanal jewelry e-commerce platform featuring curated catalog filtering, persistent cart and wishlist state, atomic inventory decrements, offline bank transfer payment verification, and a secure seller administrative dashboard.",
      descMobile: "Bespoke jewelry storefront with catalog filters, cart/wishlist sync, bank transfer verification, and seller portal.",
      image: "images/abh.png",
      sourceUrl: "https://github.com/Sain-t-debug",
      demoUrl: "#contact",
      demoProjectName: "Adorne By Heeba Storefront"
    },
    {
      id: "proj_taskpilot",
      title: "TaskPilot — Real-Time Kanban Workflow",
      mockTitle: "taskpilot-workspace.io",
      category: "saas fullstack",
      badge: "Productivity SaaS",
      tags: "MERN Stack, WebSockets, Tailwind CSS",
      descDesktop: "Interactive agile board for remote teams with drag-and-drop task arrangement, real-time board synchronization, activity audit logs, and priority badge categorization.",
      descMobile: "Agile Kanban board for teams with drag-and-drop tasks and real-time board sync.",
      image: "",
      sourceUrl: "https://github.com/Sain-t-debug",
      demoUrl: "#contact",
      demoProjectName: "TaskPilot Kanban Board"
    }
  ];

  // DOM Elements
  const gatekeeper = document.getElementById("gatekeeper");
  const lockForm = document.getElementById("lock-form");
  const lockTitle = document.getElementById("lock-title");
  const lockSubtitle = document.getElementById("lock-subtitle");
  const lockPassInput = document.getElementById("lock-pass");
  const lockConfirmGroup = document.getElementById("lock-confirm-group");
  const lockConfirmInput = document.getElementById("lock-pass-confirm");
  const lockSubmitBtn = document.getElementById("lock-submit-btn");
  const lockError = document.getElementById("lock-error");

  const btnLogout = document.getElementById("btn-logout");
  const btnChangePass = document.getElementById("btn-change-pass");

  const projectForm = document.getElementById("project-form");
  const formSubmitBtn = document.getElementById("form-submit-btn");
  const formCancelBtn = document.getElementById("form-cancel-btn");
  const projectsListEl = document.getElementById("projects-manager-list");
  const projectCountBadges = document.querySelectorAll(".project-count-val");

  // Form inputs
  const inputId = document.getElementById("p-id");
  const inputTitle = document.getElementById("p-title");
  const inputMockTitle = document.getElementById("p-mock-title");
  const inputCategory = document.getElementById("p-category");
  const inputBadge = document.getElementById("p-badge");
  const inputTags = document.getElementById("p-tags");
  const inputDescDesk = document.getElementById("p-desc-desk");
  const inputDescMob = document.getElementById("p-desc-mob");
  const inputImgUrl = document.getElementById("p-img-url");
  const inputSourceUrl = document.getElementById("p-source-url");
  const inputDemoUrl = document.getElementById("p-demo-url");

  // File upload elements
  const dropBox = document.getElementById("image-drop-box");
  const fileInput = document.getElementById("image-file-input");
  const previewWrapper = document.getElementById("img-preview-wrap");
  const previewImg = document.getElementById("img-preview-thumb");
  const btnRemoveImg = document.getElementById("btn-remove-img");

  // Live preview card elements
  const liveBadge = document.getElementById("live-badge");
  const liveMockTitle = document.getElementById("live-mock-title");
  const liveImg = document.getElementById("live-img");
  const liveTags = document.getElementById("live-tags");
  const liveTitle = document.getElementById("live-title");
  const liveDescDesk = document.getElementById("live-desc-desk");
  const liveDescMob = document.getElementById("live-desc-mob");
  const liveSource = document.getElementById("live-source");
  const liveDemo = document.getElementById("live-demo");

  // Deployment action buttons
  const btnDownloadHtml = document.getElementById("btn-download-html");
  const btnCopyHtml = document.getElementById("btn-copy-html");
  const btnExportJson = document.getElementById("btn-export-json");
  const btnImportJson = document.getElementById("btn-import-json");
  const jsonFileInput = document.getElementById("json-file-input");
  const btnResetDefaults = document.getElementById("btn-reset-defaults");

  // Modal elements
  const passModal = document.getElementById("pass-modal");
  const btnCloseModal = document.getElementById("btn-close-modal");
  const changePassForm = document.getElementById("change-pass-form");
  const currentPassInput = document.getElementById("curr-pass");
  const newPassInput = document.getElementById("new-pass");
  const newPassConfirmInput = document.getElementById("new-pass-confirm");
  const modalError = document.getElementById("modal-error");

  // Application State
  let projects = [];
  let currentImageDataUrl = "";

  // ==========================================================================
  // Cryptography & Password Hashing (SHA-256)
  // ==========================================================================
  async function hashString(str) {
    const encoder = new TextEncoder();
    const data = encoder.encode(str);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  }

  // ==========================================================================
  // Authentication Flow
  // ==========================================================================
  async function initAuth() {
    const storedHash = localStorage.getItem(STORAGE_KEY_PASS_HASH);
    const isFirstTime = !storedHash;

    if (isFirstTime) {
      lockTitle.textContent = "Welcome, Saint";
      lockSubtitle.textContent = "Set a secret master passcode to secure your private upload portal.";
      lockConfirmGroup.style.display = "block";
      lockConfirmInput.required = true;
      lockSubmitBtn.textContent = "Set Passcode & Enter";
    } else {
      lockTitle.textContent = "Private Portal Locked";
      lockSubtitle.textContent = "Enter your secret master passcode to manage your portfolio projects.";
      lockConfirmGroup.style.display = "none";
      lockConfirmInput.required = false;
      lockSubmitBtn.textContent = "Unlock Portal";
    }

    // Check existing session
    if (sessionStorage.getItem(SESSION_KEY_AUTH) === "authenticated") {
      unlockPortal();
    }
  }

  function unlockPortal() {
    gatekeeper.classList.add("is-unlocked");
    sessionStorage.setItem(SESSION_KEY_AUTH, "authenticated");
    loadProjects();
  }

  function lockPortal() {
    sessionStorage.removeItem(SESSION_KEY_AUTH);
    gatekeeper.classList.remove("is-unlocked");
    lockPassInput.value = "";
    if (lockConfirmInput) lockConfirmInput.value = "";
    lockError.textContent = "";
  }

  lockForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const enteredPass = lockPassInput.value.trim();
    const storedHash = localStorage.getItem(STORAGE_KEY_PASS_HASH);

    if (!enteredPass) {
      showLockError("Please enter a passcode.");
      return;
    }

    if (!storedHash) {
      // First time setup
      const confirmPass = lockConfirmInput.value.trim();
      if (enteredPass.length < 4) {
        showLockError("Passcode should be at least 4 characters.");
        return;
      }
      if (enteredPass !== confirmPass) {
        showLockError("Passcodes do not match.");
        return;
      }

      const newHash = await hashString(enteredPass);
      localStorage.setItem(STORAGE_KEY_PASS_HASH, newHash);
      showToast("Master passcode created successfully!", "success");
      unlockPortal();
    } else {
      // Verification
      const enteredHash = await hashString(enteredPass);
      if (enteredHash === storedHash) {
        unlockPortal();
      } else {
        showLockError("Incorrect passcode. Access denied.");
      }
    }
  });

  function showLockError(msg) {
    lockError.textContent = msg;
    lockError.classList.remove("shake");
    void lockError.offsetWidth; // trigger reflow
    lockError.classList.add("shake");
  }

  if (btnLogout) {
    btnLogout.addEventListener("click", lockPortal);
  }

  // ==========================================================================
  // Change Password Modal
  // ==========================================================================
  if (btnChangePass) {
    btnChangePass.addEventListener("click", () => {
      currentPassInput.value = "";
      newPassInput.value = "";
      newPassConfirmInput.value = "";
      modalError.textContent = "";
      passModal.classList.add("is-open");
    });
  }

  if (btnCloseModal) {
    btnCloseModal.addEventListener("click", () => {
      passModal.classList.remove("is-open");
    });
  }

  if (changePassForm) {
    changePassForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const curr = currentPassInput.value.trim();
      const next = newPassInput.value.trim();
      const confirm = newPassConfirmInput.value.trim();
      const storedHash = localStorage.getItem(STORAGE_KEY_PASS_HASH);

      if (storedHash) {
        const currHash = await hashString(curr);
        if (currHash !== storedHash) {
          modalError.textContent = "Current passcode is incorrect.";
          return;
        }
      }

      if (next.length < 4) {
        modalError.textContent = "New passcode must be at least 4 characters.";
        return;
      }

      if (next !== confirm) {
        modalError.textContent = "New passcodes do not match.";
        return;
      }

      const newHash = await hashString(next);
      localStorage.setItem(STORAGE_KEY_PASS_HASH, newHash);
      passModal.classList.remove("is-open");
      showToast("Passcode updated successfully!", "success");
    });
  }

  // ==========================================================================
  // Project Management (Load, Render, Save, Delete, Reorder)
  // ==========================================================================
  function loadProjects() {
    const raw = localStorage.getItem(STORAGE_KEY_PROJECTS);
    if (raw) {
      try {
        projects = JSON.parse(raw);
      } catch (e) {
        console.error("Error parsing projects:", e);
        projects = [...DEFAULT_PROJECTS];
      }
    } else {
      projects = [...DEFAULT_PROJECTS];
      saveProjectsToStorage();
    }

    renderProjectsList();
    updateLivePreview();
  }

  function saveProjectsToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
      updateCounts();
    } catch (e) {
      console.error("Error saving projects:", e);
      if (e.name === "QuotaExceededError" || e.code === 22) {
        showToast("Storage quota exceeded. Consider using smaller images or image URLs.", "error");
      } else {
        showToast("Error saving projects.", "error");
      }
    }
  }

  function updateCounts() {
    projectCountBadges.forEach(el => {
      el.textContent = projects.length;
    });
  }

  function renderProjectsList() {
    projectsListEl.innerHTML = "";
    updateCounts();

    if (projects.length === 0) {
      projectsListEl.innerHTML = `
        <div style="text-align:center; padding: 30px; color: #666; font-size: 0.85rem;">
          No projects found. Add your first project using the form!
        </div>
      `;
      return;
    }

    projects.forEach((proj, idx) => {
      const card = document.createElement("div");
      card.className = "manager-card";
      card.id = `card-${proj.id}`;

      const thumbHtml = proj.image
        ? `<img src="${escapeAttr(proj.image)}" alt="Thumbnail" class="manager-thumb" onerror="this.src=''; this.className='manager-thumb-placeholder'; this.textContent='Preview';">`
        : `<div class="manager-thumb-placeholder">MOCKUP</div>`;

      card.innerHTML = `
        <div class="manager-card-left">
          ${thumbHtml}
          <div class="manager-info">
            <h4 class="manager-title">${escapeHtml(proj.title)}</h4>
            <div class="manager-meta">
              <span class="manager-cat-tag">${escapeHtml(proj.category)}</span>
              <span>• ${escapeHtml(proj.mockTitle || "domain.app")}</span>
            </div>
          </div>
        </div>
        <div class="manager-actions">
          <button type="button" class="icon-btn" title="Move Up" ${idx === 0 ? "disabled style='opacity:0.3;cursor:not-allowed;'" : ""} onclick="window.adminActions.moveUp(${idx})">↑</button>
          <button type="button" class="icon-btn" title="Move Down" ${idx === projects.length - 1 ? "disabled style='opacity:0.3;cursor:not-allowed;'" : ""} onclick="window.adminActions.moveDown(${idx})">↓</button>
          <button type="button" class="icon-btn" title="Edit Project" onclick="window.adminActions.editProject('${proj.id}')">✎</button>
          <button type="button" class="icon-btn btn-del" title="Delete Project" onclick="window.adminActions.deleteProject('${proj.id}')">✕</button>
        </div>
      `;

      projectsListEl.appendChild(card);
    });
  }

  // Global action handlers for inline events
  window.adminActions = {
    editProject: function (id) {
      const proj = projects.find(p => p.id === id);
      if (!proj) return;

      // Populate form
      inputId.value = proj.id;
      inputTitle.value = proj.title || "";
      inputMockTitle.value = proj.mockTitle || "";
      inputCategory.value = proj.category || "fullstack";
      inputBadge.value = proj.badge || "";
      inputTags.value = proj.tags || "";
      inputDescDesk.value = proj.descDesktop || "";
      inputDescMob.value = proj.descMobile || "";
      inputSourceUrl.value = proj.sourceUrl || "";
      inputDemoUrl.value = proj.demoUrl || "";

      // Image handling
      if (proj.image && proj.image.startsWith("data:")) {
        currentImageDataUrl = proj.image;
        inputImgUrl.value = "";
        showThumbPreview(currentImageDataUrl);
      } else {
        currentImageDataUrl = "";
        inputImgUrl.value = proj.image || "";
        if (proj.image) {
          showThumbPreview(proj.image);
        } else {
          hideThumbPreview();
        }
      }

      formSubmitBtn.textContent = "Update Project";
      formCancelBtn.style.display = "inline-flex";

      // Highlight active editing card
      document.querySelectorAll(".manager-card").forEach(c => c.classList.remove("is-active-edit"));
      const activeCard = document.getElementById(`card-${id}`);
      if (activeCard) activeCard.classList.add("is-active-edit");

      updateLivePreview();
      projectForm.scrollIntoView({ behavior: "smooth", block: "start" });
    },

    deleteProject: function (id) {
      const proj = projects.find(p => p.id === id);
      if (!proj) return;

      if (confirm(`Are you sure you want to delete "${proj.title}"?`)) {
        projects = projects.filter(p => p.id !== id);
        saveProjectsToStorage();
        renderProjectsList();
        resetForm();
        showToast("Project deleted.", "success");
      }
    },

    moveUp: function (idx) {
      if (idx <= 0) return;
      const temp = projects[idx - 1];
      projects[idx - 1] = projects[idx];
      projects[idx] = temp;
      saveProjectsToStorage();
      renderProjectsList();
    },

    moveDown: function (idx) {
      if (idx >= projects.length - 1) return;
      const temp = projects[idx + 1];
      projects[idx + 1] = projects[idx];
      projects[idx] = temp;
      saveProjectsToStorage();
      renderProjectsList();
    }
  };

  // ==========================================================================
  // Form Submission (Add or Update)
  // ==========================================================================
  projectForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const title = inputTitle.value.trim();
    if (!title) {
      showToast("Please enter a project title.", "error");
      return;
    }

    const editId = inputId.value.trim();
    const finalImage = currentImageDataUrl || inputImgUrl.value.trim() || "";

    const projectData = {
      id: editId || ("proj_" + Date.now().toString(36) + Math.random().toString(36).substr(2, 5)),
      title: title,
      mockTitle: inputMockTitle.value.trim() || "project.app",
      category: inputCategory.value.trim() || "fullstack",
      badge: inputBadge.value.trim() || "Featured Project",
      tags: inputTags.value.trim() || "HTML, CSS, JavaScript",
      descDesktop: inputDescDesk.value.trim() || "Comprehensive web application with clean architecture and responsive user interface.",
      descMobile: inputDescMob.value.trim() || (inputDescDesk.value.trim() ? inputDescDesk.value.trim().substring(0, 100) + "..." : "Responsive web application."),
      image: finalImage,
      sourceUrl: inputSourceUrl.value.trim() || "https://github.com/Sain-t-debug",
      demoUrl: inputDemoUrl.value.trim() || "#contact",
      demoProjectName: title
    };

    if (editId) {
      // Update existing
      const index = projects.findIndex(p => p.id === editId);
      if (index !== -1) {
        projects[index] = projectData;
        showToast("Project updated successfully!", "success");
      }
    } else {
      // Add new project to top of list
      projects.unshift(projectData);
      showToast("New project uploaded and saved!", "success");
    }

    saveProjectsToStorage();
    renderProjectsList();
    resetForm();
  });

  formCancelBtn.addEventListener("click", resetForm);

  function resetForm() {
    inputId.value = "";
    projectForm.reset();
    currentImageDataUrl = "";
    hideThumbPreview();
    formSubmitBtn.textContent = "Upload & Save Project";
    formCancelBtn.style.display = "none";
    document.querySelectorAll(".manager-card").forEach(c => c.classList.remove("is-active-edit"));
    updateLivePreview();
  }

  // ==========================================================================
  // Image Upload, Compression & Drag-and-Drop
  // ==========================================================================
  function handleImageFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      showToast("Please select a valid image file.", "error");
      return;
    }

    // Read and compress image with canvas to keep storage size small (< 100KB)
    const reader = new FileReader();
    reader.onload = function (e) {
      const img = new Image();
      img.onload = function () {
        const maxWidth = 1200;
        const maxHeight = 900;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width / maxWidth > height / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        // High quality compressed JPEG/WebP
        currentImageDataUrl = canvas.toDataURL("image/jpeg", 0.82);
        inputImgUrl.value = "";
        showThumbPreview(currentImageDataUrl);
        updateLivePreview();
        showToast("Image ready and compressed!", "success");
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  if (fileInput) {
    fileInput.addEventListener("change", function (e) {
      if (e.target.files && e.target.files[0]) {
        handleImageFile(e.target.files[0]);
      }
    });
  }

  if (dropBox) {
    ["dragenter", "dragover"].forEach(eventName => {
      dropBox.addEventListener(eventName, e => {
        e.preventDefault();
        e.stopPropagation();
        dropBox.classList.add("drag-over");
      });
    });

    ["dragleave", "drop"].forEach(eventName => {
      dropBox.addEventListener(eventName, e => {
        e.preventDefault();
        e.stopPropagation();
        dropBox.classList.remove("drag-over");
      });
    });

    dropBox.addEventListener("drop", e => {
      const dt = e.dataTransfer;
      if (dt.files && dt.files[0]) {
        handleImageFile(dt.files[0]);
      }
    });
  }

  function showThumbPreview(src) {
    previewImg.src = src;
    previewWrapper.style.display = "inline-block";
  }

  function hideThumbPreview() {
    previewImg.src = "";
    previewWrapper.style.display = "none";
    if (fileInput) fileInput.value = "";
  }

  if (btnRemoveImg) {
    btnRemoveImg.addEventListener("click", () => {
      currentImageDataUrl = "";
      inputImgUrl.value = "";
      hideThumbPreview();
      updateLivePreview();
    });
  }

  if (inputImgUrl) {
    inputImgUrl.addEventListener("input", () => {
      const url = inputImgUrl.value.trim();
      if (url) {
        currentImageDataUrl = "";
        showThumbPreview(url);
      } else {
        hideThumbPreview();
      }
      updateLivePreview();
    });
  }

  // ==========================================================================
  // Real-Time Live Preview Synchronization
  // ==========================================================================
  const reactiveInputs = [
    inputTitle, inputMockTitle, inputCategory, inputBadge,
    inputTags, inputDescDesk, inputDescMob, inputSourceUrl, inputDemoUrl
  ];

  reactiveInputs.forEach(input => {
    if (input) {
      input.addEventListener("input", updateLivePreview);
    }
  });

  function updateLivePreview() {
    const title = inputTitle.value.trim() || "Your Project Title Here";
    const mockTitle = inputMockTitle.value.trim() || "project.app";
    const badge = inputBadge.value.trim() || "Featured Full-Stack";
    const tagsRaw = inputTags.value.trim() || "MongoDB, Express, React, Node.js";
    const descDesk = inputDescDesk.value.trim() || "A brief description of your architecture, features, and key technologies will appear here.";
    const descMob = inputDescMob.value.trim() || descDesk.substring(0, 80) + "...";
    const imgSrc = currentImageDataUrl || inputImgUrl.value.trim();

    liveTitle.textContent = title;
    liveMockTitle.textContent = mockTitle;
    liveBadge.textContent = badge;
    liveDescDesk.textContent = descDesk;
    liveDescMob.textContent = descMob;

    // Tags
    liveTags.innerHTML = "";
    tagsRaw.split(",").map(t => t.trim()).filter(Boolean).forEach(tag => {
      const span = document.createElement("span");
      span.className = "tag-sm";
      span.textContent = tag;
      liveTags.appendChild(span);
    });

    // Image
    if (imgSrc) {
      liveImg.style.display = "block";
      liveImg.src = imgSrc;
    } else {
      liveImg.style.display = "none";
    }

    // Source link
    const source = inputSourceUrl.value.trim();
    if (source) {
      liveSource.href = source;
      liveSource.style.display = "inline-flex";
    } else {
      liveSource.style.display = "none";
    }

    // Demo link
    const demo = inputDemoUrl.value.trim() || "#contact";
    liveDemo.href = demo;
  }

  // ==========================================================================
  // Deployment & Sync Utilities (HTML Generation, Backup & Restore)
  // ==========================================================================

  /**
   * Generates production-ready HTML for all current projects matching index.html format
   */
  function generateProjectsHtml(projectsList) {
    return projectsList.map((proj, idx) => {
      const gradientClass = `preview-gradient-${(idx % 3) + 1}`;
      const tagsHtml = (proj.tags || "")
        .split(",")
        .map(t => t.trim())
        .filter(Boolean)
        .map(t => `              <span class="tag-sm">${escapeHtml(t)}</span>`)
        .join("\n");

      const imgHtml = proj.image
        ? `<div class="mockup-screen">
                  <img src="${escapeAttr(proj.image)}" alt="${escapeAttr(proj.title)} Preview" class="mockup-img" loading="lazy">
                </div>`
        : `<div class="mockup-content">
                  <div class="mock-line line-header"></div>
                  <div class="mock-line line-sub"></div>
                  <div class="mock-cards-row">
                    <div class="mock-mini-card"></div>
                    <div class="mock-mini-card"></div>
                  </div>
                </div>`;

      const demoTarget = proj.demoUrl || "#contact";
      const isContactDemo = demoTarget === "#contact" || demoTarget.startsWith("#");

      return `        <!-- Project ${idx + 1} -->
        <article class="project-card" data-category="${escapeAttr(proj.category || "fullstack")}">
          <div class="project-image-wrapper">
            <div class="project-preview ${gradientClass}">
              <div class="preview-badge">${escapeHtml(proj.badge || "Featured Work")}</div>
              <div class="mockup-window">
                <div class="mockup-bar">
                  <span class="mock-dot red"></span>
                  <span class="mock-dot yellow"></span>
                  <span class="mock-dot green"></span>
                  <span class="mock-title">${escapeHtml(proj.mockTitle || "project.app")}</span>
                </div>
                ${imgHtml}
              </div>
            </div>
          </div>
          <div class="project-info">
            <div class="project-tags">
${tagsHtml}
            </div>
            <h3 class="project-title">${escapeHtml(proj.title)}</h3>
            <p class="project-description">
              <span class="text-desktop">${escapeHtml(proj.descDesktop || "")}</span>
              <span class="text-mobile">${escapeHtml(proj.descMobile || proj.descDesktop || "")}</span>
            </p>
            <div class="project-links">
              <a href="${escapeAttr(proj.sourceUrl || "https://github.com/Sain-t-debug")}" target="_blank" rel="noopener noreferrer" class="link-btn">
                <span>View Source</span> &rarr;
              </a>
              <a href="${escapeAttr(demoTarget)}" ${isContactDemo ? `class="link-btn link-demo" data-project="${escapeAttr(proj.title)}"` : `target="_blank" rel="noopener noreferrer" class="link-btn"`}>
                <span>${isContactDemo ? "Request Demo" : "Live Demo"}</span> &#8599;
              </a>
            </div>
          </div>
        </article>`;
    }).join("\n\n");
  }

  // 1. Copy Projects HTML Code
  if (btnCopyHtml) {
    btnCopyHtml.addEventListener("click", () => {
      const html = generateProjectsHtml(projects);
      navigator.clipboard.writeText(html).then(() => {
        showToast("Projects HTML copied to clipboard!", "success");
      }).catch(() => {
        showToast("Failed to copy. Please allow clipboard permissions.", "error");
      });
    });
  }

  // 2. Download Updated index.html (Bakes projects directly into static file!)
  if (btnDownloadHtml) {
    btnDownloadHtml.addEventListener("click", async () => {
      try {
        btnDownloadHtml.disabled = true;
        btnDownloadHtml.textContent = "Generating...";

        // Fetch current index.html
        const res = await fetch("index.html");
        if (!res.ok) throw new Error("Could not fetch index.html");
        let html = await res.text();

        // Generate updated cards HTML
        const newProjectsCardsHtml = generateProjectsHtml(projects);

        // Replace projects grid content
        const gridRegex = /(<div class="projects-grid">)([\s\S]*?)(<\/div>\s*<\/div>\s*<\/section>)/;
        if (gridRegex.test(html)) {
          html = html.replace(gridRegex, `$1\n${newProjectsCardsHtml}\n      $3`);
        } else {
          showToast("Warning: Could not match exact projects-grid pattern in index.html.", "error");
        }

        // Update All Projects counter in filter tabs
        html = html.replace(
          /(<button class="filter-tab active" data-filter="all"[^>]*>All Projects \()\d+(\)<\/button>)/,
          `$1${projects.length}$2`
        );

        // Trigger file download
        const blob = new Blob([html], { type: "text/html;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "index.html";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showToast("Updated index.html downloaded! Replace your local file and deploy.", "success");
      } catch (err) {
        console.error(err);
        showToast("Error generating index.html file: " + err.message, "error");
      } finally {
        btnDownloadHtml.disabled = false;
        btnDownloadHtml.textContent = "Download Updated index.html";
      }
    });
  }

  // 3. Export JSON Backup
  if (btnExportJson) {
    btnExportJson.addEventListener("click", () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projects, null, 2));
      const a = document.createElement("a");
      a.href = dataStr;
      a.download = `saint-projects-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("Projects backup exported!", "success");
    });
  }

  // 4. Import JSON Backup
  if (btnImportJson && jsonFileInput) {
    btnImportJson.addEventListener("click", () => {
      jsonFileInput.click();
    });

    jsonFileInput.addEventListener("change", e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function (evt) {
        try {
          const imported = JSON.parse(evt.target.result);
          if (Array.isArray(imported)) {
            if (confirm(`Import ${imported.length} projects? This will replace your current project list.`)) {
              projects = imported;
              saveProjectsToStorage();
              renderProjectsList();
              resetForm();
              showToast("Projects imported successfully!", "success");
            }
          } else {
            showToast("Invalid JSON structure: expected an array of projects.", "error");
          }
        } catch (err) {
          showToast("Error parsing JSON file.", "error");
        }
      };
      reader.readAsText(file);
      jsonFileInput.value = "";
    });
  }

  // 5. Reset to Defaults
  if (btnResetDefaults) {
    btnResetDefaults.addEventListener("click", () => {
      if (confirm("Reset to default 3 projects? Any custom projects in local storage will be overwritten.")) {
        projects = [...DEFAULT_PROJECTS];
        saveProjectsToStorage();
        renderProjectsList();
        resetForm();
        showToast("Reset to default portfolio projects.", "success");
      }
    });
  }

  // ==========================================================================
  // Helper Utilities (Toast, Escaping)
  // ==========================================================================
  function showToast(msg, type = "success") {
    const container = document.getElementById("toast-container") || createToastContainer();
    const toast = document.createElement("div");
    toast.className = `admin-toast ${type}`;
    toast.textContent = msg;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      toast.style.transition = "opacity 0.25s, transform 0.25s";
      setTimeout(() => toast.remove(), 260);
    }, 4000);
  }

  function createToastContainer() {
    const el = document.createElement("div");
    el.id = "toast-container";
    el.className = "admin-toast-container";
    document.body.appendChild(el);
    return el;
  }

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

  // Initialize on load
  document.addEventListener("DOMContentLoaded", initAuth);
})();
