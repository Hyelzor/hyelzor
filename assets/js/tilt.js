/**
 * Perspective tilt for project cards, with a pointer-tracked glare.
 */
import { $$, effectsEnabled, hasFinePointer, lerp, prefersReducedMotion } from "./core.js";

export function initTilt() {
  if (!hasFinePointer() || prefersReducedMotion()) return;

  const cards = $$("[data-tilt]");
  const MAX = 5.5;

  cards.forEach((card) => {
    let frame = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const animate = () => {
      currentX = lerp(currentX, targetX, 0.12);
      currentY = lerp(currentY, targetY, 0.12);
      card.style.transform =
        "perspective(1100px) rotateX(" +
        (-currentY * MAX).toFixed(2) +
        "deg) rotateY(" +
        (currentX * MAX).toFixed(2) +
        "deg)";

      if (Math.abs(currentX - targetX) > 0.0005 || Math.abs(currentY - targetY) > 0.0005) {
        frame = requestAnimationFrame(animate);
      } else {
        frame = null;
      }
    };

    card.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "touch" || !effectsEnabled()) return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        targetX = x;
        targetY = y;

        // The glare lives inside the media box, so track the pointer there.
        const glareTarget = card.querySelector(".work-card__media") || card;
        const glareRect = glareTarget.getBoundingClientRect();
        const gx = (event.clientX - glareRect.left) / glareRect.width;
        const gy = (event.clientY - glareRect.top) / glareRect.height;
        card.style.setProperty("--mx", (gx * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (gy * 100).toFixed(1) + "%");
        if (frame === null) frame = requestAnimationFrame(animate);
      },
      { passive: true },
    );

    card.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      if (frame === null) frame = requestAnimationFrame(animate);
    });
  });
}
