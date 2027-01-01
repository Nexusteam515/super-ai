// app.js
// SuperAI frontend logic, KaTeX rendering, <tutor_meta> parser, Formula Sheet Drawer & live Gemini API

import { COURSES } from "./seed-data.js";
import { askSuperAI } from "./ai-service.js";
import {
  loginWithGoogle,
  logoutUser,
  watchAuth,
  saveFormulas,
  loadFormulas,
  savePracticeQuestion,
  loadPracticeQuestions,
  saveModuleProgress,
  loadAllProgress
} from "./firebase-service.js";

// --- State ---
const state = {
  user: null, 
  activeCourse: null,
  activeModule: null,
  stage: 1,
  formulas: [],
  generatedQuestions: [],
  conversationHistory: []
};
// --- DOM Elements ---
const homeView = document.getElementById("homeView");
const chatView = document.getElementById("chatView");
const backBtn = document.getElementById("backBtn");
const headerSubtitle = document.getElementById("headerSubtitle");
const courseList = document.getElementById("courseList");
const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const formulaDrawerBtn = document.getElementById("formulaDrawerBtn");
const formulaCount = document.getElementById("formulaCount");
const formulaOverlay = document.getElementById("formulaOverlay");
const closeDrawerBtn = document.getElementById("closeDrawerBtn");
const formulaList = document.getElementById("formulaList");
const stageSteps = document.querySelectorAll(".stage-step");
const quickChips = document.querySelectorAll(".quick-chip");

// --- Render Courses on Home View ---
function renderCourses() {
  courseList.innerHTML = "";

  COURSES.forEach((course, index) => {
    const card = document.createElement("div");
    card.className = "course-card" + (index === 0 ? " open" : "");

    const header = document.createElement("button");
    header.className = "course-header";
    header.innerHTML = `
      <div>
        <div class="course-code">${course.course_code}</div>
        <div class="course-title">${course.title}</div>
      </div>
      <span>▾</span>
    `;
    header.addEventListener("click", () => {
      card.classList.toggle("open");
    });

    const moduleList = document.createElement("div");
    moduleList.className = "module-list";

    course.modules.forEach((mod) => {
      const btn = document.createElement("button");
      btn.className = "module-item";
      btn.innerHTML = `
        <div>
          <div class="module-name">${mod.title}</div>
          <div class="module-topics">${mod.topics}</div>
        </div>
        <span>→</span>
      `;
      btn.addEventListener("click", () => startLesson(course, mod));
      moduleList.appendChild(btn);
    });

    card.appendChild(header);
    card.appendChild(moduleList);
    courseList.appendChild(card);
  });
}

// --- Start a Lesson ---
function startLesson(course, mod) {
  state.activeCourse = course;
  state.activeModule = mod;
  state.stage = 1;
  state.formulas = [];
  state.conversationHistory = [];

  headerSubtitle.textContent = `${course.course_code} · ${mod.title}`;
  homeView.classList.remove("active");
  chatView.classList.add("active");
  backBtn.classList.remove("hidden");
  formulaDrawerBtn.classList.remove("hidden");

  chatMessages.innerHTML = "";
  updateStageUI(1);
  updateFormulaDrawer();

  // Trigger live Stage 1 lesson from SuperAI
  const openingPrompt = `Start teaching me ${mod.title} (${mod.topics}) at Stage 1 (Concept intuition).`;
  state.conversationHistory.push({ role: "user", text: openingPrompt });
  fetchAndRenderAI();
}

// --- Go Back Home ---
backBtn.addEventListener("click", () => {
  chatView.classList.remove("active");
  homeView.classList.add("active");
  backBtn.classList.add("hidden");
  formulaDrawerBtn.classList.add("hidden");
  headerSubtitle.textContent = "Engineering Tutor";
});

// --- Parse <tutor_meta> Block & Render Message ---
function parseTutorMeta(rawText) {
  const metaRegex = /<tutor_meta>([\s\S]*?)<\/tutor_meta>/i;
  const match = rawText.match(metaRegex);
  let meta = null;
  let cleanText = rawText;

  if (match) {
    cleanText = rawText.replace(metaRegex, "").trim();
    try {
      meta = JSON.parse(match[1].trim());
    } catch (err) {
      console.warn("Could not parse <tutor_meta> JSON:", err);
    }
  }

  return { cleanText, meta };
}

