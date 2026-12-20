/* ============================================================
   NoResume App Controller — Event Delegation, Drag & Drop,
   Mode Switcher, Theme Toggle, Keyboard Shortcuts & Toasts
   ============================================================ */

(function (global) {
  "use strict";

  const NAV_ITEMS = {
    candidate: [
      { id: "arena", label: "Arena" },
      { id: "explorer", label: "Explorer" },
      { id: "passport", label: "Proof Passport" },
      { id: "tracker", label: "Tracker" },
      { id: "about", label: "About" }
    ],
    recruiter: [
      { id: "pipeline", label: "Blind Pipeline" },
      { id: "post", label: "Post Role" },
      { id: "analytics", label: "Analytics" },
      { id: "about", label: "About" }
    ]
  };

  const ui = {
    view: "arena",
    arenaIndex: 0,
    filters: {
      query: "",
      track: "All",
      workMode: "All",
      minSalary: 0,
      savedOnly: false
    }
  };

  let draggingSubId = null;

  function toast(message, kind) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = `toast ${kind ? "is-" + kind : ""}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 180ms ease";
      setTimeout(() => el.remove(), 200);
    }, 2800);
  }

  function renderNav() {
    const state = global.NoResumeStore.getState();
    const items = NAV_ITEMS[state.mode] || NAV_ITEMS.candidate;
    const mySubsCount = state.submissions.filter(s => s.isCurrentUser).length;
    const totalSubsCount = state.submissions.length;

    const buildHTML = () =>
      items
        .map(item => {
          const active = ui.view === item.id ? "is-active" : "";
          let badge = "";
          if (item.id === "tracker" && mySubsCount > 0) {
            badge = `<span class="nav-badge">${mySubsCount}</span>`;
          } else if (item.id === "pipeline" && totalSubsCount > 0) {
            badge = `<span class="nav-badge">${totalSubsCount}</span>`;
          }
          return `<button type="button" class="nav-btn ${active}" data-nav="${item.id}">${item.label}${badge}</button>`;
        })
        .join("");

    const desktopNav = document.getElementById("main-nav");
    const mobileNav = document.getElementById("mobile-nav");
    if (desktopNav) desktopNav.innerHTML = buildHTML();
    if (mobileNav) mobileNav.innerHTML = buildHTML();

    document.getElementById("mode-candidate-btn")?.classList.toggle("is-active", state.mode === "candidate");
    document.getElementById("mode-recruiter-btn")?.classList.toggle("is-active", state.mode === "recruiter");
  }

  function renderView() {
    const state = global.NoResumeStore.getState();
    const container = document.getElementById("app-view");
    if (!container) return;

    renderNav();

    switch (ui.view) {
      case "arena":
        container.innerHTML = global.NoResumeViews.renderArena(state, ui);
        break;
      case "explorer":
        container.innerHTML = global.NoResumeViews.renderExplorer(state, ui);
        bindExplorerInputs();
        break;
      case "passport":
        container.innerHTML = global.NoResumeViews.renderPassport(state);
        bindPassportForm();
        break;
      case "tracker":
        container.innerHTML = global.NoResumeViews.renderTracker(state);
        break;
      case "pipeline":
        container.innerHTML = global.NoResumeViews.renderPipeline(state);
        bindKanbanDragDrop();
        break;
      case "post":
        container.innerHTML = global.NoResumeViews.renderPostRole(state);
        bindPostRoleForm();
        break;
      case "analytics":
        container.innerHTML = global.NoResumeViews.renderAnalytics(state);
        break;
      case "about":
        container.innerHTML = global.NoResumeViews.renderAbout();
        break;
      default:
        ui.view = state.mode === "recruiter" ? "pipeline" : "arena";
        renderView();
        return;
    }

    updateStorageStats();
  }

  function navigate(viewId) {
    const state = global.NoResumeStore.getState();
    if (NAV_ITEMS.recruiter.some(i => i.id === viewId) && state.mode !== "recruiter") {
      state.mode = "recruiter";
      global.NoResumeStore.save(state);
    } else if (NAV_ITEMS.candidate.some(i => i.id === viewId) && state.mode !== "candidate") {
      state.mode = "candidate";
      global.NoResumeStore.save(state);
    }
    ui.view = viewId;
    window.scrollTo({ top: 0, behavior: "smooth" });
    renderView();
  }

  function switchMode(mode) {
    const state = global.NoResumeStore.getState();
    state.mode = mode;
    global.NoResumeStore.save(state);
    ui.view = mode === "recruiter" ? "pipeline" : "arena";
    renderView();
    toast(mode === "recruiter" ? "Switched to Recruiter Mode (Blind Queue)" : "Switched to Candidate Mode", "info");
  }

  function updateStorageStats() {
    const el = document.getElementById("storage-stats");
    if (!el) return;
    const state = global.NoResumeStore.getState();
    el.innerHTML = `
      <div class="storage-stat"><strong>${state.jobs.length}</strong><span>Roles</span></div>
      <div class="storage-stat"><strong>${state.submissions.length}</strong><span>Proofs</span></div>
      <div class="storage-stat"><strong>${state.savedJobIds.length}</strong><span>Saved</span></div>
    `;
  }

  /* ---------------- View-Specific Input Bindings ---------------- */
  function bindExplorerInputs() {
    const qInput = document.getElementById("filter-query");
    const trackSel = document.getElementById("filter-track");
    const modeSel = document.getElementById("filter-mode");
    const salSel = document.getElementById("filter-salary");

    if (qInput) {
      qInput.addEventListener("input", () => {
        ui.filters.query = qInput.value;
        const pos = qInput.selectionStart;
        renderView();
        const nextInput = document.getElementById("filter-query");
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }
    if (trackSel) {
      trackSel.addEventListener("change", () => {
        ui.filters.track = trackSel.value;
        renderView();
      });
    }
    if (modeSel) {
      modeSel.addEventListener("change", () => {
        ui.filters.workMode = modeSel.value;
        renderView();
      });
    }
    if (salSel) {
      salSel.addEventListener("change", () => {
        ui.filters.minSalary = Number(salSel.value);
        renderView();
      });
    }
  }

  function bindPassportForm() {
    const form = document.getElementById("passport-form");
    if (!form) return;
    form.addEventListener("submit", e => {
      e.preventDefault();
      global.NoResumeStore.updateCandidate({
        realName: document.getElementById("cand-name").value.trim() || "Anonymous Builder",
        college: document.getElementById("cand-college").value.trim() || "Independent",
        headline: document.getElementById("cand-headline").value.trim()
      });
      toast("Proof Passport profile updated locally!");
      renderView();
    });
  }

  function bindKanbanDragDrop() {
    document.querySelectorAll(".applicant-card").forEach(card => {
      card.addEventListener("dragstart", () => {
        draggingSubId = card.dataset.subId;
        card.classList.add("is-dragging");
      });
      card.addEventListener("dragend", () => {
        card.classList.remove("is-dragging");
        document.querySelectorAll(".kanban-col").forEach(col => col.classList.remove("is-drag-over"));
      });
    });

    document.querySelectorAll(".kanban-col").forEach(col => {
      col.addEventListener("dragover", e => {
        e.preventDefault();
        col.classList.add("is-drag-over");
      });
      col.addEventListener("dragleave", () => {
        col.classList.remove("is-drag-over");
      });
      col.addEventListener("drop", e => {
        e.preventDefault();
        col.classList.remove("is-drag-over");
        const nextStage = col.dataset.stage;
        if (draggingSubId && nextStage) {
          global.NoResumeStore.updateSubmissionStage(draggingSubId, nextStage);
          draggingSubId = null;
          toast(`Moved candidate to ${nextStage.toUpperCase()}`);
          renderView();
        }
      });
    });
  }

  function bindPostRoleForm() {
    const form = document.getElementById("post-role-form");
    if (!form) return;

    const sliderIds = ["build", "collab", "meetings", "learn"];
    const updateSplitBadge = () => {
      let sum = 0;
      sliderIds.forEach(id => {
        const val = Number(document.getElementById(`split-${id}`).value);
        document.getElementById(`split-${id}-val`).textContent = `${val}%`;
        sum += val;
      });
      const badge = document.getElementById("split-total-badge");
      badge.textContent = sum === 100 ? "Total: 100%" : `Raw: ${sum}% (will auto-normalize)`;
    };

    sliderIds.forEach(id => {
      document.getElementById(`split-${id}`).addEventListener("input", updateSplitBadge);
    });

    form.addEventListener("submit", e => {
      e.preventDefault();
      const company = document.getElementById("job-company").value.trim();
      const title = document.getElementById("job-title").value.trim();
      const track = document.getElementById("job-track").value;
      const workMode = document.getElementById("job-mode").value;
      const salaryMin = Number(document.getElementById("job-sal-min").value);
      const salaryMax = Math.max(salaryMin, Number(document.getElementById("job-sal-max").value));
      const summary = document.getElementById("job-summary").value.trim();

      // Normalize daySplit to sum to 100
      const raw = {
        build: Number(document.getElementById("split-build").value),
        collab: Number(document.getElementById("split-collab").value),
        meetings: Number(document.getElementById("split-meetings").value),
        learn: Number(document.getElementById("split-learn").value)
      };
      const sum = raw.build + raw.collab + raw.meetings + raw.learn || 100;
      const build = Math.round((raw.build / sum) * 100);
      const collab = Math.round((raw.collab / sum) * 100);
      const meetings = Math.round((raw.meetings / sum) * 100);
      const learn = Math.max(0, 100 - build - collab - meetings);

      const palette = ["#10b981", "#0ea5e9", "#8b5cf6", "#f59e0b", "#ec4899", "#14b8a6"];
      const color = palette[Math.floor(Math.random() * palette.length)];
      const initials = company
        .split(/\s+/)
        .slice(0, 2)
        .map(w => w[0] || "")
        .join("")
        .toUpperCase() || "PD";

      const newJob = {
        id: "job_custom_" + Date.now().toString(36),
        company,
        initials,
        color,
        title,
        track,
        location: `${workMode} · Custom Role`,
        workMode,
        level: "Entry / Junior",
        salaryMin,
        salaryMax,
        currency: "LPA",
        tags: [track, workMode, "Proof-First"],
        image:
          track === "Design"
            ? "assets/office-design.jpg"
            : track === "Product" || track === "Data"
            ? "assets/office-team.jpg"
            : track === "Backend" || track === "Security"
            ? "assets/office-modern.jpg"
            : "assets/office-dev.jpg",
        greenFlags: ["Transparent salary band", "Skill-first hiring", "Zero PDF gatekeeping"],
        summary,
        daySplit: { build, collab, meetings, learn },
        skills: {
          Frontend: track === "Frontend" ? 88 : 58,
          Logic: 78,
          Design: track === "Design" ? 90 : 62,
          Systems: track === "Backend" || track === "Security" ? 88 : 65,
          Comms: track === "Product" ? 92 : 74
        },
        challenge: {
          type: "scenario",
          title: document.getElementById("ch-title").value.trim(),
          prompt: document.getElementById("ch-prompt").value.trim(),
          timeLimitSec: 90,
          code: null,
          options: [
            document.getElementById("ch-opt-a").value.trim(),
            document.getElementById("ch-opt-b").value.trim(),
            document.getElementById("ch-opt-c").value.trim()
          ],
          correctIndex: Number(document.getElementById("ch-correct").value),
          explanation: document.getElementById("ch-explain").value.trim()
        }
      };

      global.NoResumeStore.addJob(newJob);
      toast(`Published "${title}" with custom micro-challenge!`);
      ui.arenaIndex = 0;
      navigate("pipeline");
    });
  }

  /* ---------------- Global Event Delegation ---------------- */
  function bindGlobalEvents() {
    document.addEventListener("click", e => {
      const navTarget = e.target.closest("[data-nav]");
      if (navTarget) {
        e.preventDefault();
        navigate(navTarget.dataset.nav);
        return;
      }

      const modeTarget = e.target.closest("[data-mode]");
      if (modeTarget) {
        switchMode(modeTarget.dataset.mode);
        return;
      }

      const closeModalTarget = e.target.closest("[data-close-modal]");
      if (closeModalTarget) {
        const id = closeModalTarget.dataset.closeModal;
        const m = document.getElementById(id);
        if (m) m.hidden = true;
        return;
      }

      const actionTarget = e.target.closest("[data-action]");
      if (actionTarget) {
        handleAction(actionTarget.dataset.action, actionTarget.dataset);
      }
    });

    // Stage dropdown change inside Kanban
    document.addEventListener("change", e => {
      const moveSel = e.target.closest('[data-action="move-stage"]');
      if (moveSel) {
        global.NoResumeStore.updateSubmissionStage(moveSel.dataset.subId, moveSel.value);
        toast(`Stage updated to ${moveSel.value.toUpperCase()}`);
        renderView();
      }
    });

    // Settings modal
    document.getElementById("settings-btn").addEventListener("click", () => {
      updateStorageStats();
      document.getElementById("settings-modal").hidden = false;
    });

    // Backdrop clicks close modals
    ["challenge-modal", "detail-modal", "settings-modal", "trailer-modal"].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("click", e => {
          if (e.target === el) {
            if (id === "challenge-modal") global.NoResumeChallenges.close();
            else if (id === "trailer-modal") global.NoResumeTrailer.close();
            else el.hidden = true;
          }
        });
      }
    });

    // Export JSON
    document.getElementById("export-data-btn").addEventListener("click", () => {
      const blob = new Blob([global.NoResumeStore.exportJSON()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "proofdesk-state.json";
      a.click();
      URL.revokeObjectURL(url);
      toast("Exported local state as JSON.");
    });

    // Import JSON
    document.getElementById("import-data-input").addEventListener("change", e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          global.NoResumeStore.importJSON(String(reader.result));
          const s = global.NoResumeStore.getState();
          ui.view = s.mode === "recruiter" ? "pipeline" : "arena";
          document.getElementById("settings-modal").hidden = true;
          renderView();
          toast("State imported successfully!");
        } catch (err) {
          toast(err.message || "Could not import file.", "error");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    // Reset Demo Data
    document.getElementById("reset-demo-btn").addEventListener("click", () => {
      global.NoResumeStore.reset();
      ui.arenaIndex = 0;
      ui.view = "arena";
      ui.filters = { query: "", track: "All", workMode: "All", minSalary: 0, savedOnly: false };
      document.getElementById("settings-modal").hidden = true;
      renderView();
      toast("Fresh demo data restored!");
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", e => {
      const tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      if (e.key === "Escape") {
        global.NoResumeChallenges.close();
        global.NoResumeTrailer?.close();
        document.getElementById("detail-modal").hidden = true;
        document.getElementById("settings-modal").hidden = true;
        return;
      }

      // Arena shortcuts only when no modal is open
      const modalOpen =
        !document.getElementById("challenge-modal").hidden ||
        !document.getElementById("detail-modal").hidden ||
        !document.getElementById("settings-modal").hidden ||
        !document.getElementById("trailer-modal").hidden;
      if (ui.view !== "arena" || modalOpen) return;

      const state = global.NoResumeStore.getState();
      const available = state.jobs.filter(j => !state.skippedJobIds.includes(j.id));
      const job = available[Math.max(0, Math.min(ui.arenaIndex, available.length - 1))];
      if (!job) return;

      if (e.key === "ArrowLeft") {
        handleAction("arena-skip", { jobId: job.id });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        handleAction("toggle-save", { jobId: job.id });
      } else if (e.key === "ArrowRight") {
        handleAction("start-challenge", { jobId: job.id });
      }
    });
  }

  function handleAction(action, dataset) {
    const jobId = dataset.jobId;
    if (action === "arena-skip") {
      const card = document.getElementById("arena-active-card");
      if (card) card.classList.add("swipe-left");
      setTimeout(() => {
        global.NoResumeStore.skipJob(jobId);
        renderView();
      }, 170);
      return;
    }

    if (action === "reset-skipped") {
      global.NoResumeStore.resetSkipped();
      ui.arenaIndex = 0;
      renderView();
      toast("Skipped roles restored to Arena!");
      return;
    }

    if (action === "toggle-save") {
      const saved = global.NoResumeStore.toggleSaved(jobId);
      toast(saved ? "Role saved to shortlist!" : "Removed from saved.");
      renderView();
      return;
    }

    if (action === "start-challenge") {
      const job = global.NoResumeStore.getJobById(jobId);
      if (!job) return;
      global.NoResumeChallenges.open(job, () => {
        toast(`Proof Card submitted for ${job.company}!`);
        renderView();
      });
      return;
    }

    if (action === "start-challenge-from-detail") {
      document.getElementById("detail-modal").hidden = true;
      handleAction("start-challenge", { jobId });
      return;
    }

    if (action === "open-detail") {
      const job = global.NoResumeStore.getJobById(jobId);
      if (!job) return;
      const body = document.getElementById("detail-modal-body");
      body.innerHTML = global.NoResumeViews.renderJobDetailModal(global.NoResumeStore.getState(), job);
      document.getElementById("detail-modal").hidden = false;
      return;
    }

    if (action === "toggle-saved-filter") {
      ui.filters.savedOnly = !ui.filters.savedOnly;
      renderView();
      return;
    }

    if (action === "clear-filters") {
      ui.filters = { query: "", track: "All", workMode: "All", minSalary: 0, savedOnly: false };
      renderView();
      return;
    }

    if (action === "print-passport") {
      window.print();
      return;
    }

    if (action === "toggle-unmask") {
      const updated = global.NoResumeStore.toggleUnmask(dataset.subId);
      if (updated) {
        toast(updated.unmasked ? `Identity revealed: ${updated.applicantName}` : "Candidate identity re-masked.", "info");
        renderView();
      }
      return;
    }

    if (action === "open-trailer") {
      global.NoResumeTrailer?.open();
      return;
    }

    if (action === "delete-job") {
      global.NoResumeStore.deleteJob(jobId);
      toast("Role removed locally.");
      renderView();
    }
  }

  function init() {
    const state = global.NoResumeStore.load();
    ui.view = state.mode === "recruiter" ? "pipeline" : "arena";
    bindGlobalEvents();
    renderView();
    // Show full-site trailer popup on every entry & page refresh
    global.NoResumeTrailer?.open();
  }

  global.NoResumeApp = {
    init,
    navigate,
    switchMode,
    toast
  };

  document.addEventListener("DOMContentLoaded", init);
})(window);
