/**
 * Discipline map. Values come from qualitative tiers (core / working /
 * exploring) taken from the list markup — no invented proficiency scores.
 */
import { $, $$ } from "./core.js";

const CENTER = 200;
const RADIUS = 148;
const RINGS = [0.25, 0.5, 0.75, 1];
const TIERS = { core: 1, working: 0.78, exploring: 0.56 };
const SVG_NS = "http://www.w3.org/2000/svg";

const pointAt = (index, total, radius) => {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  return [CENTER + Math.cos(angle) * radius, CENTER + Math.sin(angle) * radius];
};

const make = (tag, attributes) => {
  const element = document.createElementNS(SVG_NS, tag);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
};

const tierValue = (tier) => TIERS[tier] ?? 0.66;

export function initRadar() {
  const chart = $("[data-radar]");
  const list = $("[data-skills]");
  if (!chart || !list) return;

  const rows = $$("[data-skill]", list);
  if (!rows.length) return;

  const skills = rows.map((row) => ({
    row,
    label: row.querySelector(".skill__name")?.textContent?.trim() || "",
    value: tierValue(row.dataset.tier),
  }));

  const grid = $("[data-radar-grid]", chart);
  const wedgesLayer = $("[data-radar-wedges]", chart);
  const shape = $("[data-radar-shape]", chart);
  const dots = $("[data-radar-dots]", chart);
  const labels = $("[data-radar-labels]", chart);
  const total = skills.length;

  RINGS.forEach((ring) => {
    const points = skills.map((_, index) => pointAt(index, total, RADIUS * ring));
    grid?.appendChild(
      make("polygon", {
        class: "radar__ring",
        points: points.map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1)).join(" "),
      }),
    );
  });

  skills.forEach((skill, index) => {
    const [x, y] = pointAt(index, total, RADIUS);
    grid?.appendChild(
      make("line", { class: "radar__axis", x1: CENTER, y1: CENTER, x2: x.toFixed(1), y2: y.toFixed(1) }),
    );

    const [nx, ny] = pointAt(index + 1, total, RADIUS);
    const wedge = make("path", {
      class: "radar__wedge",
      d:
        "M" + CENTER + "," + CENTER +
        " L" + x.toFixed(1) + "," + y.toFixed(1) +
        " L" + nx.toFixed(1) + "," + ny.toFixed(1) + " Z",
    });
    skill.wedge = wedge;
    wedgesLayer?.appendChild(wedge);

    const [dx, dy] = pointAt(index, total, skill.value * RADIUS);
    dots?.appendChild(make("circle", { class: "radar__dot", cx: dx.toFixed(1), cy: dy.toFixed(1), r: "2.4" }));

    const [lx, ly] = pointAt(index, total, RADIUS + 26);
    const anchor = Math.abs(lx - CENTER) < 6 ? "middle" : lx > CENTER ? "start" : "end";
    const label = make("text", {
      class: "radar__label",
      x: lx.toFixed(1),
      y: ly.toFixed(1),
      "text-anchor": anchor,
      "dominant-baseline": "middle",
    });
    label.textContent = skill.label.split(" ")[0].toUpperCase();
    labels?.appendChild(label);
  });

  if (shape) {
    shape.setAttribute(
      "points",
      skills
        .map((skill, index) => pointAt(index, total, skill.value * RADIUS))
        .map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1))
        .join(" "),
    );
  }

  const activate = (skill) => {
    rows.forEach((row) => row.classList.toggle("is-active", row === skill.row));
    skills.forEach((entry) => entry.wedge.classList.toggle("is-active", entry === skill));
  };

  const deactivate = () => {
    rows.forEach((row) => row.classList.remove("is-active"));
    skills.forEach((entry) => entry.wedge.classList.remove("is-active"));
  };

  rows.forEach((row, index) => {
    const skill = skills[index];
    row.addEventListener("pointerenter", () => activate(skill));
    row.addEventListener("pointerleave", deactivate);
    row.addEventListener("focusin", () => activate(skill));
    row.addEventListener("focusout", (event) => {
      if (!row.contains(event.relatedTarget)) deactivate();
    });
  });

  const reveal = () => {
    rows.forEach((row, index) => {
      row.style.setProperty("--v", tierValue(row.dataset.tier).toFixed(3));
      row.style.setProperty("--delay", (index * 0.09).toFixed(2) + "s");
    });
  };

  if (!("IntersectionObserver" in window)) {
    reveal();
    chart.classList.add("is-in");
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        reveal();
        chart.classList.add("is-in");
        observer.disconnect();
      });
    },
    { threshold: 0.25 },
  );

  observer.observe(list);
}