function handleAIResponse(rawText) {
  const { cleanText, meta } = parseTutorMeta(rawText);

  appendMessage("ai", cleanText, meta?.source_ids || []);

  if (meta) {
    try {
      if (meta.stage) {
        state.stage = meta.stage;
        updateStageUI(meta.stage);
        if (state.user && state.activeCourse && state.activeModule) {
          saveModuleProgress(
            state.user.uid,
            state.activeCourse.course_code,
            state.activeModule.id,
            meta.stage
          );
        }
      }

      if (Array.isArray(meta.formulas) && meta.formulas.length > 0) {
        meta.formulas.forEach((f) => {
          const exists = state.formulas.some((item) => item.latex === f.latex);
          if (!exists) state.formulas.push(f);
        });
        updateFormulaDrawer();
        if (state.user) saveFormulas(state.user.uid, state.formulas);
      }

      if (Array.isArray(meta.generated_questions) && meta.generated_questions.length > 0) {
        meta.generated_questions.forEach((q) => {
          const exists = state.generatedQuestions.some((item) => item.question === q.question);
          if (!exists) {
            state.generatedQuestions.push(q);
            if (state.user) savePracticeQuestion(state.user.uid, q);
          }
        });
        renderQuestionBank();
        updateProgressUI();
      }
    } catch (err) {
      console.error("Background update error:", err);
    }
  }
}



function appendMessage(role, text, sourceIds = []) {
  const bubble = document.createElement("div");
  bubble.className = `message ${role}`;

  // Convert simple newlines into paragraphs/breaks safely
  const formatted = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n\n/g, "<br><br>")
    .replace(/\n/g, "<br>");

  bubble.innerHTML = formatted;

  // Source badges for AI messages
  if (role === "ai" && sourceIds.length > 0) {
    const badgesWrap = document.createElement("div");
    badgesWrap.className = "source-badges";
    sourceIds.forEach((id) => {
      const badge = document.createElement("span");
      badge.className = "badge";
      if (id.startsWith("C")) badge.textContent = `Course Notes (${id})`;
      else if (id.startsWith("T")) badge.textContent = `Open Textbook (${id})`;
      else if (id.startsWith("W")) badge.textContent = `Web Search (${id})`;
      else badge.textContent = id;
      badgesWrap.appendChild(badge);
    });
    bubble.appendChild(badgesWrap);
  }

  chatMessages.appendChild(bubble);
  renderMath(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// --- KaTeX Auto-Render Helper ---
function renderMath(element) {
  if (window.renderMathInElement) {
    window.renderMathInElement(element, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false }
      ],
      throwOnError: false
    });
  }
}

// --- Update 4-Stage Progress Bar ---
function updateStageUI(currentStage) {
  stageSteps.forEach((el) => {
    const stepNum = Number(el.dataset.stage);
    el.classList.remove("active", "done");
    if (stepNum < currentStage) el.classList.add("done");
    else if (stepNum === currentStage) el.classList.add("active");
  });
}

// --- Update Formula Sheet Drawer ---
function updateFormulaDrawer() {
  formulaCount.textContent = state.formulas.length;

  if (state.formulas.length === 0) {
    formulaList.innerHTML = `<p class="empty-state">Formulas from your current lesson will appear here automatically.</p>`;
    return;
  }

  formulaList.innerHTML = "";
  state.formulas.forEach((f) => {
    const card = document.createElement("div");
    card.className = "formula-card";
    card.innerHTML = `
      <div>$$${f.latex}$$</div>
      <div class="formula-meaning"><strong>${f.meaning}</strong>${f.units ? ` — Units: ${f.units}` : ""}</div>
    `;
    formulaList.appendChild(card);
    renderMath(card);
  });
}

formulaDrawerBtn.addEventListener("click", () => {
  formulaOverlay.classList.remove("hidden");
});

closeDrawerBtn.addEventListener("click", () => {
  formulaOverlay.classList.add("hidden");
});

formulaOverlay.addEventListener("click", (e) => {
  if (e.target === formulaOverlay) formulaOverlay.classList.add("hidden");
});

// --- Chat Input & Quick Chips ---
chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = userInput.value.trim();
  if (!text) return;
  sendUserMessage(text);
  userInput.value = "";
});

quickChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    sendUserMessage(chip.dataset.prompt);
  });
});

// --- Make 4-Stage Bar Clickable ---
const stageNames = {
  1: "Concept intuition",
  2: "Derivation",
  3: "Worked example",
  4: "Guided practice"
};

stageSteps.forEach((step) => {
  step.style.cursor = "pointer";
  step.addEventListener("click", () => {
    const targetStage = Number(step.dataset.stage);
    if (!state.activeModule || targetStage === state.stage) return;
    state.stage = targetStage;
    updateStageUI(targetStage);
    sendUserMessage(
      `Switch to Stage ${targetStage}: ${stageNames[targetStage]} for ${state.activeModule.title}.`
    );
  });
});

