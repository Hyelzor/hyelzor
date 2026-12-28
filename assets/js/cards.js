/**
 * Project card details: one open card at a time, driven by aria-expanded.
 */
import { $, $$ } from "./core.js";

export function initCards() {
  const cards = $$(".work-card");
  if (!cards.length) return;

  const setOpen = (card, open) => {
    card.classList.toggle("is-open", open);
    const toggle = $("[data-card-toggle]", card);
    if (toggle) toggle.setAttribute("aria-expanded", String(open));
  };

  cards.forEach((card) => {
    const toggle = $("[data-card-toggle]", card);
    if (!toggle) return;

    toggle.addEventListener("click", () => {
      const open = !card.classList.contains("is-open");
      cards.forEach((other) => setOpen(other, false));
      setOpen(card, open);
    });
  });
}
