import type { ChatInput } from "../validators/ai.validator.js";

/**
 * AI Health Assistant: STUB.
 *
 * Planned design (see README "AI Health Assistant"):
 *  1. Embed the user's question and search pgvector embeddings of the catalogue,
 *     filtered to requiresPrescription = false and stock > 0 (Rx items are never retrievable).
 *  2. Ask an LLM (Gemini or OpenAI) to answer using only the retrieved products,
 *     with a fixed system prompt: no diagnosis, no dosing beyond the label, OTC only.
 *  3. Return product suggestions by id, always with the disclaimer below.
 *
 * Until then it returns a placeholder, but it already applies the safety rails that
 * don't need a model: an emergency check and the disclaimer.
 */

export const DISCLAIMER =
  "This assistant gives general information only and is not a substitute for a doctor or pharmacist. " +
  "See a doctor if symptoms are severe, last more than a few days, or keep coming back.";

// Phrases that should never get a shopping answer. Deliberately broad: a false positive only
// shows emergency advice. 112 is India's national emergency number.
const RED_FLAGS = [
  "chest pain", "can't breathe", "cannot breathe", "difficulty breathing", "shortness of breath",
  "unconscious", "fainted", "seizure", "stroke", "heart attack", "severe bleeding", "overdose",
  "poisoning", "suicide", "kill myself", "self harm", "self-harm", "blood in vomit", "coughing blood",
];

export interface ChatReply {
  reply: string;
  urgent: boolean;
  suggestions: { id: string; name: string; slug: string }[];
  disclaimer: string;
  status: "placeholder";
}

export function chat({ message }: ChatInput): ChatReply {
  const text = message.toLowerCase();
  if (RED_FLAGS.some((flag) => text.includes(flag))) {
    return {
      reply:
        "This sounds like it could be serious. Please call 112 or go to the nearest hospital now. " +
        "If you are thinking about harming yourself, you can call the Tele-MANAS helpline on 14416, any time.",
      urgent: true,
      suggestions: [],
      disclaimer: DISCLAIMER,
      status: "placeholder",
    };
  }
  return {
    reply:
      "Thanks for trying the AI Health Assistant. It's still being built, so it can't answer questions yet. " +
      "For now, search the shop by symptom (for example \"fever\" or \"acidity\"), or ask a pharmacist.",
    urgent: false,
    suggestions: [],
    disclaimer: DISCLAIMER,
    status: "placeholder",
  };
}
