/**
 * Voice intents: the phrases the assistant understands and the section each
 * one opens. Pure data and matching so it can be tested without a browser.
 */

export const INTENTS = [
  {
    id: "home",
    target: "#home",
    reply: "Returning to the horizon.",
    phrases: ["go home", "home", "start", "beginning", "take me home"],
  },
  {
    id: "about",
    target: "#identity",
    reply: "Welcome to my digital identity.",
    phrases: ["about me", "about", "identity", "who are you", "profile"],
  },
  {
    id: "skills",
    target: "#matrix",
    reply: "Opening the skills matrix.",
    phrases: ["show skills", "skills", "matrix", "stack", "what can you do"],
  },
  {
    id: "projects",
    target: "#work",
    reply: "Accessing project universe.",
    phrases: ["open projects", "projects", "project", "work", "your work", "portfolio"],
  },
  {
    id: "laboratory",
    target: "#lab",
    reply: "Entering the creative laboratory.",
    phrases: ["creative lab", "lab", "laboratory", "experiments", "gallery"],
  },
  {
    id: "journey",
    target: "#journey",
    reply: "Tracing the journey.",
    phrases: ["show my journey", "journey", "timeline", "path", "history"],
  },
  {
    id: "contact",
    target: "#contact",
    reply: "Opening communication terminal.",
    phrases: ["contact me", "contact", "get in touch", "email", "hire"],
  },
];

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const tokenize = (value) => normalize(value).split(" ").filter(Boolean);

const scorePhrase = (tokens, phraseTokens) => {
  if (!phraseTokens.length || phraseTokens.length > tokens.length) return -1;

  for (let start = 0; start <= tokens.length - phraseTokens.length; start += 1) {
    let hit = true;
    for (let offset = 0; offset < phraseTokens.length; offset += 1) {
      if (tokens[start + offset] !== phraseTokens[offset]) {
        hit = false;
        break;
      }
    }
    if (hit) return 100 + phraseTokens.length;
  }

  const covered = phraseTokens.every((word) => tokens.indexOf(word) !== -1);
  return covered ? phraseTokens.length : -1;
};

/**
 * Find the intent a transcript points at, or null.
 * @param {string} transcript
 * @returns {typeof INTENTS[number] | null}
 */
export function matchIntent(transcript) {
  const tokens = tokenize(transcript);
  if (!tokens.length) return null;

  let best = null;
  let bestScore = 0;

  INTENTS.forEach((intent) => {
    intent.phrases.forEach((phrase) => {
      const score = scorePhrase(tokens, tokenize(phrase));
      if (score > bestScore) {
        best = intent;
        bestScore = score;
      }
    });
  });

  return best;
}
