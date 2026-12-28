/**
 * HYELZOR 3.0 — entry point.
 * Wires the independent modules together; each one owns a single behaviour.
 */
import {
  $,
  effectsEnabled,
  prefersReducedData,
  prefersReducedMotion,
  restoreEffects,
} from "./core.js";
import { initPreloader } from "./preloader.js";
import { initCursor } from "./cursor.js";
import { initParallax, initReveal, initScrollProgress } from "./reveal.js";
import { initNav } from "./nav.js";
import { initTilt } from "./tilt.js";
import { initRadar } from "./radar.js";
import { initJourney } from "./journey.js";
import { initLightbox } from "./lightbox.js";
import { initTerminal } from "./terminal.js";
import { initGlitch } from "./glitch.js";
import { initToast } from "./toast.js";
import { initTransitions } from "./transitions.js";
import { initCommands } from "./commands.js";
import { initProjects } from "./projects.js";
import { initSound } from "./sound.js";
import { initSecrets } from "./secrets.js";

/**
 * The astronaut loop is the heaviest asset on the page, so it only loads on
 * capable screens and pauses whenever it leaves the viewport.
 */
function initPilot() {
  const video = $("[data-pilot]");
  if (!video) return;

  const capable =
    !prefersReducedMotion() &&
    !prefersReducedData() &&
    window.matchMedia("(min-width: 720px)").matches;

  if (!capable) return;

  const wrapper = video.parentElement;

  video.addEventListener("playing", () => wrapper?.classList.add("is-playing"), { once: true });

  const play = () => {
    const attempt = video.play();
    if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
  };

  const start = () => {
    if (video.readyState === 0) video.load();
    play();
  };

  if (document.documentElement.classList.contains("is-ready")) start();
  else document.addEventListener("hyelzor:ready", start, { once: true });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) play();
          else video.pause();
        });
      },
      { threshold: 0.02 },
    );
    observer.observe(video);
  }
}

function initYear() {
  const year = $("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
}

function applyStoredTheme() {
  try {
    if (window.localStorage.getItem("hyelzor:theme") === "ember") {
      document.documentElement.dataset.theme = "ember";
    }
  } catch (error) {
    /* storage may be unavailable */
  }
}

function boot() {
  restoreEffects();
  applyStoredTheme();

  initToast();
  initPreloader();
  initNav();
  initCursor();
  initReveal();
  initParallax();
  initScrollProgress();
  initTilt();
  initRadar();
  initJourney();
  initLightbox();
  initTerminal();
  initGlitch();
  initTransitions();
  initProjects();
  initCommands();
  initSound();
  initSecrets();
  initPilot();
  initYear();

  // A single place to know whether the heavy layer is allowed to run.
  document.addEventListener("hyelzor:effects", () => {
    if (!effectsEnabled()) document.documentElement.classList.remove("has-cursor");
  });
}

boot();
