/**
 * Cinematic entry: the manifesto plays once per session after the preloader and
 * hands control to the page when the visitor enters. Skipping is always one
 * keypress away, and reduced-motion visitors get the copy without the reveal.
 */
import { $, $$, prefersReducedMotion } from "./core.js";

const SEEN_KEY = "hyelzor:intro";
const LAYERS = [".site-header", ".site-main", ".site-footer", ".voice", ".cmdk", ".lightbox", ".project"];

export function initIntro() {
  const root = $("[data-intro]");
  const noop = { active: false, play: (done) => done() };
  if (!root) return noop;

  let seen = false;
  try {
    seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
  } catch (error) {
    // Storage can be blocked; the intro simply plays again.
  }
  if (seen) return noop;

  const enter = $("[data-intro-enter]", root);
  const skip = $("[data-intro-skip]", root);
  const layers = LAYERS.flatMap((selector) => $$(selector));

  let finished = false;
  let done = null;

  const finish = () => {
    if (finished) return;
    finished = true;

    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch (error) {
      // The entry still works without storage.
    }

    root.classList.add("is-leaving");
    document.documentElement.classList.remove("intro-open");

    const delay = prefersReducedMotion() ? 0 : 560;
    window.setTimeout(() => {
      layers.forEach((layer) => layer.removeAttribute("inert"));
      root.hidden = true;
      root.classList.remove("is-playing", "is-leaving");
      if (typeof done === "function") done();
    }, delay);
  };

  const play = (onDone) => {
    done = onDone;
    root.hidden = false;
    root.classList.add("is-playing");
    document.documentElement.classList.add("intro-open");
    layers.forEach((layer) => layer.setAttribute("inert", ""));

    window.setTimeout(
      () => enter?.focus({ preventScroll: true }),
      prefersReducedMotion() ? 0 : 420,
    );
  };

  enter?.addEventListener("click", finish);
  skip?.addEventListener("click", finish);

  document.addEventListener("keydown", (event) => {
    if (root.hidden) return;
    if (event.key === "Escape" || event.key === "Enter") {
      event.preventDefault();
      finish();
    }
  });

  return { active: true, play };
}
