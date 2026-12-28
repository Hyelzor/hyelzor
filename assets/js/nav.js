/**
 * Header behaviour: condensed bar on scroll, moving nav indicator, scroll spy
 * and the full-screen mobile menu.
 */
import { $, $$, onScroll } from "./core.js";

export function initNav() {
  const header = $("[data-header]");
  const nav = $("[data-nav]");
  const indicator = $("[data-nav-indicator]");
  const toggle = $("[data-nav-toggle]");
  const overlay = $("[data-nav-overlay]");
  const root = document.documentElement;

  if (header) {
    onScroll((y) => header.classList.toggle("is-scrolled", y > 24));
  }

  /* --- scroll spy -------------------------------------------------------- */
  const links = nav ? $$(".nav__link", nav) : [];
  const targets = links
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter((entry) => entry.section);

  let activeLink = null;

  const moveIndicator = () => {
    if (!nav || !indicator) return;
    if (!activeLink) {
      nav.classList.remove("has-active");
      return;
    }
    nav.classList.add("has-active", "is-ready");
    const navRect = nav.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    indicator.style.setProperty("--x", linkRect.left - navRect.left + "px");
    indicator.style.setProperty("--w", linkRect.width + "px");
  };

  if (targets.length) {
    onScroll(() => {
      const line = window.innerHeight * 0.32;
      let current = null;
      targets.forEach((entry) => {
        if (entry.section.getBoundingClientRect().top <= line) current = entry.link;
      });

      if (current !== activeLink) {
        activeLink = current;
        links.forEach((link) => link.classList.toggle("is-active", link === current));
      }
      moveIndicator();
    });

    window.addEventListener("resize", moveIndicator, { passive: true });
    // Wait for fonts before measuring, otherwise the pill lands slightly off.
    if (document.fonts) {
      document.fonts.ready.then(moveIndicator).catch(() => {});
    }
  }

  /* --- mobile menu ------------------------------------------------------- */
  if (!toggle || !overlay) return;

  const setOpen = (open) => {
    root.classList.toggle("nav-open", open);
    document.body.classList.toggle("is-locked", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    overlay.setAttribute("aria-hidden", String(!open));

    if (open) {
      // The overlay becomes visible through a class change, so wait for the
      // next style flush before moving focus into it.
      window.setTimeout(() => {
        const first = overlay.querySelector("a");
        if (first) first.focus({ preventScroll: true });
      }, 60);
    } else if (overlay.contains(document.activeElement)) {
      toggle.focus({ preventScroll: true });
    }
  };

  toggle.addEventListener("click", () => setOpen(!root.classList.contains("nav-open")));
  overlay.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && root.classList.contains("nav-open")) setOpen(false);
  });

  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth > 1000 && root.classList.contains("nav-open")) setOpen(false);
    },
    { passive: true },
  );
}
