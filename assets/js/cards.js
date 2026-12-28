/**
 * Project explorer: every card opens a detail view built from that card's own
 * markup, with previous/next navigation. The view shows exactly what the card
 * contains -- no copy, technologies or links are invented for it.
 */
import { $, $$ } from "./core.js";

const largestSource = (image) => {
  if (!image) return "";
  const srcset = image.getAttribute("srcset") || "";
  const candidates = srcset
    .split(",")
    .map((entry) => entry.trim().split(/\s+/)[0])
    .filter(Boolean);
  return candidates.length ? candidates[candidates.length - 1] : image.getAttribute("src") || "";
};

export function initCards() {
  const dialog = $("[data-project-dialog]");
  const cards = $$(".work-card");
  if (!dialog || !cards.length) return;

  const image = $("[data-project-img]", dialog);
  const indexEl = $("[data-project-index]", dialog);
  const statusEl = $("[data-project-status]", dialog);
  const titleEl = $("[data-project-title]", dialog);
  const descEl = $("[data-project-desc]", dialog);
  const tagsEl = $("[data-project-tags]", dialog);
  const processSection = $("[data-project-process-section]", dialog);
  const processEl = $("[data-project-process]", dialog);
  const specEl = $("[data-project-spec]", dialog);
  const linksEl = $("[data-project-links]", dialog);
  const countEl = $("[data-project-count]", dialog);
  const closeButton = $("[data-project-close]", dialog);
  const prevButton = $("[data-project-prev]", dialog);
  const nextButton = $("[data-project-next]", dialog);

  let current = 0;
  let opener = null;

  const read = (card) => {
    const media = $(".work-card__media img", card);
    const meta = $(".work-card__meta span", card)?.textContent?.trim() || "";
    const link = $(".work-card__actions a", card);
    const spec = $$(".work-card__spec dt", card).map((term) => [
      term.textContent.trim(),
      term.nextElementSibling?.textContent?.trim() || "",
    ]);

    return {
      index: meta.split("/")[0].trim(),
      status: $(".work-card__status", card)?.textContent?.trim() || "",
      title: $(".work-card__title", card)?.textContent?.trim() || "",
      desc: $(".work-card__desc", card)?.textContent?.trim() || "",
      tags: $$(".tag-row .chip", card).map((chip) => chip.textContent.trim()),
      process: $(".work-card__details-inner > p", card)?.textContent?.trim() || "",
      spec,
      image: largestSource(media),
      alt: media?.getAttribute("alt") || "",
      link: link
        ? { href: link.getAttribute("href") || "", label: link.textContent.trim() }
        : null,
      note: $(".work-card__soon", card)?.textContent?.trim() || "",
    };
  };

  const render = (position) => {
    current = (position + cards.length) % cards.length;
    const data = read(cards[current]);

    if (image) {
      image.src = data.image;
      image.alt = data.alt;
    }
    if (indexEl) indexEl.textContent = data.index;
    if (statusEl) statusEl.textContent = data.status;
    if (titleEl) titleEl.textContent = data.title;
    if (descEl) descEl.textContent = data.desc;

    if (tagsEl) {
      tagsEl.textContent = "";
      data.tags.forEach((tag) => {
        const item = document.createElement("li");
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.textContent = tag;
        item.append(chip);
        tagsEl.append(item);
      });
    }

    if (processSection) processSection.hidden = !data.process;
    if (processEl) processEl.textContent = data.process;

    if (specEl) {
      specEl.textContent = "";
      data.spec.forEach(([term, value]) => {
        const dt = document.createElement("dt");
        dt.textContent = term;
        const dd = document.createElement("dd");
        dd.textContent = value;
        specEl.append(dt, dd);
      });
      specEl.hidden = data.spec.length === 0;
    }

    if (linksEl) {
      linksEl.textContent = "";
      if (data.link && data.link.href) {
        const link = document.createElement("a");
        link.className = "project__link";
        link.href = data.link.href;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = data.link.label;
        linksEl.append(link);
      } else if (data.note) {
        const note = document.createElement("span");
        note.className = "project__note";
        note.textContent = data.note;
        linksEl.append(note);
      }
    }

    if (countEl) {
      countEl.textContent =
        String(current + 1).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0");
    }
  };

  const open = (position, trigger) => {
    opener = trigger || null;
    render(position);
    document.body.classList.add("is-locked");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    closeButton?.focus({ preventScroll: true });
  };

  const close = () => {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  };

  const step = (direction) => render(current + direction);

  closeButton?.addEventListener("click", close);
  prevButton?.addEventListener("click", () => step(-1));
  nextButton?.addEventListener("click", () => step(1));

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
    if (opener && typeof opener.focus === "function") opener.focus({ preventScroll: true });
  });

  cards.forEach((card, index) => {
    const trigger = $("[data-card-open]", card);

    if (trigger) {
      trigger.addEventListener("click", (event) => {
        event.stopPropagation();
        open(index, trigger);
      });
    }

    card.addEventListener("click", (event) => {
      if (event.target.closest("a, button")) return;
      open(index, trigger || card);
    });
  });
}
