/**
 * Screen transitions between sections: a scan sweep, a heading glitch and a
 * single smooth scroll. Also lights each section edge as it arrives.
 */
import { $, $$, prefersReducedMotion } from "./core.js";

let scanTimer = 0;

export function playScan() {
  if (prefersReducedMotion()) return;
  const scan = $("[data-scan]");
  if (!scan) return;

  scan.classList.remove("is-on");
  // Force a reflow so the animation can restart immediately.
  void scan.offsetWidth;
  scan.classList.add("is-on");

  window.clearTimeout(scanTimer);
  scanTimer = window.setTimeout(() => scan.classList.remove("is-on"), 950);
}

export function navigateTo(hash) {
  const target = document.querySelector(hash);
  if (!target) return;

  playScan();
  target.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });

  if (window.location.hash !== hash) {
    window.history.pushState(null, "", hash);
  }

  if (prefersReducedMotion()) return;
  target.classList.add("is-arriving");
  window.setTimeout(() => target.classList.remove("is-arriving"), 950);
}

export function initTransitions() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;

    const hash = link.getAttribute("href");
    if (!hash || hash === "#" || !document.querySelector(hash)) return;

    event.preventDefault();
    navigateTo(hash);
  });

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-active");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08 },
  );

  $$("main section").forEach((section) => observer.observe(section));
}
