/**
 * HYELZOR AI: an optional voice layer for the portfolio. Speech output starts
 * muted, the microphone opens only on an explicit press, and one command ends
 * the session. Nothing is recorded, stored or sent anywhere.
 */
import { $, goToSection } from "./core.js";
import { matchIntent } from "./voice-intents.js";

const MUTE_KEY = "hyelzor:voice-muted";
const INTRO_KEY = "hyelzor:voice-intro";
const INTRO_LINE = "System online. Welcome to the digital universe of HYELZOR.";

const STATE_LABELS = {
  idle: "Idle",
  listening: "Listening",
  processing: "Processing",
  speaking: "Speaking",
  error: "Error",
};

const ERROR_MESSAGES = {
  "not-allowed": "Microphone access was blocked. Allow it in the address bar and try again.",
  "service-not-allowed": "This browser blocked speech recognition.",
  "audio-capture": "No microphone was found.",
  network: "Speech recognition needs a network connection.",
  "no-speech": "I did not hear anything. Try again.",
  aborted: "",
};

export function initVoice() {
  const root = $("[data-voice]");
  if (!root) return;

  const panel = $("[data-voice-panel]", root);
  const launcher = $("[data-voice-launcher]", root);
  const closeButton = $("[data-voice-close]", root);
  const mic = $("[data-voice-mic]", root);
  const muteButton = $("[data-voice-mute]", root);
  const status = $("[data-voice-status]", root);
  const transcriptEl = $("[data-voice-transcript]", root);
  const replyEl = $("[data-voice-reply]", root);
  const hint = $("[data-voice-hint]", root);
  const form = $("[data-voice-form]", root);
  const input = $("[data-voice-input]", root);

  if (!panel || !launcher) return;

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = window.speechSynthesis || null;

  let recognition = null;
  let listening = false;
  let state = "idle";
  let voice = null;
  let muted = true;

  try {
    muted = window.localStorage.getItem(MUTE_KEY) !== "0";
  } catch (error) {
    // Storage can be unavailable; muted stays the default.
  }

  const setState = (next, message) => {
    state = next;
    root.dataset.state = next;
    if (status) status.textContent = message || STATE_LABELS[next] || next;
  };

  const setTranscript = (text) => {
    if (transcriptEl) transcriptEl.textContent = text;
  };

  const setReply = (text) => {
    if (replyEl) replyEl.textContent = text;
  };

  /* --- speech out -------------------------------------------------------- */
  const pickVoice = () => {
    if (!synth) return;
    const voices = synth.getVoices();
    if (!voices.length) return;
    const english = voices.filter((entry) => /^en([-_]|$)/i.test(entry.lang));
    voice =
      english.find((entry) => /google uk english male/i.test(entry.name)) ||
      english.find((entry) => entry.localService) ||
      english[0] ||
      voices[0] ||
      null;
  };

  const cancelSpeech = () => {
    if (synth) synth.cancel();
  };

  const speak = (text) => {
    if (!synth || muted || !text) return;

    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) utterance.voice = voice;
    utterance.rate = 0.94;
    utterance.pitch = 0.9;
    utterance.volume = 0.9;
    utterance.addEventListener("start", () => setState("speaking"));
    utterance.addEventListener("end", () => {
      if (state === "speaking") setState("idle", "Ready");
    });
    utterance.addEventListener("error", () => setState("idle", "Ready"));
    synth.speak(utterance);
  };

  if (synth) {
    pickVoice();
    if (typeof synth.addEventListener === "function") {
      synth.addEventListener("voiceschanged", pickVoice);
    } else {
      synth.onvoiceschanged = pickVoice;
    }
  }

  /* --- recognition ------------------------------------------------------- */
  const stopListening = (abort) => {
    if (!recognition) return;
    try {
      if (abort) recognition.abort();
      else recognition.stop();
    } catch (error) {
      // The session may already be closed.
    }
    listening = false;
    mic?.setAttribute("aria-pressed", "false");
  };

  const handleTranscript = (raw) => {
    const transcript = String(raw || "").trim();
    if (!transcript) return;

    if (listening) stopListening(false);

    setTranscript("\u201C" + transcript + "\u201D");
    const intent = matchIntent(transcript);

    if (!intent) {
      setState("error", "No matching command");
      setReply("Try \u201Copen projects\u201D, \u201Cshow skills\u201D or \u201Ccontact me\u201D.");
      return;
    }

    setState("processing");
    setReply(intent.reply);
    goToSection(intent.target);

    if (muted) {
      setState("idle", "Ready");
      return;
    }

    speak(intent.reply);
    window.setTimeout(() => {
      if (state === "processing") setState("idle", "Ready");
    }, 2500);
  };

  const setupRecognition = () => {
    recognition = new Recognition();
    recognition.lang = document.documentElement.lang || "en-US";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.addEventListener("start", () => {
      listening = true;
      mic?.setAttribute("aria-pressed", "true");
      setState("listening");
    });

    recognition.addEventListener("result", (event) => {
      let interim = "";
      let final = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result.isFinal) final += result[0].transcript;
        else interim += result[0].transcript;
      }
      if (interim) setTranscript(interim.trim());
      if (final) handleTranscript(final);
    });

    recognition.addEventListener("error", (event) => {
      listening = false;
      mic?.setAttribute("aria-pressed", "false");
      const message = ERROR_MESSAGES[event.error];
      if (message === "") {
        setState("idle", "Ready");
        return;
      }
      setState("error", message || "Voice input failed. Try again.");
    });

    recognition.addEventListener("end", () => {
      listening = false;
      mic?.setAttribute("aria-pressed", "false");
      if (state === "listening") setState("idle", "Ready");
    });
  };

  const startListening = () => {
    if (!Recognition) {
      setState("error", "Voice input is not supported in this browser");
      input?.focus();
      return;
    }

    if (listening) {
      stopListening();
      return;
    }

    if (!recognition) setupRecognition();

    cancelSpeech();
    setReply("");
    setTranscript("Listening\u2026");

    try {
      recognition.start();
      listening = true;
      mic?.setAttribute("aria-pressed", "true");
      setState("listening");
    } catch (error) {
      setState("error", "The microphone is already open");
    }
  };

  /* --- panel ------------------------------------------------------------- */
  const isOpen = () => root.classList.contains("is-open");

  const open = () => {
    root.classList.add("is-open");
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");

    if (!Recognition && hint) {
      hint.textContent = "Voice input needs Chrome, Edge or Safari. Type a command instead.";
    }

    window.setTimeout(() => {
      const first = mic || input || closeButton;
      if (first) first.focus({ preventScroll: true });
    }, 40);
  };

  const close = (restoreFocus = true) => {
    if (listening) stopListening(true);
    cancelSpeech();
    root.classList.remove("is-open");
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    setState("idle", "Idle");
    if (restoreFocus) launcher.focus({ preventScroll: true });
  };

  /* --- mute -------------------------------------------------------------- */
  const applyMuted = (next, announce) => {
    muted = next;

    try {
      window.localStorage.setItem(MUTE_KEY, next ? "1" : "0");
    } catch (error) {
      // Storage is optional.
    }

    if (muteButton) {
      muteButton.setAttribute("aria-pressed", next ? "true" : "false");
      muteButton.textContent = next ? "Voice off" : "Voice on";
    }

    if (next) {
      cancelSpeech();
      setState("idle", "Voice off");
      return;
    }

    if (!announce) return;

    let seen = false;
    try {
      seen = Boolean(window.sessionStorage.getItem(INTRO_KEY));
      window.sessionStorage.setItem(INTRO_KEY, "1");
    } catch (error) {
      // Session storage is optional.
    }

    speak(seen ? "Voice online." : INTRO_LINE);
  };

  /* --- events ------------------------------------------------------------ */
  launcher.addEventListener("click", () => {
    if (isOpen()) close();
    else open();
  });

  closeButton?.addEventListener("click", () => close());
  mic?.addEventListener("click", startListening);
  muteButton?.addEventListener("click", () => applyMuted(!muted, true));

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = (input?.value || "").trim();
    if (!value) return;
    input.value = "";
    handleTranscript(value);
  });

  // Capture so the palette gets Escape first when both surfaces are open.
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !isOpen()) return;
      if (document.documentElement.classList.contains("cmdk-open")) return;
      event.preventDefault();
      close();
    },
    { capture: true },
  );

  applyMuted(muted, false);
}
