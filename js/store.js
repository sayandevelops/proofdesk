/* ============================================================
   NoResume Store — 100% LocalStorage Persistence Layer
   Zero backend, zero database, safe fallback if storage blocked
   ============================================================ */

(function (global) {
  "use strict";

  const STORAGE_KEY = "noresume_state_v1";

  let memoryState = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.jobs) && Array.isArray(parsed.submissions)) {
          memoryState = parsed;
          return memoryState;
        }
      }
    } catch (err) {
      console.warn("Could not read localStorage, using fresh seed state:", err);
    }
    memoryState = global.NoResumeSeed.createInitialState();
    save(memoryState);
    return memoryState;
  }

  function getState() {
    if (!memoryState) return load();
    return memoryState;
  }

  function save(nextState) {
    memoryState = nextState || memoryState;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
    } catch (err) {
      console.warn("Failed to persist to localStorage:", err);
    }
    return memoryState;
  }

  function reset() {
    memoryState = global.NoResumeSeed.createInitialState();
    save(memoryState);
    return memoryState;
  }

  function exportJSON() {
    return JSON.stringify(getState(), null, 2);
  }

  function importJSON(rawText) {
    const parsed = JSON.parse(rawText);
    if (!parsed || !Array.isArray(parsed.jobs) || !Array.isArray(parsed.submissions) || !parsed.candidate) {
      throw new Error("Invalid ProofDesk state JSON file.");
    }
    memoryState = parsed;
    save(memoryState);
    return memoryState;
  }

  function getJobById(id) {
    return getState().jobs.find(j => j.id === id) || null;
  }

  function toggleSaved(jobId) {
    const s = getState();
    const idx = s.savedJobIds.indexOf(jobId);
    let saved = false;
    if (idx === -1) {
      s.savedJobIds.push(jobId);
      saved = true;
    } else {
      s.savedJobIds.splice(idx, 1);
    }
    save(s);
    return saved;
  }

  function skipJob(jobId) {
    const s = getState();
    if (!s.skippedJobIds.includes(jobId)) {
      s.skippedJobIds.push(jobId);
    }
    save(s);
  }

  function resetSkipped() {
    const s = getState();
    s.skippedJobIds = [];
    save(s);
  }

  function recordSubmission(payload) {
    const s = getState();
    // Replace prior attempt for the same job by current user to keep passport crisp
    s.submissions = s.submissions.filter(sub => !(sub.jobId === payload.jobId && sub.isCurrentUser));
    const entry = {
      id: "sub_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      jobId: payload.jobId,
      applicantAlias: s.candidate.alias,
      applicantName: s.candidate.realName,
      applicantCollege: s.candidate.college,
      score: payload.score,
      timeSec: payload.timeSec,
      stage: "submitted",
      unmasked: false,
      challengeType: payload.challengeType,
      isCurrentUser: true,
      submittedAt: new Date().toISOString()
    };
    s.submissions.unshift(entry);

    // Slight adaptive boost to matching skill DNA on good score
    const job = getJobById(payload.jobId);
    if (job && payload.score >= 70) {
      const axis = mapTrackToAxis(job.track);
      if (axis && s.candidate.skills[axis] !== undefined) {
        s.candidate.skills[axis] = Math.min(99, s.candidate.skills[axis] + 4);
      }
    }

    save(s);
    return entry;
  }

  function mapTrackToAxis(track) {
    const map = {
      Frontend: "Frontend",
      Design: "Design",
      Backend: "Systems",
      Data: "Logic",
      QA: "Logic",
      Product: "Comms",
      Security: "Systems"
    };
    return map[track] || "Logic";
  }

  function updateSubmissionStage(subId, stage) {
    const s = getState();
    const sub = s.submissions.find(item => item.id === subId);
    if (!sub) return null;
    sub.stage = stage;
    save(s);
    return sub;
  }

  function toggleUnmask(subId) {
    const s = getState();
    const sub = s.submissions.find(item => item.id === subId);
    if (!sub) return null;
    sub.unmasked = !sub.unmasked;
    save(s);
    return sub;
  }

  function updateCandidate(patch) {
    const s = getState();
    s.candidate = { ...s.candidate, ...patch };
    save(s);
    return s.candidate;
  }

  function addJob(job) {
    const s = getState();
    s.jobs.unshift(job);
    save(s);
    return job;
  }

  function deleteJob(jobId) {
    const s = getState();
    s.jobs = s.jobs.filter(j => j.id !== jobId);
    s.savedJobIds = s.savedJobIds.filter(id => id !== jobId);
    s.submissions = s.submissions.filter(sub => sub.jobId !== jobId);
    save(s);
  }

  function computeSkillMatch(userSkills, roleSkills) {
    const axes = global.NoResumeSeed.SKILL_AXES;
    let totalGap = 0;
    axes.forEach(axis => {
      const u = Number(userSkills[axis] || 50);
      const r = Number(roleSkills[axis] || 50);
      // Penalize deficits more than surpluses
      const diff = u >= r ? (u - r) * 0.15 : (r - u);
      totalGap += diff;
    });
    const avgGap = totalGap / axes.length;
    return Math.max(42, Math.min(99, Math.round(100 - avgGap * 1.35)));
  }

  global.NoResumeStore = {
    STORAGE_KEY,
    load,
    getState,
    save,
    reset,
    exportJSON,
    importJSON,
    getJobById,
    toggleSaved,
    skipJob,
    resetSkipped,
    recordSubmission,
    updateSubmissionStage,
    toggleUnmask,
    updateCandidate,
    addJob,
    deleteJob,
    computeSkillMatch
  };
})(window);
