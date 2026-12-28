/**
 * Shared primitives: DOM helpers, a single requestAnimationFrame ticker and
 * environment queries. Every module imports from here so the site keeps one
 * animation loop instead of one loop per effect.
 */

export const $ = (selector, scope = document) => scope.querySelector(selector);

export const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const lerp = (from, to, amount) => from + (to - from) * amount;

export const media = {
  reducedMotion: "(prefers-reduced-motion: reduce)",
  finePointer: "(hover: hover) and (pointer: fine)",
  desktop: "(min-width: 1000px)",
  motionAllowed: "(prefers-reduced-motion: no-preference)",
};

export const matches = (query) => window.matchMedia(query).matches;

export const prefersReducedMotion = () => matches(media.reducedMotion);

/* Decorative motion can also be switched off by hand from the command center. */
export const effectsOff = () => document.documentElement.classList.contains("is-effects-off");

export const hasFinePointer = () => matches(media.finePointer);

export const onMediaChange = (query, handler) => {
  const mql = window.matchMedia(query);
  mql.addEventListener("change", handler);
  return () => mql.removeEventListener("change", handler);
};

/* -------------------------------------------------------------------------
   Ticker
   ------------------------------------------------------------------------- */
const subscribers = new Set();
let frameId = null;
let lastTime = 0;
let running = false;

function tick(time) {
  if (!running) return;
  const delta = Math.min(time - lastTime, 64);
  lastTime = time;
  frameId = requestAnimationFrame(tick);
  subscribers.forEach((fn) => {
    try {
      fn(time, delta);
    } catch (error) {
      console.error("[hyelzor] frame error", error);
    }
  });
}

function start() {
  if (running) return;
  running = true;
  lastTime = performance.now();
  frameId = requestAnimationFrame(tick);
}

function stop() {
  running = false;
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = null;
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
  else if (subscribers.size) start();
});

/**
 * Subscribe to the shared animation loop.
 * @returns {() => void} unsubscribe
 */
export function onFrame(callback) {
  subscribers.add(callback);
  start();
  return () => {
    subscribers.delete(callback);
    if (!subscribers.size) stop();
  };
}

/* -------------------------------------------------------------------------
   Scroll
   ------------------------------------------------------------------------- */
const scrollListeners = new Set();
let scrollQueued = false;

function flushScroll() {
  scrollQueued = false;
  const y = window.scrollY;
  scrollListeners.forEach((fn) => fn(y));
}

function onScrollFrame() {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(flushScroll);
}

window.addEventListener("scroll", onScrollFrame, { passive: true });
window.addEventListener("resize", onScrollFrame, { passive: true });

/**
 * Batched scroll subscription; fires at most once per frame.
 * @returns {() => void} unsubscribe
 */
export function onScroll(callback) {
  scrollListeners.add(callback);
  callback(window.scrollY);
  return () => scrollListeners.delete(callback);
}

/* -------------------------------------------------------------------------
   Misc
   ------------------------------------------------------------------------- */
/**
 * Scroll a section into view below the fixed header and move focus to its
 * heading. Shared by the command center and the assistant.
 */
export function goToSection(selector) {
  const target = document.querySelector(selector);
  if (!target) return null;

  const heading = target.querySelector("h1, h2") || target;
  const temporary = !heading.hasAttribute("tabindex");
  if (temporary) heading.setAttribute("tabindex", "-1");

  // `body` is a scroll container, so scroll the document directly and clear
  // the fixed header instead of relying on scrollIntoView.
  const headerHeight =
    Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 76;
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight - 16);

  window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  heading.focus({ preventScroll: true });

  if (temporary) {
    heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
  }

  if (window.location.hash !== selector) {
    try {
      window.history.replaceState(null, "", selector);
    } catch (error) {
      // file:// and sandboxed frames reject history updates.
    }
  }

  return target;
}

export const prefersReducedData = () => {
  const connection = navigator.connection;
  return Boolean(connection && (connection.saveData || /2g/.test(connection.effectiveType || "")));
};

export const padNumber = (value, length = 3) => String(Math.round(value)).padStart(length, "0");

export const rand = (min, max) => min + Math.random() * (max - min);