function sendUserMessage(text) {
  appendMessage("user", text);
  state.conversationHistory.push({ role: "user", text });
  fetchAndRenderAI();
}

async function fetchAndRenderAI() {
  const thinkingBubble = document.createElement("div");
  thinkingBubble.className = "message ai";
  thinkingBubble.textContent = "SuperAI is thinking...";
  chatMessages.appendChild(thinkingBubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  try {
    const rawReply = await askSuperAI(
      state.conversationHistory,
      state.activeCourse,
      state.activeModule
    );
    thinkingBubble.remove();
    state.conversationHistory.push({ role: "ai", text: rawReply });
    handleAIResponse(rawReply);
  } catch (err) {
    thinkingBubble.textContent = `⚠️ ${err.message}`;
  }
}

// --- Init ---
renderCourses();
// --- Render Live Tests & Past Qs Bank ---
function renderQuestionBank() {
  const container = document.getElementById("questionBankList");
  if (!container) return;

  if (state.generatedQuestions.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:24px; opacity:0.8;">
        Study any topic in the <strong>Tutor</strong> tab and 2 tailored practice questions will automatically appear here!
      </div>
    `;
    return;
  }

  container.innerHTML = "";
  state.generatedQuestions.forEach((q) => {
    const card = document.createElement("div");
    card.className = "course-card";
    card.style.padding = "16px";
    card.style.marginBottom = "12px";

    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <span style="font-size:12px; font-weight:700; opacity:0.8;">${q.course_code || "GEN"} • ${q.topic || "General"}</span>
        <span style="font-size:11px; padding:3px 8px; border-radius:12px; background:rgba(255,255,255,0.45); font-weight:600;">${q.difficulty || "Medium"}</span>
      </div>
      <div style="font-size:14px; line-height:1.5; margin-bottom:12px;">${q.question}</div>
      <button class="solve-btn" style="padding:8px 14px; border:none; border-radius:10px; font-weight:600; cursor:pointer;">
        Solve with Tutor
      </button>
    `;

    card.querySelector(".solve-btn").addEventListener("click", () => {
      // Switch to Tutor tab
      const tutorTab = document.querySelector('[data-tab="chat"]');
      if (tutorTab) tutorTab.click();
      sendUserMessage(`Guide me step-by-step on this practice question (don't give the answer yet): ${q.question}`);
    });

    container.appendChild(card);
      if (typeof renderMathInElement === "function") {
      renderMathInElement(card, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true }
        ],
        throwOnError: false
      });
    }
});
}

// --- Update Progress Tab Stats ---
function updateProgressUI() {
  const formulasEl = document.getElementById("statFormulas") || document.querySelector('[data-stat="formulas"]');
  const questionsEl = document.getElementById("statQuestions") || document.querySelector('[data-stat="questions"]');
  const modulesEl = document.getElementById("statModules") || document.querySelector('[data-stat="modules"]');

  if (formulasEl) formulasEl.textContent = state.formulas.length;
  if (questionsEl) questionsEl.textContent = state.generatedQuestions.length;
  if (modulesEl) modulesEl.textContent = state.progress.length;
}

// --- Google Auth State Listener ---
watchAuth(async (user) => {
  state.user = user;
  const authBtn = document.getElementById("googleLoginBtn");
if (authBtn) authBtn.textContent = "Signed in";
  if (user) {
    console.log("Signed in as:", user.displayName);
    const [savedFormulas, savedQuestions, savedProgress] = await Promise.all([
      loadFormulas(user.uid),
      loadPracticeQuestions(user.uid),
      loadAllProgress(user.uid)
    ]);

    state.formulas = savedFormulas;
    state.generatedQuestions = savedQuestions;
    state.progress = savedProgress;

    updateFormulaDrawer();
    renderQuestionBank();
    const authBtn = document.getElementById("googleLoginBtn");
if (authBtn) authBtn.textContent = "Sign in with Google";
    updateProgressUI();
  } else {
    renderQuestionBank();
    updateProgressUI();
  }
});

// Wire up any login/logout button if present in your HTML
document.addEventListener("click", async (e) => {
  if (e.target.closest("#googleLoginBtn")) {
    try {
      await loginWithGoogle();
    } catch (err) {
      alert("Sign-in error: " + err.message);
    }
  }
  if (e.target.closest("#logoutBtn")) {
    await logoutUser();
  }
});
