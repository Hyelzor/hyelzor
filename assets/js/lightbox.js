/**
 * Accessible artwork viewer for the laboratory. Uses a native dialog so focus,
 * escape handling and the backdrop come from the platform.
 */
import { $, $$, onMediaChange } from "./core.js";

export function initLightbox() {
  const dialog = $("[data-lightbox-dialog]");
  const triggers = $$("[data-lightbox]");
  if (!dialog || !triggers.length) return;

  const image = $("[data-lightbox-img]", dialog);
  const title = $("[data-lightbox-title]", dialog);
  const meta = $("[data-lightbox-meta]", dialog);
  const closeBtn = $("[data-lightbox-close]", dialog);
  const prevBtn = $("[data-lightbox-prev]", dialog);
  const nextBtn = $("[data-lightbox-next]", dialog);

  let index = 0;

  const render = () => {
    const trigger = triggers[index];
    if (!trigger) return;
    const source = trigger.dataset.src;
    const thumbnail = trigger.querySelector("img");

    if (image) {
      image.src = source || "";
      image.alt = thumbnail?.alt || "";
    }
    if (title) title.textContent = trigger.dataset.title || "";
    if (meta) meta.textContent = trigger.dataset.meta || "";
  };

  const open = (position) => {
    index = (position + triggers.length) % triggers.length;
    render();
    document.body.classList.add("is-locked");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    closeBtn?.focus({ preventScroll: true });
  };

  const close = () => {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  };

  const step = (direction) => {
    index = (index + direction + triggers.length) % triggers.length;
    render();
  };

  triggers.forEach((trigger, position) => {
    trigger.addEventListener("click", () => open(position));
  });

  closeBtn?.addEventListener("click", close);
  prevBtn?.addEventListener("click", () => step(-1));
  nextBtn?.addEventListener("click", () => step(1));

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  });

  dialog.addEventListener("close", () => {
    document.body.classList.remove("is-locked");
    triggers[index]?.focus({ preventScroll: true });
  });

  onMediaChange("(max-width: 700px)", () => {
    if (dialog.open) close();
  });
}
