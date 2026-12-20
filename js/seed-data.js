/* ============================================================
   NoResume Seed Data — 8 Unique Roles + Interactive Challenges
   + Sample Blind Applicants (100% Local, Zero API)
   ============================================================ */

(function (global) {
  "use strict";

  const SKILL_AXES = ["Frontend", "Logic", "Design", "Systems", "Comms"];

  const DAY_SPLIT_META = [
    { key: "build", label: "Building", color: "#10b981" },
    { key: "collab", label: "Reviews / Pair", color: "#38bdf8" },
    { key: "meetings", label: "Meetings", color: "#f59e0b" },
    { key: "learn", label: "Docs & Learning", color: "#a78bfa" },
  ];

  const SEED_JOBS = [
    {
      id: "job_fe_pulse",
      company: "PulseGrid",
      initials: "PG",
      color: "#10b981",
      image: "assets/office-dev.jpg",
      title: "Frontend Interface Engineer",
      track: "Frontend",
      location: "Remote · Async-First",
      workMode: "Remote",
      level: "Entry / Intern",
      salaryMin: 6.5,
      salaryMax: 10,
      currency: "LPA",
      tags: ["HTML/CSS", "Vanilla JS", "Accessibility", "SVG"],
      greenFlags: ["No take-home marathon", "Paid 2-day trial option", "Zero weekend pings"],
      summary: "Craft fast, zero-bloat interactive dashboards and accessible UI primitives without relying on heavy frameworks.",
      daySplit: { build: 55, collab: 20, meetings: 10, learn: 15 },
      skills: { Frontend: 90, Logic: 72, Design: 80, Systems: 58, Comms: 70 },
      challenge: {
        type: "code-spot",
        title: "Catch the Subtle Event Bug",
        prompt: "A user clicks 'Save' inside a job card, and the modal closes unexpectedly right after. Why does this bug happen, and what is the cleanest fix?",
        timeLimitSec: 90,
        code: `function renderList(jobs) {\n  const list = document.querySelector('#list');\n  list.innerHTML = '';\n  jobs.forEach(job => {\n    const btn = document.createElement('button');\n    btn.textContent = 'Save';\n    btn.addEventListener('click', () => saveJob(job.id));\n    const card = document.createElement('div');\n    card.addEventListener('click', () => openDetails(job.id));\n    card.append(btn);\n    list.append(card);\n  });\n}`,
        options: [
          "Event bubbling: click on 'Save' bubbles up to card and triggers openDetails; call event.stopPropagation() inside the button handler.",
          "Memory leak: forEach cannot attach event listeners to dynamically created buttons.",
          "DOM mismatch: innerHTML = '' disables all future addEventListener calls on child nodes.",
          "Async race: button textContent must be set after appendChild() or clicks won't register."
        ],
        correctIndex: 0,
        explanation: "Clicks bubble up the DOM tree from child button to parent card. Calling event.stopPropagation() (or checking event.target.closest('button')) stops the unintended parent handler."
      }
    },
    {
      id: "job_ux_craft",
      company: "CanvasLoop",
      initials: "CL",
      color: "#0ea5e9",
      image: "assets/office-design.jpg",
      title: "Product UI/UX Designer",
      track: "Design",
      location: "Bengaluru · Hybrid (2d)",
      workMode: "Hybrid",
      level: "Entry / Intern",
      salaryMin: 5.5,
      salaryMax: 8.5,
      currency: "LPA",
      tags: ["Wireframing", "UX Flows", "Design Systems", "Copy"],
      greenFlags: ["Design reviews with real users", "Public roadmap", "Mentorship weekly"],
      summary: "Turn messy user workflows into calm, high-clarity interfaces. You'll prototype, write sharp microcopy, and test directly with students and creators.",
      daySplit: { build: 45, collab: 25, meetings: 15, learn: 15 },
      skills: { Frontend: 62, Logic: 65, Design: 94, Systems: 48, Comms: 88 },
      challenge: {
        type: "scenario",
        title: "Fix a Drop-Off Checkout Screen",
        prompt: "68% of first-time users abandon a job application modal right after seeing 14 required fields. Which redesign moves the needle fastest without losing candidate signal?",
        timeLimitSec: 90,
        code: null,
        options: [
          "Make all 14 fields optional and hide the submit button until users scroll to the bottom.",
          "Split it into a 2-step flow starting with 1 micro-challenge proof card, then ask contact info only after completion.",
          "Add a pop-up tooltip warning users that incomplete applications will be rejected.",
          "Increase the button font size and add a brighter red urgency timer."
        ],
        correctIndex: 1,
        explanation: "Progressive disclosure lowers initial cognitive load and lets users experience value/momentum before committing personal details."
      }
    },
    {
      id: "job_be_iron",
      company: "IronNode",
      initials: "IN",
      color: "#6366f1",
      image: "assets/office-modern.jpg",
      title: "Junior Backend & API Engineer",
      track: "Backend",
      location: "Pune · Remote",
      workMode: "Remote",
      level: "Junior",
      salaryMin: 8,
      salaryMax: 13,
      currency: "LPA",
      tags: ["APIs", "Data Modeling", "SQL", "Reliability"],
      greenFlags: ["Blameless postmortems", "On-call compensated", "Small 6-person team"],
      summary: "Design clean API contracts, model relational data, and keep webhook pipelines fast and resilient under real traffic spikes.",
      daySplit: { build: 50, collab: 22, meetings: 12, learn: 16 },
      skills: { Frontend: 40, Logic: 92, Design: 45, Systems: 90, Comms: 68 },
      challenge: {
        type: "code-spot",
        title: "Spot the Performance Trap",
        prompt: "This endpoint slows to 6 seconds when a company has 500 job applications. What is the root cause?",
        timeLimitSec: 90,
        code: `async function getJobDashboard(jobId) {\n  const apps = await db.query('SELECT * FROM applications WHERE job_id = ?', [jobId]);\n  const enriched = [];\n  for (const app of apps) {\n    const user = await db.query('SELECT name FROM users WHERE id = ?', [app.user_id]);\n    enriched.push({ ...app, userName: user.name });\n  }\n  return enriched;\n}`,
        options: [
          "The loop should use map() instead of for..of because map() automatically indexes SQL tables.",
          "N+1 query problem: 501 separate sequential database queries instead of a single JOIN or batched WHERE id IN (...).",
          "SELECT * is forbidden inside async functions and throws a silent timeout.",
          "Spreading {...app} creates a circular reference in JSON serialization."
        ],
        correctIndex: 1,
        explanation: "Running one query inside a loop executes 1 + N round-trips to the DB. A single JOIN or batched IN query drops latency drastically."
      }
    },
    {
      id: "job_data_lens",
      company: "MetricLens",
      initials: "ML",
      color: "#f59e0b",
      image: "assets/office-team.jpg",
      title: "Data & Product Analyst",
      track: "Data",
      location: "Hyderabad · Hybrid (3d)",
      workMode: "Hybrid",
      level: "Entry / Intern",
      salaryMin: 6,
      salaryMax: 9.5,
      currency: "LPA",
      tags: ["SQL", "Cohorts", "Storytelling", "Metrics"],
      greenFlags: ["Direct founder access", "Decision-driven work", "Learning stipend"],
      summary: "Investigate real product funnels, design clean KPI dashboards, and translate noisy event logs into one clear recommendation per week.",
      daySplit: { build: 42, collab: 20, meetings: 18, learn: 20 },
      skills: { Frontend: 50, Logic: 88, Design: 62, Systems: 74, Comms: 86 },
      challenge: {
        type: "priority-rank",
        title: "Prioritize Your First Investigation",
        prompt: "Order these 4 analytics tasks from HIGHEST to LOWEST immediate priority when signups suddenly drop 40% overnight:",
        timeLimitSec: 120,
        items: [
          "Check tracking pipeline & error logs to rule out broken event logging",
          "Segment the drop by device, browser, and region to isolate the failure",
          "Present a polished quarterly deck with competitor benchmarks",
          "Verify recent deploys / checkout changes released in the past 24 hours"
        ],
        correctOrder: [0, 3, 1, 2],
        explanation: "First confirm the data itself isn't broken, then check recent deploys, narrow down where the drop hits, and leave quarterly decks for last."
      }
    },
    {
      id: "job_qa_shield",
      company: "ShieldTest",
      initials: "ST",
      color: "#ec4899",
      image: "assets/office-dev.jpg",
      title: "QA Automation & Edge-Case Hunter",
      track: "QA",
      location: "Remote · India",
      workMode: "Remote",
      level: "Entry / Intern",
      salaryMin: 5,
      salaryMax: 8,
      currency: "LPA",
      tags: ["Testing", "Edge Cases", "Bug Reports", "UX QA"],
      greenFlags: ["QA has release veto power", "No manual spreadsheet hell", "Flexible hours"],
      summary: "Break features before users do. You'll hunt weird edge cases, write crisp reproduction steps, and automate critical journeys.",
      daySplit: { build: 48, collab: 26, meetings: 12, learn: 14 },
      skills: { Frontend: 70, Logic: 84, Design: 65, Systems: 78, Comms: 80 },
      challenge: {
        type: "priority-rank",
        title: "Triage Release Blockers",
        prompt: "Release ships in 2 hours. Rank these 4 bugs from MOST CRITICAL (fix before launch) to LOWEST:",
        timeLimitSec: 120,
        items: [
          "Users can view another candidate's private email by editing the URL ID",
          "Footer copyright still shows last year instead of current year",
          "Submit button fails silently on mobile Safari when offline then online",
          "Tooltip arrow is shifted 2px left on ultrawide monitors"
        ],
        correctOrder: [0, 2, 1, 3],
        explanation: "Security/privacy leaks are always P0, followed by core functional failures on mobile, then minor copy issues, and lastly tiny cosmetic nudges."
      }
    },
    {
      id: "job_pm_spark",
      company: "SparkFlow",
      initials: "SF",
      color: "#8b5cf6",
      image: "assets/office-team.jpg",
      title: "Associate Product Manager",
      track: "Product",
      location: "Mumbai · Hybrid (2d)",
      workMode: "Hybrid",
      level: "Entry / Intern",
      salaryMin: 7,
      salaryMax: 11.5,
      currency: "LPA",
      tags: ["Prioritization", "User Research", "Specs", "Strategy"],
      greenFlags: ["Ship weekly", "Customer-call culture", "Clear growth rubric"],
      summary: "Own a small product surface end-to-end: interview users, scope crisp v1 specs, align design & engineering, and measure outcomes.",
      daySplit: { build: 30, collab: 30, meetings: 24, learn: 16 },
      skills: { Frontend: 55, Logic: 78, Design: 76, Systems: 66, Comms: 95 },
      challenge: {
        type: "scenario",
        title: "Handle Competing Stakeholder Requests",
        prompt: "Sales wants a custom PDF export for one prospect, Engineering wants to pay down auth debt, and 34% of users complain search is slow. You can only pick ONE sprint focus. What's the strongest product call?",
        timeLimitSec: 90,
        code: null,
        options: [
          "Promise all three in the same sprint so no stakeholder feels ignored.",
          "Pick the slow search fix if metrics show it blocks retention/activation, while sharing transparent trade-offs and timelines for the others.",
          "Always build whatever Sales asks because revenue requests never wait.",
          "Delay the sprint by two weeks to run a 20-question internal survey."
        ],
        correctIndex: 1,
        explanation: "Strong PMs optimize for high-leverage user impact backed by data, while communicating explicit trade-offs rather than over-committing."
      }
    },
    {
      id: "job_sec_guard",
      company: "RedLine Ops",
      initials: "RL",
      color: "#f43f5e",
      image: "assets/office-modern.jpg",
      title: "Application Security Analyst (Jr)",
      track: "Security",
      location: "Remote · India",
      workMode: "Remote",
      level: "Junior",
      salaryMin: 9,
      salaryMax: 14,
      currency: "LPA",
      tags: ["OWASP", "XSS", "Auth Flows", "Threat Modeling"],
      greenFlags: ["Funded bug-bounty practice", "CTF Fridays", "No blame culture"],
      summary: "Review pull requests for common vulnerabilities, harden client-side rendering, and educate teams with practical, developer-friendly fixes.",
      daySplit: { build: 46, collab: 24, meetings: 10, learn: 20 },
      skills: { Frontend: 68, Logic: 90, Design: 40, Systems: 94, Comms: 75 },
      challenge: {
        type: "code-spot",
        title: "Defend Against Stored XSS",
        prompt: "A job board renders applicant bios using the snippet below. What vulnerability does this introduce, and how do you fix it safely?",
        timeLimitSec: 90,
        code: `function renderApplicantBio(container, bioText) {\n  container.innerHTML = \`<p class="bio">\${bioText}</p>\`;\n}`,
        options: [
          "SQL Injection: wrap bioText in encodeURI() before putting it in innerHTML.",
          "Stored XSS: untrusted HTML/script tags execute directly; create the <p> element and assign bioText via textContent.",
          "CORS error: bioText must be fetched from the same domain via POST.",
          "No vulnerability: template literals automatically sanitize script tags."
        ],
        correctIndex: 1,
        explanation: "Interpolating raw user text into innerHTML allows script injection (XSS). Using textContent treats the value strictly as plain text."
      }
    },
    {
      id: "job_ai_ops",
      company: "PromptForge",
      initials: "PF",
      color: "#14b8a6",
      image: "assets/office-design.jpg",
      title: "Frontend + AI Workflow Builder",
      track: "Frontend",
      location: "Bengaluru · Remote",
      workMode: "Remote",
      level: "Entry / Intern",
      salaryMin: 7.5,
      salaryMax: 12,
      currency: "LPA",
      tags: ["JS Tooling", "UX Polish", "Evals", "Automation"],
      greenFlags: ["High autonomy", "Transparent salary bands", "4.5-day focus weeks"],
      summary: "Design intuitive browser tools that help non-technical teams test prompts, compare outputs, and ship reliable automations.",
      daySplit: { build: 58, collab: 18, meetings: 10, learn: 14 },
      skills: { Frontend: 86, Logic: 82, Design: 78, Systems: 72, Comms: 74 },
      challenge: {
        type: "scenario",
        title: "Design Honest Loading States",
        prompt: "Your tool takes 4–8 seconds to evaluate a user's draft. Users think the app froze and repeatedly click 'Run'. What's the best UX solution?",
        timeLimitSec: 90,
        code: null,
        options: [
          "Hide the cursor and freeze scrolling until the task completes.",
          "Disable duplicate clicks, show live stage progress (e.g., 'Checking clarity → Scoring logic'), and keep a cancel/escape option.",
          "Show a fake 100% progress bar immediately so users feel reassured.",
          "Force users to refresh the page manually to see the updated score."
        ],
        correctIndex: 1,
        explanation: "Preventing double-submits, surfacing truthful step feedback, and keeping user control builds trust during multi-second operations."
      }
    }
  ];

  const SEED_SUBMISSIONS = [
    {
      id: "sub_seed_1",
      jobId: "job_fe_pulse",
      applicantAlias: "Candidate #412",
      applicantName: "Aarav Mehta",
      applicantCollege: "IIIT Hyderabad",
      score: 94,
      timeSec: 34,
      stage: "interview",
      unmasked: false,
      challengeType: "code-spot",
      isCurrentUser: false,
      submittedAt: "2026-12-19T10:20:00.000Z"
    },
    {
      id: "sub_seed_2",
      jobId: "job_ux_craft",
      applicantAlias: "Candidate #589",
      applicantName: "Priya Nair",
      applicantCollege: "NID Ahmedabad",
      score: 91,
      timeSec: 41,
      stage: "shortlisted",
      unmasked: false,
      challengeType: "scenario",
      isCurrentUser: false,
      submittedAt: "2026-12-19T14:05:00.000Z"
    },
    {
      id: "sub_seed_3",
      jobId: "job_be_iron",
      applicantAlias: "Candidate #703",
      applicantName: "Rohan Verma",
      applicantCollege: "NIT Surathkal",
      score: 86,
      timeSec: 52,
      stage: "submitted",
      unmasked: false,
      challengeType: "code-spot",
      isCurrentUser: false,
      submittedAt: "2026-12-20T06:15:00.000Z"
    },
    {
      id: "sub_seed_4",
      jobId: "job_data_lens",
      applicantAlias: "Candidate #819",
      applicantName: "Sneha Kulkarni",
      applicantCollege: "BITS Pilani",
      score: 89,
      timeSec: 63,
      stage: "offer",
      unmasked: true,
      challengeType: "priority-rank",
      isCurrentUser: false,
      submittedAt: "2026-12-18T16:40:00.000Z"
    },
    {
      id: "sub_seed_5",
      jobId: "job_sec_guard",
      applicantAlias: "Candidate #925",
      applicantName: "Kabir Das",
      applicantCollege: "VIT Vellore",
      score: 78,
      timeSec: 68,
      stage: "submitted",
      unmasked: false,
      challengeType: "code-spot",
      isCurrentUser: false,
      submittedAt: "2026-12-20T08:30:00.000Z"
    }
  ];

  function createInitialState() {
    return {
      version: 2,
      mode: "candidate",
      candidate: {
        alias: "Candidate #204",
        realName: "Sayan Demo",
        college: "Your College Name",
        headline: "Builder proving skills directly — zero PDF resume.",
        skills: {
          Frontend: 78,
          Logic: 76,
          Design: 70,
          Systems: 62,
          Comms: 74
        }
      },
      jobs: JSON.parse(JSON.stringify(SEED_JOBS)),
      savedJobIds: ["job_ux_craft"],
      skippedJobIds: [],
      submissions: JSON.parse(JSON.stringify(SEED_SUBMISSIONS))
    };
  }

  global.NoResumeSeed = {
    SKILL_AXES,
    DAY_SPLIT_META,
    SEED_JOBS,
    SEED_SUBMISSIONS,
    createInitialState
  };
})(window);
