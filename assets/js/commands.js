/**
 * HYELZOR command center: a keyboard-first palette where every command does
 * something real. Ctrl/Cmd+K opens it from anywhere.
 */
import { $, effectsEnabled, setEffectsEnabled } from "./core.js";
import { navigateTo } from "./transitions.js";
import { toast } from "./toast.js";
import { triggerSecret } from "./secrets.js";

const THEME_KEY = "hyelzor:theme";

const NAV = [
  { id: "home", hint: "Hero", glyph: "⌂", target: "#home" },
  { id: "about", hint: "Digital identity", glyph: "◉", target: "#identity" },
  { id: "skills", hint: "Skills matrix", glyph: "▤", target: "#matrix" },
  { id: "projects", hint: "Project universe", glyph: "▣", target: "#work" },
  { id: "laboratory", hint: "Creative laboratory", glyph: "✦", target: "#lab" },
  { id: "journey", hint: "Digital journey", glyph: "⌁", target: "#journey" },
  { id: "contact", hint: "Contact terminal", glyph: "◈", target: "#contact" },
];

function currentTheme() {
  return document.documentElement.dataset.theme === "ember" ? "ember" : "night";
}

function toggleTheme() {
  const next = currentTheme() === "ember" ? "night" : "ember";
  if (next === "ember") document.documentElement.dataset.theme = "ember";
  else delete document.documentElement.dataset.theme;

  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch (error) {
    /* storage may be unavailable */
  }

  toast(next === "ember" ? "Palette: ember signal." : "Palette: night signal.");
}

function toggleEffects() {
  setEffectsEnabled(!effectsEnabled());
  toast(effectsEnabled() ? "Effects online." : "Effects reduced — motion and cursor parked.");
}

function showInfo() {
  const viewport = window.innerWidth + "×" + window.innerHeight;
  const effects = effectsEnabled() ? "on" : "reduced";
  toast("HYELZOR 3.0 · viewport " + viewport + " · effects " + effects + " · theme " + currentTheme(), 4200);
}

const COMMANDS = [
  ...NAV.map((item) => ({
    id: item.id,
    label: item.id,
    hint: item.hint,
    glyph: item.glyph,
    group: "Navigate",
    run: () => navigateTo(item.target),
  })),
  { id: "system.info", label: "system.info", hint: "Runtime details", glyph: "⚙", group: "System", run: showInfo },
  { id: "theme.toggle", label: "theme.toggle", hint: "Switch accent palette", glyph: "◐", group: "System", run: toggleTheme },
  {
    id: "effects.toggle",
    label: "effects.toggle",
    hint: "Reduce motion and effects",
    glyph: "◒",
    group: "System",
    run: toggleEffects,
  },
  { id: "wake", label: "wake", hint: "???", glyph: "☰", group: "System", hidden: true, run: triggerSecret },
];

export function initCommands() {
  const dialog = $("[data-palette]");
  const input = $("[data-palette-input]");
  const list = $("[data-palette-list]");
  const empty = $("[data-palette-empty]");
  if (!dialog || !input || !list) return;

  let visible = [];
  let active = 0;

  const setActive = (next) => {
    if (!visible.length) return;
    active = (next + visible.length) % visible.length;
    const items = Array.from(list.querySelectorAll(".palette__item"));
    items.forEach((item, index) => item.setAttribute("aria-selected", String(index === active)));
    const current = items[active];
    if (current) current.scrollIntoView({ block: "nearest" });
  };

  const render = () => {
    const query = input.value.trim().toLowerCase();
    visible = COMMANDS.filter((command) => {
      if (command.hidden && query !== command.id) return false;
      return command.label.includes(query) || command.hint.toLowerCase().includes(query);
    });

    list.textContent = "";
    let lastGroup = "";

    visible.forEach((command, index) => {
      if (command.group !== lastGroup) {
        lastGroup = command.group;
        const heading = document.createElement("li");
        heading.className = "palette__group";
        heading.textContent = command.group;
        heading.setAttribute("role", "presentation");
        list.append(heading);
      }

      const item = document.createElement("button");
      item.type = "button";
      item.className = "palette__item";
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(index === active));
      item.dataset.command = command.id;

      const glyph = document.createElement("span");
      glyph.className = "palette__glyph";
      glyph.setAttribute("aria-hidden", "true");
      glyph.textContent = command.glyph;

      const label = document.createElement("span");
      label.textContent = command.label;

      const hint = document.createElement("span");
      hint.className = "palette__hint";
      hint.textContent = command.hint;

      item.append(glyph, label, hint);
      item.addEventListener("click", () => execute(command));
      list.append(item);
    });

    empty.hidden = visible.length > 0;
    if (active >= visible.length) active = Math.max(0, visible.length - 1);
    setActive(active);
  };

  const execute = (command) => {
    dialog.close();
    window.setTimeout(() => command.run(), 120);
  };

  const open = () => {
    input.value = "";
    active = 0;
    render();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    input.focus();
  };

  input.addEventListener("input", () => {
    active = 0;
    render();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive(active + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(active - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const command = visible[active];
      if (command) execute(command);
    }
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  document.querySelectorAll("[data-palette-open]").forEach((button) => {
    button.addEventListener("click", open);
  });

  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else open();
    }
  });
}
