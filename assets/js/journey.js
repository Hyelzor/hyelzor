/**
 * Timeline progress: the neon rail fills as the track travels up the viewport
 * and nodes light up as their point is passed.
 */
import { $, $$, clamp, onScroll } from "./core.js";

export function initJourney() {
  const track = $("[data-journey]");
  if (!track) return;

  const nodes = $$(".journey__node", track);
  if (!nodes.length) return;

  const update = () => {
    const rect = track.getBoundingClientRect();
    const viewport = window.innerHeight;
    const start = viewport * 0.84;
    const end = viewport * 0.36;
    const span = Math.max(1, start - end);
    const progress = clamp((start - rect.top) / span, 0, 1);

    track.style.setProperty("--p", progress.toFixed(4));

    const last = nodes.length - 1;
    nodes.forEach((node, index) => {
      const threshold = last === 0 ? 0 : (index / last) * 0.92;
      node.classList.toggle("is-active", progress >= threshold);
    });
  };

  onScroll(update);
}
