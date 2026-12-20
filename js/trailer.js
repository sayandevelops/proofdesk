/* ============================================================
   ProofDesk Site Trailer Popup
   Shows on every website entry & page refresh.
   Pure Vanilla JS — 4 animated scenes covering the whole site.
   ============================================================ */

(function (global) {
  "use strict";

  const SLIDE_MS = 3800;

  const SCENES = [
    {
      step: "01 / 04",
      tag: "Welcome to ProofDesk",
      title: "Skip PDF Resumes. Prove Your Skills.",
      desc: "A clean, blind-first job platform where candidates get judged on real 2-minute work instead of college names or resume templates.",
      image: "assets/office-modern.jpg",
      badge: "Skill-First · Zero Resume",
      highlights: ["No Login Needed", "100% Local Demo", "8 Open Roles"]
    },
    {
      step: "02 / 04",
      tag: "Arena & Explorer",
      title: "Transparent Roles & Live Skill DNA",
      desc: "Triage roles with arrow keys, inspect exact salary bands, honest day-in-the-life splits, and a live SVG radar chart matching your skills.",
      image: "assets/office-dev.jpg",
      badge: "← Skip · ↑ Save · → Apply",
      highlights: ["Exact Salary Bands", "Office Previews", "SVG Skill Radar"]
    },
    {
      step: "03 / 04",
      tag: "Proof-of-Work Engine",
      title: "Earn Badges With 2-Min Challenges",
      desc: "Spot bugs in short code, handle product scenarios, or prioritize urgent tasks. Every score generates a shareable Proof Passport badge.",
      image: "assets/office-design.jpg",
      badge: "Instant Score & Rationale",
      highlights: ["Code / Bug Spot", "Scenario Triage", "Printable PDF Passport"]
    },
    {
      step: "04 / 04",
      tag: "Recruiter Flip-Side",
      title: "Blind Review & Drag-Drop Pipeline",
      desc: "Switch to Recruiter Mode in one click. Drag anonymous Proof Cards across stages and only unmask a candidate's name after shortlisting.",
      image: "assets/office-team.jpg",
      badge: "Bias-Free Shortlisting",
      highlights: ["Drag & Drop Kanban", "Unmask Anytime", "Live Tracker Sync"]
    }
  ];

  let currentIdx = 0;
  let playing = true;
  let timerId = null;

  function clearAuto() {
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function scheduleNext() {
    clearAuto();
    if (!playing) return;
    timerId = setTimeout(() => {
      if (currentIdx < SCENES.length - 1) {
        currentIdx++;
        render();
        scheduleNext();
      } else {
        // Pause gracefully at final slide so user sees the CTA
        playing = false;
        renderControlsOnly();
      }
    }, SLIDE_MS);
  }

  function renderControlsOnly() {
    const playBtn = document.getElementById("trailer-play-btn");
    if (playBtn) playBtn.textContent = playing ? "❚❚ Pause" : "▶ Replay";
    const fill = document.getElementById("trailer-progress-fill");
    if (fill && !playing) {
      fill.style.transition = "none";
      fill.style.width = currentIdx === SCENES.length - 1 ? "100%" : "0%";
    }
  }

  function render() {
    const body = document.getElementById("trailer-modal-body");
    if (!body) return;
    const s = SCENES[currentIdx];
    const isLast = currentIdx === SCENES.length - 1;

    body.innerHTML = `
      <div class="trailer-top">
        <div class="row">
          <img src="assets/proofdesk-logo.jpg" alt="ProofDesk logo" class="brand-logo" style="width:30px;height:30px;border-radius:8px;" />
          <strong style="font-size:14.5px; letter-spacing:-0.01em;">ProofDesk Tour</strong>
          <span class="chip mono" style="font-size:11px; padding:2px 8px;">${s.step}</span>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="trailer-skip-top" aria-label="Skip trailer">Skip ✕</button>
      </div>

      <div class="trailer-stage">
        <img src="${s.image}" alt="${s.tag}" class="trailer-img" key="${currentIdx}" />
        <div class="trailer-stage-scrim"></div>
        <div class="trailer-stage-badges">
          <span class="media-badge">${s.badge}</span>
          <span class="media-salary" style="background:rgba(15,23,42,0.82);">${s.tag}</span>
        </div>
      </div>

      <div class="trailer-progress-bar">
        <div class="trailer-progress-fill" id="trailer-progress-fill" style="width:0%;"></div>
      </div>

      <div class="trailer-body">
        <h2 class="trailer-title" id="trailer-modal-title">${s.title}</h2>
        <p class="muted" style="font-size:14.5px;">${s.desc}</p>
        <div class="row-wrap" style="padding-top:2px;">
          ${s.highlights.map(h => `<span class="chip chip-accent">✓ ${h}</span>`).join("")}
        </div>
      </div>

      <div class="trailer-footer">
        <div class="row">
          <button type="button" class="icon-btn" id="trailer-prev-btn" ${currentIdx === 0 ? "disabled" : ""} aria-label="Previous scene">←</button>
          <div class="trailer-dots" role="tablist" aria-label="Trailer scenes">
            ${SCENES.map((_, i) => `
              <button type="button" class="trailer-dot ${i === currentIdx ? "is-active" : ""}" data-trailer-dot="${i}" aria-label="Scene ${i + 1}"></button>
            `).join("")}
          </div>
          <button type="button" class="icon-btn" id="trailer-next-btn" ${isLast ? "disabled" : ""} aria-label="Next scene">→</button>
        </div>

        <div class="row">
          <button type="button" class="btn btn-secondary btn-sm" id="trailer-play-btn">
            ${playing ? "❚❚ Pause" : "▶ Play"}
          </button>
          <button type="button" class="btn btn-primary" id="trailer-enter-btn">
            ${isLast ? "Start Exploring →" : "Enter Site →"}
          </button>
        </div>
      </div>
    `;

    // Restart progress animation cleanly
    const fill = document.getElementById("trailer-progress-fill");
    if (fill && playing) {
      requestAnimationFrame(() => {
        fill.style.transition = `width ${SLIDE_MS}ms linear`;
        fill.style.width = "100%";
      });
    }

    body.querySelector("#trailer-skip-top").addEventListener("click", close);
    body.querySelector("#trailer-enter-btn").addEventListener("click", close);

    body.querySelector("#trailer-prev-btn").addEventListener("click", () => {
      if (currentIdx > 0) {
        currentIdx--;
        playing = false;
        clearAuto();
        render();
      }
    });

    body.querySelector("#trailer-next-btn").addEventListener("click", () => {
      if (currentIdx < SCENES.length - 1) {
        currentIdx++;
        playing = false;
        clearAuto();
        render();
      }
    });

    body.querySelector("#trailer-play-btn").addEventListener("click", () => {
      if (!playing && currentIdx === SCENES.length - 1) {
        currentIdx = 0;
      }
      playing = !playing;
      render();
      scheduleNext();
    });

    body.querySelectorAll("[data-trailer-dot]").forEach(btn => {
      btn.addEventListener("click", () => {
        currentIdx = Number(btn.dataset.trailerDot);
        playing = false;
        clearAuto();
        render();
      });
    });
  }

  function open() {
    const modal = document.getElementById("trailer-modal");
    if (!modal) return;
    currentIdx = 0;
    playing = true;
    modal.hidden = false;
    render();
    scheduleNext();
  }

  function close() {
    clearAuto();
    const modal = document.getElementById("trailer-modal");
    if (modal) modal.hidden = true;
  }

  global.NoResumeTrailer = {
    open,
    close
  };
})(window);
