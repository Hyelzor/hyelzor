/**
 * Project explorer: reads the card markup and presents it in a dialog with
 * previous / next navigation. Nothing is duplicated between card and dialog.
 */
import { $, $$ } from "./core.js";

export function initProjects() {
  const dialog = $("[data-project-dialog]");
  const cards = $$(".work-card[data-project]");
  if (!dialog || !cards.length) return;

  const refs = {
    image: $("[data-project-image]", dialog),
    index: $("[data-project-index]", dialog),
    indexLabel: $("[data-project-index-label]", dialog),
    category: $("[data-project-category]", dialog),
    title: $("[data-project-title]", dialog),
    desc: $("[data-project-desc]", dialog),
    objective: $("[data-project-objective]", dialog),
    process: $("[data-project-process]", dialog),
    scope: $("[data-project-scope]", dialog),
    status: $("[data-project-status]", dialog),
    tags: $("[data-project-tags]", dialog),
    links: $("[data-project-links]", dialog),
    pos: $("[data-project-pos]", dialog),
  };

  let index = 0;

  const detail = (card, key) =>
    card.querySelector('[data-detail="' + key + '"]')?.textContent?.trim() || "—";

  const render = () => {
    const card = cards[index];
    const image = card.querySelector(".work-card__media img");

    if (refs.image && image) {
      refs.image.src = image.currentSrc || image.src;
      refs.image.srcset = image.getAttribute("srcset") || "";
      refs.image.sizes = image.getAttribute("sizes") || "";
      refs.image.alt = image.alt || "";
    }

    if (refs.title) refs.title.textContent = card.querySelector(".work-card__title")?.textContent.trim() || "";
    if (refs.desc) refs.desc.textContent = card.querySelector(".work-card__desc")?.textContent.trim() || "";
    if (refs.category) refs.category.textContent = card.dataset.category || "";
    if (refs.index) refs.index.textContent = card.dataset.index || "";
    if (refs.indexLabel) refs.indexLabel.textContent = card.dataset.index || "";
    if (refs.objective) refs.objective.textContent = detail(card, "objective");
    if (refs.process) refs.process.textContent = detail(card, "process");
    if (refs.scope) refs.scope.textContent = detail(card, "scope");
    if (refs.status) refs.status.textContent = detail(card, "status");

    if (refs.tags) {
      refs.tags.textContent = "";
      card.querySelectorAll(".tag-row li").forEach((entry) => {
        const item = document.createElement("li");
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.textContent = entry.textContent.trim();
        item.append(chip);
        refs.tags.append(item);
      });
    }

    if (refs.links) {
      refs.links.textContent = "";
      const links = Array.from(card.querySelectorAll(".work-card__link"));
      if (links.length) {
        links.forEach((link) => refs.links.append(link.cloneNode(true)));
      } else {
        const note = document.createElement("span");
        note.className = "project-dialog__none";
        note.textContent = "No public build or source link";
        refs.links.append(note);
      }
    }

    if (refs.pos) {
      refs.pos.textContent =
        String(index + 1).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0");
    }
  };

  const open = (position) => {
    index = (position + cards.length) % cards.length;
    render();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    $("[data-project-close]", dialog)?.focus({ preventScroll: true });
  };

  const step = (delta) => {
    index = (index + delta + cards.length) % cards.length;
    render();
  };

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const trigger = target ? target.closest("[data-project-open]") : null;
    if (!trigger) return;

    const slug = trigger.dataset.projectOpen;
    const position = cards.findIndex((card) => card.dataset.project === slug);
    if (position >= 0) open(position);
  });

  $("[data-project-close]", dialog)?.addEventListener("click", () => dialog.close());
  $("[data-project-prev]", dialog)?.addEventListener("click", () => step(-1));
  $("[data-project-next]", dialog)?.addEventListener("click", () => step(1));

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
  });
}
