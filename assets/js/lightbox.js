/**
 * Laboratory viewer: native dialog, keyboard browsing and click-to-zoom with
 * drag-to-pan. Zoom resets whenever the artwork changes.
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
  let zoom = 1;
  let offsetX = 0;
  let offsetY = 0;
  let dragging = false;
  let startX = 0;
  let startY = 0;

  const applyTransform = (animate = true) => {
    if (!image) return;
    image.style.setProperty("--zoom", zoom.toFixed(2));
    image.style.setProperty("--tx", offsetX + "px");
    image.style.setProperty("--ty", offsetY + "px");
    dialog.classList.toggle("is-zoomed", zoom > 1);
    dialog.classList.toggle("is-dragging", !animate);
  };

  const resetZoom = () => {
    zoom = 1;
    offsetX = 0;
    offsetY = 0;
    if (image) {
      image.style.setProperty("--ox", "50%");
      image.style.setProperty("--oy", "50%");
    }
    applyTransform();
  };

  const render = () => {
    const trigger = triggers[index];
    if (!trigger) return;
    const thumbnail = trigger.querySelector("img");

    if (image) {
      image.src = trigger.dataset.src || "";
      image.alt = thumbnail?.alt || "";
    }
    if (title) title.textContent = trigger.dataset.title || "";
    if (meta) meta.textContent = trigger.dataset.meta || "";

    resetZoom();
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

  const toggleZoom = (clientX, clientY) => {
    if (!image) return;

    if (zoom > 1) {
      resetZoom();
      return;
    }

    const rect = image.getBoundingClientRect();
    const x = clientX === undefined ? rect.width / 2 : clientX - rect.left;
    const y = clientY === undefined ? rect.height / 2 : clientY - rect.top;

    image.style.setProperty("--ox", ((x / rect.width) * 100).toFixed(2) + "%");
    image.style.setProperty("--oy", ((y / rect.height) * 100).toFixed(2) + "%");
    zoom = 1.9;
    offsetX = 0;
    offsetY = 0;
    applyTransform();
  };

  triggers.forEach((trigger, position) => {
    trigger.addEventListener("click", () => open(position));
  });

  closeBtn?.addEventListener("click", close);
  prevBtn?.addEventListener("click", () => step(-1));
  nextBtn?.addEventListener("click", () => step(1));

  image?.addEventListener("click", (event) => {
    if (dragging) return;
    toggleZoom(event.clientX, event.clientY);
  });

  image?.addEventListener("pointerdown", (event) => {
    if (zoom === 1) return;
    dragging = true;
    startX = event.clientX - offsetX;
    startY = event.clientY - offsetY;
    image.setPointerCapture(event.pointerId);
    applyTransform(false);
  });

  image?.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    offsetX = event.clientX - startX;
    offsetY = event.clientY - startY;
    applyTransform(false);
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    applyTransform();
  };

  image?.addEventListener("pointerup", endDrag);
  image?.addEventListener("pointercancel", endDrag);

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
    if (event.key === "z" || event.key === "Z") {
      event.preventDefault();
      toggleZoom();
    }
  });

  dialog.addEventListener("close", () => {
    document.body.classList.remove("is-locked");
    resetZoom();
    triggers[index]?.focus({ preventScroll: true });
  });

  onMediaChange("(max-width: 700px)", () => {
    if (dialog.open) close();
  });
}
