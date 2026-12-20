/* ============================================================
   NoResume Micro-Challenge Engine
   Supports 3 interactive challenge modes:
     1) code-spot      (debug/identify issue in snippet)
     2) scenario       (product/UX/strategy judgment)
     3) priority-rank  (reorder 4 tasks from highest to lowest)
   ============================================================ */

(function (global) {
  "use strict";

  let activeTimer = null;
  let startedAt = 0;
  let currentJob = null;
  let selectedOption = null;
  let rankOrder = [];
  let onCompleteCallback = null;

  function escapeHTML(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stopTimer() {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
  }

  function formatTypeLabel(type) {
    if (type === "code-spot") return "Code / Bug Spot";
    if (type === "priority-rank") return "Priority Triage";
    return "Real-World Scenario";
  }

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function open(job, onComplete) {
    stopTimer();
    currentJob = job;
    selectedOption = null;
    onCompleteCallback = onComplete || null;
    startedAt = Date.now();

    const ch = job.challenge;
    if (ch.type === "priority-rank" && Array.isArray(ch.items)) {
      rankOrder = ch.items.map((_, idx) => idx);
      // Slight deterministic shuffle if already in correctOrder
      if (JSON.stringify(rankOrder) === JSON.stringify(ch.correctOrder)) {
        rankOrder = [rankOrder[2], rankOrder[0], rankOrder[3], rankOrder[1]].filter(v => v !== undefined);
      }
    } else {
      rankOrder = [];
    }

    renderChallenge();
    const modal = document.getElementById("challenge-modal");
    modal.hidden = false;

    const limit = ch.timeLimitSec || 90;
    activeTimer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const remaining = Math.max(0, limit - elapsed);
      const pill = document.getElementById("challenge-timer");
      const bar = document.getElementById("challenge-progress");
      if (pill) {
        pill.textContent = formatSec(remaining);
        pill.style.color = remaining <= 15 ? "var(--danger)" : "";
      }
      if (bar) {
        bar.style.width = `${Math.min(100, (elapsed / limit) * 100)}%`;
      }
    }, 500);
  }

  function close() {
    stopTimer();
    const modal = document.getElementById("challenge-modal");
    if (modal) modal.hidden = true;
    currentJob = null;
  }

  function renderChallenge() {
    const body = document.getElementById("challenge-modal-body");
    if (!body || !currentJob) return;
    const ch = currentJob.challenge;

    let interactionHTML = "";

    if (ch.type === "priority-rank") {
      interactionHTML = `
        <div class="stack-sm" id="rank-list">
          ${rankOrder
            .map((itemIdx, pos) => `
              <div class="rank-item">
                <div class="row" style="min-width:0;">
                  <span class="rank-num">${pos + 1}</span>
                  <span>${escapeHTML(ch.items[itemIdx])}</span>
                </div>
                <div class="row" style="flex-shrink:0;">
                  <button type="button" class="icon-btn" data-rank-move="up" data-pos="${pos}" ${pos === 0 ? "disabled" : ""} title="Move up" aria-label="Move item up">↑</button>
                  <button type="button" class="icon-btn" data-rank-move="down" data-pos="${pos}" ${pos === rankOrder.length - 1 ? "disabled" : ""} title="Move down" aria-label="Move item down">↓</button>
                </div>
              </div>
            `)
            .join("")}
        </div>
        <p class="small muted">Use ↑ and ↓ arrows to order items from <strong>#1 Most Urgent</strong> to <strong>#${rankOrder.length} Lowest Priority</strong>.</p>
      `;
    } else {
      const letters = ["A", "B", "C", "D"];
      interactionHTML = `
        ${ch.code ? `<pre class="code-snippet"><code>${escapeHTML(ch.code)}</code></pre>` : ""}
        <div class="option-list" id="challenge-options">
          ${ch.options
            .map((opt, idx) => `
              <button type="button" class="option-btn ${selectedOption === idx ? "is-selected" : ""}" data-option-idx="${idx}">
                <span class="option-key">${letters[idx] || idx + 1}</span>
                <span>${escapeHTML(opt)}</span>
              </button>
            `)
            .join("")}
        </div>
      `;
    }

    body.innerHTML = `
      <div class="modal-header">
        <div>
          <p class="eyebrow">${escapeHTML(currentJob.company)} · ${escapeHTML(formatTypeLabel(ch.type))}</p>
          <h2 id="challenge-modal-title">${escapeHTML(ch.title)}</h2>
        </div>
        <div class="row">
          <span class="timer-pill" id="challenge-timer">${formatSec(ch.timeLimitSec || 90)}</span>
          <button type="button" class="icon-btn" id="challenge-close-btn" aria-label="Close challenge">✕</button>
        </div>
      </div>
      <div class="progress-track"><div class="progress-fill" id="challenge-progress" style="width:0%"></div></div>
      <div class="modal-body stack-md">
        <p style="font-size:15.5px;">${escapeHTML(ch.prompt)}</p>
        ${interactionHTML}
        <div class="row-between" style="padding-top:8px; border-top:1px solid var(--border);">
          <span class="small muted">No resume sent — only your verified Proof Card.</span>
          <div class="row">
            <button type="button" class="btn btn-ghost" id="challenge-cancel-btn">Cancel</button>
            <button type="button" class="btn btn-primary" id="challenge-submit-btn" ${ch.type !== "priority-rank" && selectedOption === null ? "disabled" : ""}>
              Submit Proof Card →
            </button>
          </div>
        </div>
      </div>
    `;

    // Wire listeners inside modal
    body.querySelector("#challenge-close-btn").addEventListener("click", close);
    body.querySelector("#challenge-cancel-btn").addEventListener("click", close);
    body.querySelector("#challenge-submit-btn").addEventListener("click", evaluateAndSave);

    body.querySelectorAll("[data-option-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        selectedOption = Number(btn.dataset.optionIdx);
        body.querySelectorAll("[data-option-idx]").forEach(b => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        const submitBtn = body.querySelector("#challenge-submit-btn");
        if (submitBtn) submitBtn.disabled = false;
      });
    });

    body.querySelectorAll("[data-rank-move]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pos = Number(btn.dataset.pos);
        const dir = btn.dataset.rankMove;
        const swapPos = dir === "up" ? pos - 1 : pos + 1;
        if (swapPos < 0 || swapPos >= rankOrder.length) return;
        const temp = rankOrder[pos];
        rankOrder[pos] = rankOrder[swapPos];
        rankOrder[swapPos] = temp;
        renderChallenge();
      });
    });
  }

  function evaluateAndSave() {
    if (!currentJob) return;
    stopTimer();
    const ch = currentJob.challenge;
    const elapsedSec = Math.max(5, Math.floor((Date.now() - startedAt) / 1000));
    const limit = ch.timeLimitSec || 90;
    const speedBonus = elapsedSec <= limit * 0.6 ? 8 : elapsedSec <= limit ? 4 : 0;

    let score = 0;
    let passed = false;

    if (ch.type === "priority-rank") {
      let exactMatches = 0;
      ch.correctOrder.forEach((expectedIdx, pos) => {
        if (rankOrder[pos] === expectedIdx) exactMatches++;
      });
      const base = Math.round((exactMatches / ch.correctOrder.length) * 90);
      score = Math.min(99, Math.max(45, base + speedBonus));
      passed = exactMatches >= 2;
    } else {
      if (selectedOption === ch.correctIndex) {
        score = Math.min(99, 90 + speedBonus);
        passed = true;
      } else {
        score = 52 + Math.floor(speedBonus / 2);
        passed = false;
      }
    }

    const entry = global.NoResumeStore.recordSubmission({
      jobId: currentJob.id,
      score,
      timeSec: elapsedSec,
      challengeType: ch.type
    });

    renderResult(entry, passed, ch.explanation);
    if (typeof onCompleteCallback === "function") {
      onCompleteCallback(entry, currentJob);
    }
  }

  function renderResult(entry, passed, explanation) {
    const body = document.getElementById("challenge-modal-body");
    if (!body || !currentJob) return;

    body.innerHTML = `
      <div class="modal-header">
        <div>
          <p class="eyebrow">Proof Card Generated</p>
          <h2 id="challenge-modal-title">${escapeHTML(currentJob.title)}</h2>
        </div>
        <button type="button" class="icon-btn" id="result-close-btn" aria-label="Close">✕</button>
      </div>
      <div class="modal-body stack-md">
        <div class="result-banner ${passed ? "" : "is-warn"}">
          <div class="row-between">
            <strong style="font-size:17px;">
              ${passed ? "Strong Proof Submitted ✓" : "Proof Submitted — Room to Sharpen"}
            </strong>
            <span class="proof-score">${entry.score}/100</span>
          </div>
          <p class="small">
            Entered <strong>${escapeHTML(currentJob.company)}</strong>'s blind review queue as
            <span class="mono"><strong>${escapeHTML(entry.applicantAlias)}</strong></span>
            in <strong>${entry.timeSec}s</strong>. Your name &amp; college remain masked until shortlisted.
          </p>
        </div>

        <div class="card" style="background:var(--bg-input);">
          <p class="eyebrow" style="color:var(--info);">Hiring Team Rationale</p>
          <p>${escapeHTML(explanation)}</p>
        </div>

        <div class="row-between" style="padding-top:8px; border-top:1px solid var(--border);">
          <button type="button" class="btn btn-secondary" id="result-passport-btn">View Proof Passport</button>
          <button type="button" class="btn btn-primary" id="result-done-btn">Back to Arena</button>
        </div>
      </div>
    `;

    body.querySelector("#result-close-btn").addEventListener("click", close);
    body.querySelector("#result-done-btn").addEventListener("click", close);
    body.querySelector("#result-passport-btn").addEventListener("click", () => {
      close();
      if (global.NoResumeApp && typeof global.NoResumeApp.navigate === "function") {
        global.NoResumeApp.navigate("passport");
      }
    });
  }

  global.NoResumeChallenges = {
    open,
    close,
    formatTypeLabel,
    escapeHTML
  };
})(window);
