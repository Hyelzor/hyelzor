/**
 * Contact terminal: typed log, real validation and an honest submission path.
 * With data-endpoint set the form posts to that service; without it the form
 * opens a pre-filled email. Nothing ever reports a success that did not happen.
 */
import { $, prefersReducedMotion } from "./core.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

async function typeLog(log) {
  if (!log) return;

  const lines = ["establishing secure channel", "channel open — say something"];
  const caret = document.createElement("span");
  caret.className = "terminal__caret";
  caret.setAttribute("aria-hidden", "true");

  log.textContent = "";

  if (prefersReducedMotion()) {
    lines.forEach((line) => {
      const row = document.createElement("span");
      row.className = "terminal__line";
      row.textContent = "> " + line;
      log.append(row);
    });
    log.append(caret);
    return;
  }

  for (const line of lines) {
    const row = document.createElement("span");
    row.className = "terminal__line";
    row.style.display = "block";

    const prompt = document.createElement("b");
    prompt.textContent = "> ";
    const text = document.createTextNode("");

    row.append(prompt, text, caret);
    log.append(row);

    for (const character of line) {
      text.textContent += character;
      await wait(12);
    }

    await wait(340);
  }
}

export function initTerminal() {
  const form = $("[data-contact-form]");
  if (!form) return;

  const log = $("[data-terminal-log]");
  const status = $("[data-form-status]");
  const submit = $("[data-submit]", form);
  const emailLink = $("[data-email]");
  const address = (emailLink?.textContent || "").trim();

  const fields = {
    name: {
      input: $("#contact-name"),
      validate: (value) => (value.trim().length >= 2 ? "" : "Enter at least two characters."),
    },
    email: {
      input: $("#contact-email"),
      validate: (value) => (EMAIL_PATTERN.test(value.trim()) ? "" : "Enter a valid email address."),
    },
    message: {
      input: $("#contact-message"),
      validate: (value) => (value.trim().length >= 10 ? "" : "Tell me a little more — ten characters or more."),
    },
  };

  const setStatus = (message, state) => {
    if (!status) return;
    status.textContent = message;
    if (state) status.dataset.state = state;
    else delete status.dataset.state;
  };

  const setError = (key, message) => {
    const { input } = fields[key];
    if (!input) return;
    const field = input.closest(".field");
    const error = field?.querySelector('[data-error-for="' + key + '"]');
    if (error) error.textContent = message;
    field?.classList.toggle("is-invalid", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
  };

  Object.entries(fields).forEach(([key, field]) => {
    field.input?.addEventListener("input", () => {
      if (field.input.getAttribute("aria-invalid") === "true") setError(key, "");
    });
  });

  /* Typed intro, once the terminal is on screen --------------------------- */
  if (log && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          typeLog(log);
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(form);
  }

  /* Submission ------------------------------------------------------------ */
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("");

    const values = {
      name: fields.name.input?.value || "",
      email: fields.email.input?.value || "",
      message: fields.message.input?.value || "",
    };

    const errors = Object.fromEntries(
      Object.entries(fields).map(([key, field]) => [key, field.validate(values[key])]),
    );

    Object.entries(errors).forEach(([key, message]) => setError(key, message));

    const firstInvalid = Object.keys(errors).find((key) => errors[key]);
    if (firstInvalid) {
      setStatus("Check the highlighted fields.", "error");
      fields[firstInvalid].input?.focus();
      return;
    }

    // Honeypot: real people never fill this in.
    const trap = form.querySelector('input[name="company"]');
    if (trap && trap.value.trim()) return;

    const endpoint = (form.dataset.endpoint || "").trim();

    if (submit) submit.disabled = true;

    try {
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });

        if (!response.ok) throw new Error("Request failed with status " + response.status);

        form.reset();
        setStatus("Transmission received — I will reply within two working days.", "ok");
        return;
      }

      if (!address) {
        setStatus("No delivery channel configured. Add data-endpoint to the form.", "error");
        return;
      }

      const subject = "Transmission from " + values.name.trim();
      const body = values.message.trim() + "\n\n— " + values.name.trim() + " <" + values.email.trim() + ">";
      const link =
        "mailto:" + address + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);

      window.location.href = link;
      setStatus("Opening your mail client — send the draft to complete the transmission.");
    } catch (error) {
      console.error("[hyelzor] contact form", error);
      setStatus(
        "Transmission failed. Try again" + (address ? " or write to " + address : "") + ".",
        "error",
      );
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}
