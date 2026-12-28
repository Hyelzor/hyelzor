/**
 * Builds the skill radar from the list markup and keeps it in sync with the
 * rows, so editing the HTML is enough to change the chart.
 */
import { $, $$ } from "./core.js";

const SIZE = 400;
const CENTER = SIZE / 2;
const RADIUS = 148;
const RINGS = [0.25, 0.5, 0.75, 1];
const SVG_NS = "http://www.w3.org/2000/svg";

const pointAt = (index, total, radius) => {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  return [CENTER + Math.cos(angle) * radius, CENTER + Math.sin(angle) * radius];
};

const polygonPoints = (values, radius = RADIUS) =>
  values
    .map((value, index) => pointAt(index, values.length, (value / 100) * radius))
    .map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1))
    .join(" ");

const make = (tag, attributes) => {
  const element = document.createElementNS(SVG_NS, tag);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
};

export function initRadar() {
  const chart = $("[data-radar]");
  const list = $("[data-skills]");
  if (!chart || !list) return;

  const rows = $$("[data-skill]", list);
  if (!rows.length) return;

  const skills = rows.map((row) => ({
    row,
    label: row.querySelector(".skill__name")?.textContent?.trim() || "",
    level: Number.parseFloat(row.dataset.level || "0"),
  }));

  const grid = $("[data-radar-grid]", chart);
  const wedgesLayer = $("[data-radar-wedges]", chart);
  const shape = $("[data-radar-shape]", chart);
  const dots = $("[data-radar-dots]", chart);
  const labels = $("[data-radar-labels]", chart);

  const total = skills.length;

  /* Rings ---------------------------------------------------------------- */
  RINGS.forEach((ring) => {
    const points = skills.map((_, index) => pointAt(index, total, RADIUS * ring));
    grid?.appendChild(
      make("polygon", {
        class: "radar__ring",
        points: points.map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1)).join(" "),
      }),
    );
  });

  /* Axes + wedges -------------------------------------------------------- */
  skills.forEach((skill, index) => {
    const [x, y] = pointAt(index, total, RADIUS);
    grid?.appendChild(make("line", { class: "radar__axis", x1: CENTER, y1: CENTER, x2: x.toFixed(1), y2: y.toFixed(1) }));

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

    const [dx, dy] = pointAt(index, total, (skill.level / 100) * RADIUS);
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
    shape.setAttribute("points", polygonPoints(skills.map((skill) => skill.level)));
  }

  /* Interaction ---------------------------------------------------------- */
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
    row.addEventListener("focus", () => activate(skill));
    row.addEventListener("blur", deactivate);
  });

  /* Bars animate in once the list is visible ----------------------------- */
  const reveal = () => {
    rows.forEach((row, index) => {
      const level = Number.parseFloat(row.dataset.level || "0");
      row.style.setProperty("--v", (level / 100).toFixed(3));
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
