// ai-service.js
// Connects SuperAI to the live Gemini API (free tier for local testing)

import { TUTOR_SYSTEM_PROMPT } from "./system-prompt.js";

// Paste your Gemini API key here for LOCAL testing only.
// Do NOT commit this key to a public GitHub repo.
const GEMINI_API_KEY = "AQ.Ab8RN6IdvNjTLCkp08PU8LidSr5TTDMH2JwqybJTOF81RugKCA";
const MODEL = "gemini-3.5-flash-lite";

/**
 * Sends the conversation history + active course/module context to Gemini.
 * @param {Array<{role: string, text: string}>} history
 * @param {Object} course
 * @param {Object} mod
 * @returns {Promise<string>} Raw AI text including the hidden <tutor_meta> block
 */
export async function askSuperAI(history, course, mod) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === "PASTE_YOUR_GEMINI_API_KEY_HERE") {
    throw new Error("Please paste your Gemini API key inside ai-service.js first.");
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  // Build context tags if a course/module is selected, otherwise use General Tutor Mode
  const contextHeader = course && mod
    ? `
<textbook id="T1">
Course: ${course.course_code} - ${course.title}
Module: ${mod.id} - ${mod.title}
Topics covered: ${mod.topics}
Primary open-access reference: ${course.open_resource.name} (${course.open_resource.url})
</textbook>
`
    : `
<context>
Mode: General Engineering Tutor (no specific module selected yet).
Teach whatever engineering topic the student asks about from first principles using the 4-stage loop.
</context>
`;


  // Format chat history for the Gemini API
  const contents = history.map((msg, index) => {
    const text =
      index === 0 && msg.role === "user"
        ? `${contextHeader}\nStudent message: ${msg.text}`
        : msg.text;

    return {
      role: msg.role === "ai" ? "model" : "user",
      parts: [{ text }]
    };
  });

  const payload = {
    system_instruction: {
      parts: [{ text: TUTOR_SYSTEM_PROMPT }]
    },
    contents,
    generationConfig: {
      temperature: 0.4
    }
  };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `API error (${response.status})`);
  }

  const data = await response.json();
  const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!replyText) {
    throw new Error("Gemini returned an empty response. Try again.");
  }

  return replyText;
}
