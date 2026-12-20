/* ============================================================
   NoResume Views — Pure DOM String Renderers (Safe Escaping)
   Candidate Mode: Arena, Explorer, Proof Passport, Tracker
   Recruiter Mode: Blind Pipeline (Kanban), Post Role, Analytics
   ============================================================ */

(function (global) {
  "use strict";

  const esc = str =>
    String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const STAGE_META = {
    submitted: { label: "New Proof", chip: "chip-info" },
    shortlisted: { label: "Shortlisted", chip: "chip-violet" },
    interview: { label: "Interview", chip: "chip-warn" },
    offer: { label: "Offer", chip: "chip-accent" }
  };

  function formatSalary(job) {
    return `${job.salaryMin}–${job.salaryMax} ${job.currency || "LPA"}`;
  }

  function getJobImage(job) {
    if (job && job.image) return job.image;
    const track = (job && job.track) || "";
    if (track === "Design") return "assets/office-design.jpg";
    if (track === "Product" || track === "Data") return "assets/office-team.jpg";
    if (track === "Backend" || track === "Security") return "assets/office-modern.jpg";
    return "assets/office-dev.jpg";
  }

  function renderDaySplit(split) {
    const meta = global.NoResumeSeed.DAY_SPLIT_META;
    const bar = meta
      .map(m => {
        const pct = Number(split[m.key] || 0);
        return `<div class="split-seg" style="width:${pct}%; background:${m.color};" title="${m.label}: ${pct}%"></div>`;
      })
      .join("");
    const legend = meta
      .map(m => `<span><span class="legend-dot" style="background:${m.color};"></span>${m.label} <strong>${split[m.key] || 0}%</strong></span>`)
      .join("");
    return `<div class="split-bar">${bar}</div><div class="split-legend">${legend}</div>`;
  }

  /* ================= CANDIDATE: ARENA (TRIAGE DECK) ================= */
  function renderArena(state, ui) {
    const available = state.jobs.filter(j => !state.skippedJobIds.includes(j.id));
    const userSubs = state.submissions.filter(s => s.isCurrentUser);
    const savedCount = state.savedJobIds.length;

    if (available.length === 0) {
      return `
        <div class="empty-state">
          <p class="eyebrow">Arena Complete</p>
          <h2>You triaged every active role!</h2>
          <p class="muted">You can bring back skipped roles or explore your saved roles in the Studio Grid.</p>
          <div class="row-wrap" style="justify-content:center;">
            <button type="button" class="btn btn-primary" data-action="reset-skipped">↺ Reload Skipped Roles</button>
            <button type="button" class="btn btn-secondary" data-nav="explorer">Open Studio Explorer</button>
          </div>
        </div>
      `;
    }

    const idx = Math.max(0, Math.min(ui.arenaIndex || 0, available.length - 1));
    const job = available[idx];
    const isSaved = state.savedJobIds.includes(job.id);
    const existingSub = userSubs.find(s => s.jobId === job.id);
    const matchPct = global.NoResumeStore.computeSkillMatch(state.candidate.skills, job.skills);
    const radarSVG = global.NoResumeRadar.renderSVG(state.candidate.skills, job.skills, { size: 256 });

    return `
      <div class="section-header">
        <div>
          <p class="eyebrow">No PDF Resumes · Blind-First Matching</p>
          <h1 class="section-title">Role Arena</h1>
          <p class="section-sub">Triage transparent roles one by one. Complete a 2-minute micro-challenge to submit an anonymous Proof Card.</p>
        </div>
        <div class="row">
          <span class="chip chip-info">${idx + 1} / ${available.length} in queue</span>
          <span class="chip">${savedCount} saved</span>
          <span class="chip chip-accent">${userSubs.length} proofs</span>
        </div>
      </div>

      <div class="arena-layout">
        <article class="arena-card" id="arena-active-card">
          <div class="arena-card-media">
            <img src="${esc(getJobImage(job))}" alt="${esc(job.company)} modern workspace" />
            <div class="media-overlay-top">
              <span class="media-badge">${esc(job.workMode)} · ${esc(job.track)}</span>
              <span class="media-salary">${esc(formatSalary(job))}</span>
            </div>
          </div>

          <div class="arena-card-body">
            <div class="row-between">
              <div class="row" style="min-width:0;">
                <div class="company-badge" style="background:${esc(job.color)};">${esc(job.initials)}</div>
                <div style="min-width:0;">
                  <p class="small muted">${esc(job.company)} · ${esc(job.location)}</p>
                  <h2 class="role-title-lg">${esc(job.title)}</h2>
                </div>
              </div>
              ${existingSub ? `<span class="chip chip-accent">Proof: ${existingSub.score}/100</span>` : ""}
            </div>

            <p style="font-size:15px; color:var(--text-secondary);">${esc(job.summary)}</p>

            <div>
              <p class="legend-title" style="margin-bottom:8px;">Day-in-the-Life Split</p>
              ${renderDaySplit(job.daySplit)}
            </div>

            <div class="row-wrap">
              ${job.greenFlags.slice(0, 3).map(f => `<span class="chip chip-accent">✓ ${esc(f)}</span>`).join("")}
            </div>

            <div class="card" style="background:var(--bg-input); border-color:transparent; padding:14px 16px;">
              <div class="row-between">
                <div>
                  <p class="eyebrow" style="margin-bottom:2px;">2-Min Micro-Challenge</p>
                  <strong>${esc(job.challenge.title)}</strong>
                </div>
                <span class="chip chip-warn">${esc(global.NoResumeChallenges.formatTypeLabel(job.challenge.type))}</span>
              </div>
            </div>

            <div class="arena-actions">
              <button type="button" class="btn btn-secondary" data-action="arena-skip" data-job-id="${esc(job.id)}">
                ← Skip
              </button>
              <button type="button" class="btn btn-secondary" data-action="toggle-save" data-job-id="${esc(job.id)}">
                ${isSaved ? "★ Saved" : "↑ Save"}
              </button>
              <button type="button" class="btn btn-primary btn-lg" data-action="start-challenge" data-job-id="${esc(job.id)}">
                ${existingSub ? "↻ Retry Challenge" : "Take Challenge →"}
              </button>
            </div>
          </div>
        </article>

        <aside class="arena-side">
          <div class="card stack-sm">
            <div class="match-score-box">
              <div>
                <p class="legend-title">Skill DNA Fit</p>
                <p class="small muted">Based on your local profile</p>
              </div>
              <span class="match-pct">${matchPct}%</span>
            </div>

            <div class="radar-wrap">${radarSVG}</div>

            <div class="radar-legend">
              <span><span class="legend-dot" style="background:var(--radar-user-stroke);"></span>You</span>
              <span><span class="legend-dot" style="background:var(--radar-role-stroke);"></span>Role Target</span>
            </div>
          </div>

          <div class="card stack-sm">
            <p class="legend-title">Role Tags</p>
            <div class="row-wrap">
              ${job.tags.map(t => `<span class="chip">${esc(t)}</span>`).join("")}
            </div>
            <p class="small muted" style="padding-top:6px; border-top:1px solid var(--border);">
              Shortcuts: <kbd>←</kbd> Skip · <kbd>↑</kbd> Save · <kbd>→</kbd> Challenge
            </p>
          </div>
        </aside>
      </div>
    `;
  }

  /* ================= CANDIDATE: STUDIO EXPLORER ================= */
  function renderExplorer(state, ui) {
    const f = ui.filters;
    const tracks = ["All", ...new Set(state.jobs.map(j => j.track))];
    const q = (f.query || "").trim().toLowerCase();

    const filtered = state.jobs.filter(job => {
      if (f.track !== "All" && job.track !== f.track) return false;
      if (f.workMode !== "All" && job.workMode !== f.workMode) return false;
      if (f.savedOnly && !state.savedJobIds.includes(job.id)) return false;
      if (f.minSalary > 0 && job.salaryMax < f.minSalary) return false;
      if (q) {
        const hay = `${job.title} ${job.company} ${job.track} ${job.tags.join(" ")} ${job.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const userSubs = state.submissions.filter(s => s.isCurrentUser);

    return `
      <div class="section-header">
        <div>
          <p class="eyebrow">Transparent Compensation &amp; Scope</p>
          <h1 class="section-title">Studio Explorer</h1>
          <p class="section-sub">Filter all open proof-based roles. Click any card to inspect its day-in-the-life bar and Skill DNA overlay.</p>
        </div>
        <span class="chip chip-info">${filtered.length} of ${state.jobs.length} roles</span>
      </div>

      <div class="filter-bar">
        <input type="search" class="input" id="filter-query" placeholder="Search role, company, or skill…" value="${esc(f.query)}" />
        <select class="select" id="filter-track">
          ${tracks.map(t => `<option value="${esc(t)}" ${f.track === t ? "selected" : ""}>${t === "All" ? "All Tracks" : esc(t)}</option>`).join("")}
        </select>
        <select class="select" id="filter-mode">
          <option value="All" ${f.workMode === "All" ? "selected" : ""}>Any Work Mode</option>
          <option value="Remote" ${f.workMode === "Remote" ? "selected" : ""}>Remote</option>
          <option value="Hybrid" ${f.workMode === "Hybrid" ? "selected" : ""}>Hybrid</option>
          <option value="Onsite" ${f.workMode === "Onsite" ? "selected" : ""}>Onsite</option>
        </select>
        <select class="select" id="filter-salary">
          <option value="0" ${f.minSalary === 0 ? "selected" : ""}>Any Salary</option>
          <option value="8" ${f.minSalary === 8 ? "selected" : ""}>8+ LPA</option>
          <option value="10" ${f.minSalary === 10 ? "selected" : ""}>10+ LPA</option>
          <option value="12" ${f.minSalary === 12 ? "selected" : ""}>12+ LPA</option>
        </select>
        <button type="button" class="btn ${f.savedOnly ? "btn-primary" : "btn-secondary"}" data-action="toggle-saved-filter">
          ${f.savedOnly ? "★ Saved Only" : "☆ Saved"}
        </button>
      </div>

      ${filtered.length === 0
        ? `<div class="empty-state"><h3>No matching roles found</h3><p class="muted">Try clearing one of your filters or search terms.</p><button type="button" class="btn btn-secondary" data-action="clear-filters">Reset Filters</button></div>`
        : `<div class="jobs-grid">
            ${filtered.map(job => {
              const saved = state.savedJobIds.includes(job.id);
              const sub = userSubs.find(s => s.jobId === job.id);
              const match = global.NoResumeStore.computeSkillMatch(state.candidate.skills, job.skills);
              return `
                <article class="job-card">
                  <div class="job-card-media">
                    <img src="${esc(getJobImage(job))}" alt="${esc(job.company)} office environment" loading="lazy" />
                    <div class="media-overlay-top">
                      <span class="media-badge">${esc(job.workMode)}</span>
                      <span class="media-salary">${esc(formatSalary(job))}</span>
                    </div>
                  </div>
                  <div class="job-card-body">
                    <div class="row-between">
                      <div class="row" style="min-width:0;">
                        <div class="company-badge" style="width:36px;height:36px;font-size:12px;background:${esc(job.color)};">${esc(job.initials)}</div>
                        <div style="min-width:0;">
                          <p class="small muted">${esc(job.company)}</p>
                          <h3 style="font-size:15.5px; line-height:1.25;">${esc(job.title)}</h3>
                        </div>
                      </div>
                      <button type="button" class="icon-btn" data-action="toggle-save" data-job-id="${esc(job.id)}" title="${saved ? "Unsave" : "Save"}" aria-label="Save role">
                        ${saved ? "★" : "☆"}
                      </button>
                    </div>

                    <p class="small muted">${esc(job.summary)}</p>

                    <div class="row-wrap">
                      <span class="chip chip-info">${match}% fit</span>
                      <span class="chip">${esc(job.track)}</span>
                      ${sub ? `<span class="chip chip-violet">Scored ${sub.score}</span>` : ""}
                    </div>

                    <div class="job-card-footer">
                      <button type="button" class="btn btn-ghost btn-sm" data-action="open-detail" data-job-id="${esc(job.id)}">Details</button>
                      <button type="button" class="btn btn-primary btn-sm" data-action="start-challenge" data-job-id="${esc(job.id)}">
                        ${sub ? "Retry Proof" : "Challenge →"}
                      </button>
                    </div>
                  </div>
                </article>
              `;
            }).join("")}
          </div>`
      }
    `;
  }

  /* ================= CANDIDATE: PROOF PASSPORT ================= */
  function renderPassport(state) {
    const c = state.candidate;
    const mySubs = state.submissions.filter(s => s.isCurrentUser);
    const avgScore = mySubs.length
      ? Math.round(mySubs.reduce((acc, s) => acc + s.score, 0) / mySubs.length)
      : 0;
    const radarSVG = global.NoResumeRadar.renderSVG(c.skills, null, { size: 250, showRole: false });

    return `
      <div class="section-header no-print">
        <div>
          <p class="eyebrow">Shareable Local Skill Portfolio</p>
          <h1 class="section-title">Proof Passport</h1>
          <p class="section-sub">Your verified micro-challenge badges replace a static PDF resume. Edit details locally or print directly to PDF.</p>
        </div>
        <div class="row">
          <button type="button" class="btn btn-secondary" data-action="print-passport">⎙ Print / Save PDF</button>
        </div>
      </div>

      <div class="passport-shell stack-lg">
        <div class="row-between" style="padding-bottom:18px; border-bottom:1px solid var(--border);">
          <div class="stack-xs">
            <span class="chip chip-accent" style="width:fit-content;">Blind Alias: <span class="mono">${esc(c.alias)}</span></span>
            <h2 style="font-size:24px; letter-spacing:-0.02em;">${esc(c.realName)}</h2>
            <p class="muted">${esc(c.college)} · ${esc(c.headline)}</p>
          </div>
          <div class="kpi-grid" style="min-width:260px; grid-template-columns:1fr 1fr;">
            <div class="kpi-card" style="padding:12px;">
              <span class="kpi-label">Proofs</span>
              <span class="kpi-value" style="font-size:24px;">${mySubs.length}</span>
            </div>
            <div class="kpi-card" style="padding:12px;">
              <span class="kpi-label">Avg Score</span>
              <span class="kpi-value" style="font-size:24px; color:var(--accent-text);">${avgScore}</span>
            </div>
          </div>
        </div>

        <div class="passport-grid">
          <div class="stack-md">
            <div>
              <p class="eyebrow">Verified Proof Badges</p>
              ${mySubs.length === 0
                ? `<div class="empty-state" style="padding:28px;"><h3>No Proof Badges Yet</h3><p class="muted small">Complete a 2-minute micro-challenge in the Arena to earn your first verified badge.</p><button type="button" class="btn btn-primary btn-sm no-print" data-nav="arena">Go to Arena</button></div>`
                : `<div class="proof-badge-grid">
                    ${mySubs.map(sub => {
                      const job = state.jobs.find(j => j.id === sub.jobId);
                      const st = STAGE_META[sub.stage] || STAGE_META.submitted;
                      return `
                        <div class="proof-badge ${sub.score >= 75 ? "is-pass" : ""}">
                          <div class="row-between">
                            <span class="small muted">${esc(job ? job.company : "Role")}</span>
                            <span class="chip ${st.chip}">${esc(st.label)}</span>
                          </div>
                          <strong>${esc(job ? job.title : "Completed Challenge")}</strong>
                          <div class="row-between" style="margin-top:auto;">
                            <span class="proof-score">${sub.score}/100</span>
                            <span class="small mono muted">${sub.timeSec}s</span>
                          </div>
                        </div>
                      `;
                    }).join("")}
                  </div>`
              }
            </div>

            <div class="card no-print" style="background:var(--bg-input);">
              <p class="eyebrow">Edit Local Identity (Masked Until Shortlisted)</p>
              <form id="passport-form" class="form-grid" style="margin-top:10px;">
                <div class="field">
                  <label for="cand-name">Full Name</label>
                  <input class="input" id="cand-name" value="${esc(c.realName)}" required />
                </div>
                <div class="field">
                  <label for="cand-college">College / Institution</label>
                  <input class="input" id="cand-college" value="${esc(c.college)}" required />
                </div>
                <div class="field field-full">
                  <label for="cand-headline">One-line Builder Headline</label>
                  <input class="input" id="cand-headline" value="${esc(c.headline)}" required />
                </div>
                <div class="field field-full">
                  <button type="submit" class="btn btn-primary" style="width:fit-content;">Save Profile Locally</button>
                </div>
              </form>
            </div>
          </div>

          <div class="card stack-sm" style="background:var(--bg-input);">
            <p class="eyebrow">Live Skill DNA</p>
            <div class="radar-wrap">${radarSVG}</div>
            <p class="small muted">Completing role challenges with 70+ automatically boosts your matching Skill DNA axis.</p>
          </div>
        </div>
      </div>
    `;
  }

  /* ================= CANDIDATE: APPLICATION TRACKER ================= */
  function renderTracker(state) {
    const mySubs = state.submissions.filter(s => s.isCurrentUser);
    return `
      <div class="section-header">
        <div>
          <p class="eyebrow">Live Local Sync With Recruiter Board</p>
          <h1 class="section-title">Application Tracker</h1>
          <p class="section-sub">Switch to <strong>Recruiter Mode</strong> in the header, drag your Proof Card across stages, and watch this table update instantly.</p>
        </div>
        <span class="chip chip-accent">${mySubs.length} active</span>
      </div>

      ${mySubs.length === 0
        ? `<div class="empty-state"><h3>No submissions yet</h3><p class="muted">Complete any micro-challenge to appear in the blind recruiter queue.</p><button type="button" class="btn btn-primary" data-nav="arena">Start a Challenge</button></div>`
        : `<div class="card table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Role &amp; Company</th>
                  <th>Blind Alias</th>
                  <th>Challenge Score</th>
                  <th>Time</th>
                  <th>Identity</th>
                  <th>Pipeline Stage</th>
                </tr>
              </thead>
              <tbody>
                ${mySubs.map(sub => {
                  const job = state.jobs.find(j => j.id === sub.jobId);
                  const st = STAGE_META[sub.stage] || STAGE_META.submitted;
                  return `
                    <tr>
                      <td>
                        <strong>${esc(job ? job.title : "Deleted Role")}</strong>
                        <div class="small muted">${esc(job ? job.company : "—")}</div>
                      </td>
                      <td class="mono">${esc(sub.applicantAlias)}</td>
                      <td><strong class="mono" style="color:var(--accent-text);">${sub.score}/100</strong></td>
                      <td class="mono">${sub.timeSec}s</td>
                      <td>${sub.unmasked ? `<span class="chip chip-warn">Unmasked</span>` : `<span class="chip">Masked</span>`}</td>
                      <td><span class="chip ${st.chip}">${esc(st.label)}</span></td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>`
      }
    `;
  }

  /* ================= RECRUITER: BLIND KANBAN PIPELINE ================= */
  function renderPipeline(state) {
    const stages = [
      { id: "submitted", label: "New Proof" },
      { id: "shortlisted", label: "Shortlisted" },
      { id: "interview", label: "Interview" },
      { id: "offer", label: "Offer" }
    ];

    return `
      <div class="section-header">
        <div>
          <p class="eyebrow">Recruiter Flip-Side · Bias-Free Shortlisting</p>
          <h1 class="section-title">Blind Hiring Pipeline</h1>
          <p class="section-sub">Drag candidate Proof Cards between stages. Names &amp; colleges stay hidden until you choose to <strong>Unmask</strong>.</p>
        </div>
        <button type="button" class="btn btn-primary" data-nav="post">+ Post Role + Challenge</button>
      </div>

      <div class="kanban-board">
        ${stages.map(stage => {
          const cards = state.submissions
            .filter(s => s.stage === stage.id)
            .sort((a, b) => b.score - a.score);
          return `
            <section class="kanban-col" data-stage="${stage.id}">
              <div class="kanban-col-head">
                <span>${stage.label}</span>
                <span class="chip">${cards.length}</span>
              </div>
              ${cards.length === 0
                ? `<p class="small muted" style="padding:12px 4px;">Drop Proof Card here</p>`
                : cards.map(sub => {
                    const job = state.jobs.find(j => j.id === sub.jobId);
                    return `
                      <article class="applicant-card" draggable="true" data-sub-id="${esc(sub.id)}">
                        <div class="row-between">
                          <span class="mono small" style="font-weight:700;">${esc(sub.applicantAlias)}</span>
                          <span class="chip chip-accent">${sub.score}/100</span>
                        </div>
                        <div>
                          ${sub.unmasked
                            ? `<strong style="font-size:14px;">${esc(sub.applicantName)}</strong><div class="small muted">${esc(sub.applicantCollege)}</div>`
                            : `<span class="blind-mask">Identity Hidden</span>`
                          }
                        </div>
                        <div class="small muted">
                          ${esc(job ? job.title : "Role")} · <span class="mono">${sub.timeSec}s</span>
                          ${sub.isCurrentUser ? `<span class="chip chip-info" style="margin-left:4px;">You</span>` : ""}
                        </div>
                        <div class="row-between" style="padding-top:4px; border-top:1px solid var(--border);">
                          <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-unmask" data-sub-id="${esc(sub.id)}">
                            ${sub.unmasked ? "Re-Mask" : "👁 Unmask"}
                          </button>
                          <select class="select" style="width:auto; padding:4px 8px; font-size:12px;" data-action="move-stage" data-sub-id="${esc(sub.id)}" aria-label="Move stage">
                            ${stages.map(st => `<option value="${st.id}" ${st.id === sub.stage ? "selected" : ""}>${st.label}</option>`).join("")}
                          </select>
                        </div>
                      </article>
                    `;
                  }).join("")
              }
            </section>
          `;
        }).join("")}
      </div>
    `;
  }

  /* ================= RECRUITER: POST ROLE + CUSTOM CHALLENGE ================= */
  function renderPostRole(state) {
    return `
      <div class="section-header">
        <div>
          <p class="eyebrow">Recruiter Studio</p>
          <h1 class="section-title">Post a Role + Micro-Challenge</h1>
          <p class="section-sub">Every new role requires a transparent salary range, honest day-in-the-life split, and a 2-minute challenge.</p>
        </div>
      </div>

      <form id="post-role-form" class="card stack-md">
        <div class="form-grid">
          <div class="field">
            <label for="job-title">Role Title</label>
            <input class="input" id="job-title" placeholder="e.g., Creative Web Developer" required />
          </div>
          <div class="field">
            <label for="job-company">Company Name</label>
            <input class="input" id="job-company" placeholder="e.g., Northstar Labs" required />
          </div>
          <div class="field">
            <label for="job-track">Track</label>
            <select class="select" id="job-track">
              <option>Frontend</option>
              <option>Backend</option>
              <option>Design</option>
              <option>Data</option>
              <option>QA</option>
              <option>Product</option>
              <option>Security</option>
            </select>
          </div>
          <div class="field">
            <label for="job-mode">Work Mode</label>
            <select class="select" id="job-mode">
              <option>Remote</option>
              <option>Hybrid</option>
              <option>Onsite</option>
            </select>
          </div>
          <div class="field">
            <label for="job-sal-min">Min Salary (LPA)</label>
            <input type="number" step="0.5" min="1" class="input" id="job-sal-min" value="6" required />
          </div>
          <div class="field">
            <label for="job-sal-max">Max Salary (LPA)</label>
            <input type="number" step="0.5" min="1" class="input" id="job-sal-max" value="10" required />
          </div>
          <div class="field field-full">
            <label for="job-summary">Honest Role Summary</label>
            <textarea class="textarea" id="job-summary" placeholder="Describe what the person will actually build in the first 30 days…" required></textarea>
          </div>
        </div>

        <div class="card" style="background:var(--bg-input);">
          <div class="row-between" style="margin-bottom:10px;">
            <p class="eyebrow" style="margin:0;">Day-in-the-Life Allocation (Auto-normalized to 100%)</p>
            <span class="chip chip-info" id="split-total-badge">Total: 100%</span>
          </div>
          <div class="stack-sm">
            <div class="slider-row"><span>Building</span><input type="range" id="split-build" min="10" max="80" value="50" /><strong class="mono" id="split-build-val">50%</strong></div>
            <div class="slider-row"><span>Reviews / Pair</span><input type="range" id="split-collab" min="5" max="50" value="25" /><strong class="mono" id="split-collab-val">25%</strong></div>
            <div class="slider-row"><span>Meetings</span><input type="range" id="split-meetings" min="5" max="40" value="10" /><strong class="mono" id="split-meetings-val">10%</strong></div>
            <div class="slider-row"><span>Docs &amp; Learn</span><input type="range" id="split-learn" min="5" max="40" value="15" /><strong class="mono" id="split-learn-val">15%</strong></div>
          </div>
        </div>

        <div class="card" style="background:var(--bg-input);">
          <p class="eyebrow" style="margin-bottom:10px;">Custom Micro-Challenge (Scenario)</p>
          <div class="form-grid">
            <div class="field field-full">
              <label for="ch-title">Challenge Title</label>
              <input class="input" id="ch-title" placeholder="e.g., Debug a Slow Homepage Render" required />
            </div>
            <div class="field field-full">
              <label for="ch-prompt">Prompt</label>
              <textarea class="textarea" id="ch-prompt" placeholder="Give candidates a realistic 2-minute scenario…" required></textarea>
            </div>
            <div class="field">
              <label for="ch-opt-a">Option A</label>
              <input class="input" id="ch-opt-a" placeholder="First choice" required />
            </div>
            <div class="field">
              <label for="ch-opt-b">Option B</label>
              <input class="input" id="ch-opt-b" placeholder="Second choice" required />
            </div>
            <div class="field">
              <label for="ch-opt-c">Option C</label>
              <input class="input" id="ch-opt-c" placeholder="Third choice" required />
            </div>
            <div class="field">
              <label for="ch-correct">Correct Option</label>
              <select class="select" id="ch-correct">
                <option value="0">Option A</option>
                <option value="1">Option B</option>
                <option value="2">Option C</option>
              </select>
            </div>
            <div class="field field-full">
              <label for="ch-explain">Rationale (shown after submission)</label>
              <input class="input" id="ch-explain" placeholder="Briefly explain why the right choice works best" required />
            </div>
          </div>
        </div>

        <div class="row-between">
          <span class="small muted">Saved locally to <code>localStorage</code> and immediately playable in Candidate Arena.</span>
          <button type="submit" class="btn btn-primary btn-lg">Publish Role →</button>
        </div>
      </form>

      <div class="card stack-sm" style="margin-top:20px;">
        <p class="eyebrow">Active Roles (${state.jobs.length})</p>
        <div class="stack-xs">
          ${state.jobs.map(j => `
            <div class="row-between" style="padding:8px 0; border-bottom:1px solid var(--border);">
              <div><strong>${esc(j.title)}</strong> <span class="small muted">· ${esc(j.company)}</span></div>
              <button type="button" class="btn btn-danger btn-sm" data-action="delete-job" data-job-id="${esc(j.id)}">Remove</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  /* ================= RECRUITER: ANALYTICS ================= */
  function renderAnalytics(state) {
    const subs = state.submissions;
    const total = subs.length;
    const avgScore = total ? Math.round(subs.reduce((a, b) => a + b.score, 0) / total) : 0;
    const avgTime = total ? Math.round(subs.reduce((a, b) => a + b.timeSec, 0) / total) : 0;
    const maskedCount = subs.filter(s => !s.unmasked).length;
    const offers = subs.filter(s => s.stage === "offer").length;

    const stageCounts = ["submitted", "shortlisted", "interview", "offer"].map(st => ({
      label: STAGE_META[st].label,
      count: subs.filter(s => s.stage === st).length
    }));

    const trackMap = {};
    state.jobs.forEach(j => {
      trackMap[j.track] = (trackMap[j.track] || 0) + subs.filter(s => s.jobId === j.id).length;
    });
    const maxTrack = Math.max(1, ...Object.values(trackMap));

    return `
      <div class="section-header">
        <div>
          <p class="eyebrow">Zero-Server Insights</p>
          <h1 class="section-title">Hiring Analytics</h1>
          <p class="section-sub">Live metrics computed straight from your local Proof Card store.</p>
        </div>
      </div>

      <div class="kpi-grid" style="margin-bottom:20px;">
        <div class="kpi-card">
          <span class="kpi-label">Total Proofs</span>
          <span class="kpi-value">${total}</span>
          <span class="kpi-sub">Across ${state.jobs.length} active roles</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Avg Challenge Score</span>
          <span class="kpi-value" style="color:var(--accent-text);">${avgScore}</span>
          <span class="kpi-sub">Out of 100 points</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Avg Completion Time</span>
          <span class="kpi-value">${avgTime}s</span>
          <span class="kpi-sub">Fast signal, zero PDFs</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Still Blind / Masked</span>
          <span class="kpi-value">${maskedCount}</span>
          <span class="kpi-sub">${offers} currently at Offer stage</span>
        </div>
      </div>

      <div class="passport-grid">
        <div class="card stack-md">
          <p class="eyebrow">Pipeline Funnel</p>
          <div class="bar-list">
            ${stageCounts.map(item => `
              <div class="bar-row">
                <span>${esc(item.label)}</span>
                <div class="bar-track"><div class="bar-fill" style="width:${total ? (item.count / total) * 100 : 0}%;"></div></div>
                <strong class="mono" style="text-align:right;">${item.count}</strong>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="card stack-md">
          <p class="eyebrow">Proofs by Track</p>
          <div class="bar-list">
            ${Object.entries(trackMap).map(([track, count]) => `
              <div class="bar-row">
                <span>${esc(track)}</span>
                <div class="bar-track"><div class="bar-fill" style="width:${(count / maxTrack) * 100}%;"></div></div>
                <strong class="mono" style="text-align:right;">${count}</strong>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  /* ================= ABOUT PAGE ================= */
  function renderAbout() {
    const steps = [
      {
        num: "01",
        title: "Discover Transparent Roles",
        desc: "Browse roles in Arena or Explorer with clear salary bands, office snapshots, and honest day-in-the-life splits."
      },
      {
        num: "02",
        title: "Solve a 2-Min Challenge",
        desc: "Skip uploading a PDF resume. Complete a quick bug-spot, scenario, or priority task directly in your browser."
      },
      {
        num: "03",
        title: "Enter Blind Review",
        desc: "Your Proof Card enters the recruiter queue with your name and college hidden behind a blind alias."
      },
      {
        num: "04",
        title: "Unmask & Track Progress",
        desc: "Switch to Recruiter Mode to drag candidates across stages, unmask shortlisted talent, and see live updates in Tracker."
      }
    ];

    return `
      <div class="stack-lg">
        <section class="about-hero">
          <div class="about-hero-body">
            <div class="row">
              <img src="assets/proofdesk-logo.jpg" alt="ProofDesk logo" class="brand-logo" style="width:42px;height:42px;" />
              <span class="chip chip-accent">Skill-First · Blind-First</span>
            </div>
            <h1 class="section-title">About ProofDesk</h1>
            <p class="muted" style="font-size:15.5px;">
              ProofDesk replaces static PDF resumes with short, real-world micro-challenges. Candidates get judged on what they can actually do—not their college name or formatting.
            </p>
            <div class="row-wrap" style="padding-top:4px;">
              <button type="button" class="btn btn-primary" data-nav="arena">Explore Role Arena →</button>
              <button type="button" class="btn btn-secondary" data-action="open-trailer">▶ Watch Trailer</button>
              <button type="button" class="btn btn-secondary" data-mode="recruiter">Try Recruiter Mode</button>
            </div>
          </div>
          <div class="about-hero-media">
            <img src="assets/office-team.jpg" alt="Team collaborating in a modern sunlit office" />
          </div>
        </section>

        <section class="stack-sm">
          <div>
            <p class="eyebrow">Simple 4-Step Flow</p>
            <h2 style="font-size:24px; letter-spacing:-0.02em;">How ProofDesk Works</h2>
          </div>
          <div class="steps-grid">
            ${steps.map(s => `
              <article class="step-card">
                <span class="step-num">${s.num}</span>
                <h3 style="font-size:16px;">${s.title}</h3>
                <p class="small muted">${s.desc}</p>
              </article>
            `).join("")}
          </div>
        </section>

        <section class="compare-grid">
          <div class="card stack-sm">
            <p class="eyebrow" style="color:var(--text-muted);">Typical Job Portals</p>
            <ul class="compare-list">
              <li>✕ Upload the same PDF resume everywhere</li>
              <li>✕ Hidden salaries and vague job descriptions</li>
              <li>✕ Name/college bias before skills are even seen</li>
              <li>✕ Black-box applications with zero feedback</li>
            </ul>
          </div>
          <div class="card stack-sm" style="border-color:rgba(5, 150, 105, 0.35); background:var(--accent-soft);">
            <p class="eyebrow">ProofDesk Approach</p>
            <ul class="compare-list" style="color:var(--text);">
              <li>✓ 2-minute interactive proof replaces resumes</li>
              <li>✓ Exact salary bands &amp; day-in-the-life splits</li>
              <li>✓ Blind aliases until you choose to unmask</li>
              <li>✓ Built-in Proof Passport &amp; live local Tracker</li>
            </ul>
          </div>
        </section>

        <section class="card row-between">
          <div class="stack-xs">
            <p class="eyebrow" style="margin:0;">Local-Only Architecture</p>
            <strong>Built strictly with HTML5, CSS3 &amp; Vanilla JavaScript</strong>
            <p class="small muted">Zero backend, zero login, zero external database. All roles, proofs, and pipeline moves stay in your browser's <code>localStorage</code>.</p>
          </div>
          <div class="row-wrap">
            <span class="chip">HTML5</span>
            <span class="chip">CSS3</span>
            <span class="chip">Vanilla JS</span>
            <span class="chip chip-info">localStorage</span>
          </div>
        </section>
      </div>
    `;
  }

  /* ================= JOB DETAIL MODAL ================= */
  function renderJobDetailModal(state, job) {
    const match = global.NoResumeStore.computeSkillMatch(state.candidate.skills, job.skills);
    const radarSVG = global.NoResumeRadar.renderSVG(state.candidate.skills, job.skills, { size: 220 });
    return `
      <div class="detail-modal-media">
        <img src="${esc(getJobImage(job))}" alt="${esc(job.company)} workplace" />
      </div>
      <div class="modal-header">
        <div class="row">
          <div class="company-badge" style="background:${esc(job.color)};">${esc(job.initials)}</div>
          <div>
            <p class="eyebrow" style="margin-bottom:2px;">${esc(job.company)} · ${esc(job.location)}</p>
            <h2 id="detail-modal-title">${esc(job.title)}</h2>
          </div>
        </div>
        <button type="button" class="icon-btn" data-close-modal="detail-modal" aria-label="Close details">✕</button>
      </div>
      <div class="modal-body stack-md">
        <div class="row-wrap">
          <span class="salary-pill">${esc(formatSalary(job))}</span>
          <span class="chip chip-info">${match}% Skill DNA Fit</span>
          <span class="chip">${esc(job.workMode)}</span>
        </div>
        <p class="muted">${esc(job.summary)}</p>
        <div>
          <p class="legend-title" style="margin-bottom:8px;">Day-in-the-Life Breakdown</p>
          ${renderDaySplit(job.daySplit)}
        </div>
        <div class="radar-wrap">${radarSVG}</div>
        <div class="row-between" style="padding-top:10px; border-top:1px solid var(--border);">
          <div class="row-wrap">${job.greenFlags.map(f => `<span class="chip chip-accent">✓ ${esc(f)}</span>`).join("")}</div>
          <button type="button" class="btn btn-primary" data-action="start-challenge-from-detail" data-job-id="${esc(job.id)}">Take Challenge →</button>
        </div>
      </div>
    `;
  }

  global.NoResumeViews = {
    renderArena,
    renderExplorer,
    renderPassport,
    renderTracker,
    renderPipeline,
    renderPostRole,
    renderAnalytics,
    renderAbout,
    renderJobDetailModal
  };
})(window);
