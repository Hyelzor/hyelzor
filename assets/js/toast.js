/**
 * One shared toast for system feedback. Message-only, announced politely.
 */
import { $ } from "./core.js";

let element = null;
let timer = 0;

export function initToast() {
  element = $("[data-toast]");
}

export function toast(message, duration = 3200) {
  if (!element) element = $("[data-toast]");
  if (!element) return;

  element.textContent = message;
  element.classList.add("is-on");

  window.clearTimeout(timer);
  timer = window.setTimeout(() => element.classList.remove("is-on"), duration);
}
