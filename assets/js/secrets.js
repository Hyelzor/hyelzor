/**
 * Optional discoveries. Nothing essential depends on them.
 */
import { $, $$ } from "./core.js";
import { toast } from "./toast.js";

let signalTimer = 0;

export function triggerSecret() {
  const signal = $("[data-signal]");
  if (signal) {
    signal.classList.add("is-on");
    window.clearTimeout(signalTimer);
    signalTimer = window.setTimeout(() => signal.classList.remove("is-on"), 2800);
  }
  toast("Signal 2077 // frequency found", 3400);
}

export function initSecrets() {
  let buffer = "";

  document.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const target = event.target;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
      return;
    }

    if (event.key.length !== 1) return;
    buffer = (buffer + event.key.toLowerCase()).slice(-6);

    if (buffer.endsWith("2077")) {
      buffer = "";
      triggerSecret();
    }
  });

  let clicks = 0;
  let resetTimer = 0;

  $$(".brand").forEach((brand) => {
    brand.addEventListener("click", () => {
      clicks += 1;
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        clicks = 0;
      }, 1500);

      if (clicks >= 5) {
        clicks = 0;
        triggerSecret();
      }
    });
  });
}
