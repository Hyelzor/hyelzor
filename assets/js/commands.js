/**
 * HYELZOR command center: a keyboard-first palette for jumping between
 * sections and running system commands. Every entry performs its real
 * action -- nothing here is decorative.
 */
import { $, $$ } from "./core.js";

const THEME_KEY = "hyelzor:theme";
const EFFECTS_KEY = "hyelzor:effects";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const POINTER_QUERY = "(hover: hover) and (pointer: fine)";

const SECTIONS = [
  { id: "home", label: "home", hint: "#home", target: "#home", keywords: ["start", "top", "hero", "landing"] },
  { id: "about", label: "about", hint: "#identity", target: "#identity", keywords: ["identity", "profile", "bio", "who"] },
  { id: "skills", label: "skills", hint: "#matrix", target: "#matrix", keywords: ["matrix", "stack", "capabilities", "tools"] },
  { id: "projects", label: "projects", hint: "#work", target: "#work", keywords: ["work", "selected", "case", "portfolio"] },
  { id: "laboratory", label: "laboratory", hint: "#lab", target: "#lab", keywords: ["lab", "experiments", "artwork", "gallery"] },
  { id: "journey", label: "journey", hint: "#journey", target: "#journey", keywords: ["timeline", "path", "chapters", "history"] },
  { id: "contact", label: "contact", hint: "#contact", target: "#contact", keywords: ["email", "hire", "talk", "message", "channel"] },
];

export function initCommandCenter() {
  const root = $("[data-cmdk]");
  const panel = $("[data-cmdk-panel]", root);
  const list = $("[data-cmdk-list]", root);
  const input = $("[data-cmdk-input]", root);
  const empty = $("[data-cmdk-empty]", root);
  const output = $("[data-cmdk-output]", root);
  const stateEl = $("[data-cmdk-state]", root);
  const closeButton = $(".cmdk__close", root);

  if (!root || !panel || !list || !input) return;

  let isOpen = false;
  let activeIndex = 0;
  let results = [];
  let opener = null;
  let hideTimer = 0;

  const prefersReduced = () => window.matchMedia(REDUCED_QUERY).matches;
  const currentTheme = () => (document.documentElement.dataset.theme === "noir" ? "noir" : "night");
  const effectsOn = () => !document.documentElement.classList.contains("is-effects-off");
  const optionId = (command) => "cmdk-" + command.id.replace(/[.\s]+/g, "-");

  const persist = (key, value) => {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      // Storage can be unavailable in private or sandboxed contexts.
    }
  };

  const setState = (text) => {
    if (stateEl) stateEl.textContent = text;
  };

  const clearOutput = () => {
    if (!output) return;
    output.hidden = true;
    output.dataset.mode = "";
    output.textContent = "";
  };

  const showMessage = (text) => {
    if (!output) return;
    output.hidden = false;
    output.dataset.mode = "message";
    output.textContent = text;
  };

  /* --- system commands --------------------------------------------------- */
  const showInfo = () => {
    if (!output) return;

    const connection = navigator.connection || {};
    const navigation = performance.getEntriesByType("navigation")[0];
    const resources = performance.getEntriesByType("resource");
    const transferred = Math.round(
      resources.reduce((total, entry) => total + (entry.transferSize || 0), 0) / 1024,
    );
    const sections = document.querySelectorAll("main section").length;

    const rows = [
      ["viewport", window.innerWidth + " x " + window.innerHeight + " @ " + (window.devicePixelRatio || 1) + "x"],
      ["theme", currentTheme()],
      ["effects", effectsOn() ? "on" : "off"],
      ["motion", prefersReduced() ? "reduced" : "full"],
      ["pointer", window.matchMedia(POINTER_QUERY).matches ? "fine" : "coarse"],
      ["save-data", connection.saveData ? "on" : "off"],
      ["document", sections + " sections / " + document.documentElement.scrollHeight + "px"],
      ["load", navigation ? Math.round(navigation.duration) + " ms" : "n/a"],
      ["requests", resources.length + " / " + transferred + " KB"],
    ];

    output.hidden = false;
    output.dataset.mode = "info";
    output.textContent = "";

    const title = document.createElement("span");
    title.className = "cmdk__output-title";
    title.textContent = "session.info";

    const grid = document.createElement("dl");
    grid.className = "cmdk__info";
    rows.forEach((row) => {
      const term = document.createElement("dt");
      term.textContent = row[0];
      const value = document.createElement("dd");
      value.textContent = row[1];
      grid.append(term, value);
    });

    output.append(title, grid);
  };

  const toggleTheme = () => {
    const next = currentTheme() === "noir" ? "night" : "noir";
    if (next === "noir") document.documentElement.dataset.theme = "noir";
    else delete document.documentElement.dataset.theme;
    persist(THEME_KEY, next);
    setState("theme: " + next);
    showMessage("theme -> " + next);
  };

  const toggleEffects = () => {
    const next = !effectsOn();
    document.documentElement.classList.toggle("is-effects-off", !next);
    document.documentElement.classList.remove("has-cursor");
    document.querySelectorAll("[data-parallax]").forEach((layer) => {
      layer.style.removeProperty("--px");
      layer.style.removeProperty("--py");
    });
    persist(EFFECTS_KEY, next ? "on" : "off");
    setState("effects: " + (next ? "on" : "off"));
    showMessage(next ? "effects -> on" : "effects -> off, decorative motion paused");
  };

  /* --- navigation -------------------------------------------------------- */
  const goTo = (selector) => {
    const target = document.querySelector(selector);
    if (!target) return;

    const heading = target.querySelector("h1, h2") || target;
    const temporary = !heading.hasAttribute("tabindex");
    if (temporary) heading.setAttribute("tabindex", "-1");

    // Scroll the document directly and clear the fixed header, which would
    // otherwise cover the section heading after the jump.
    const headerHeight =
      Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 76;
    const top = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY - headerHeight - 16,
    );
    window.scrollTo({ top, behavior: prefersReduced() ? "auto" : "smooth" });

    heading.focus({ preventScroll: true });

    if (temporary) {
      heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
    }
    if (window.location.hash !== selector) {
      try {
        window.history.replaceState(null, "", selector);
      } catch (error) {
        // file:// and sandboxed frames reject history updates.
      }
    }
  };

  const commands = [
    ...SECTIONS.map((section) => ({ ...section, type: "goto", run: () => goTo(section.target) })),
    {
      id: "system.info",
      label: "system.info",
      hint: "session",
      type: "run",
      keywords: ["info", "status", "environment", "viewport", "session", "debug"],
      run: showInfo,
    },
    {
      id: "theme.toggle",
      label: "theme.toggle",
      hint: "appearance",
      type: "run",
      keywords: ["theme", "appearance", "noir", "night", "palette", "contrast"],
      run: toggleTheme,
    },
    {
      id: "effects.toggle",
      label: "effects.toggle",
      hint: "motion",
      type: "run",
      keywords: ["effects", "motion", "animation", "parallax", "calm", "reduce"],
      run: toggleEffects,
    },
  ];

  /* --- rendering --------------------------------------------------------- */
  const render = () => {
    list.textContent = "";

    results.forEach((command, index) => {
      const item = document.createElement("li");
      item.className = "cmdk__item";
      item.id = optionId(command);
      item.dataset.command = command.id;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", index === activeIndex ? "true" : "false");
      if (index === activeIndex) item.classList.add("is-active");

      const label = document.createElement("span");
      label.className = "cmdk__item-label";
      label.textContent = command.label;

      const hint = document.createElement("span");
      hint.className = "cmdk__item-hint";
      hint.textContent = command.hint;

      const kind = document.createElement("span");
      kind.className = "cmdk__item-kind";
      kind.textContent = command.type;

      item.append(label, hint, kind);
      list.append(item);
    });

    if (empty) empty.hidden = results.length > 0;

    if (results.length) {
      input.setAttribute("aria-activedescendant", optionId(results[activeIndex]));
    } else {
      input.removeAttribute("aria-activedescendant");
    }
  };

  const setActive = (index) => {
    if (!results.length) return;

    activeIndex = (index + results.length) % results.length;

    Array.from(list.children).forEach((item, position) => {
      const active = position === activeIndex;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", active ? "true" : "false");
      if (active) item.scrollIntoView({ block: "nearest" });
    });

    input.setAttribute("aria-activedescendant", optionId(results[activeIndex]));
  };

  const rank = (command, query) => {
    const label = command.label.toLowerCase();
    if (label === query) return 0;
    if (label.startsWith(query)) return 1;
    if (label.includes(query)) return 2;
    if (command.hint.toLowerCase().includes(query)) return 3;
    if (command.keywords.some((keyword) => keyword.includes(query))) return 4;
    return -1;
  };

  const filter = (query) => {
    const clean = query.trim().toLowerCase();

    if (!clean) {
      results = commands.slice();
    } else {
      results = commands
        .map((command) => ({ command, score: rank(command, clean) }))
        .filter((entry) => entry.score >= 0)
        .sort((a, b) => a.score - b.score)
        .map((entry) => entry.command);
    }

    activeIndex = 0;
    render();
  };

  /* --- open / close ------------------------------------------------------ */
  const openPalette = (trigger) => {
    if (isOpen) return;

    isOpen = true;
    opener = trigger instanceof Element ? trigger : document.activeElement;
    window.clearTimeout(hideTimer);

    input.value = "";
    setState("System ready");
    clearOutput();
    filter("");

    root.hidden = false;
    root.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    document.documentElement.classList.add("cmdk-open");

    window.requestAnimationFrame(() => root.classList.add("is-open"));
    window.setTimeout(() => input.focus({ preventScroll: true }), 40);
  };

  const closePalette = (restoreFocus = true, immediate = false) => {
    if (!isOpen) return;

    isOpen = false;
    root.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    document.documentElement.classList.remove("cmdk-open");

    if (restoreFocus && opener && typeof opener.focus === "function") {
      opener.focus({ preventScroll: true });
    }

    root.setAttribute("aria-hidden", "true");

    if (immediate) {
      window.clearTimeout(hideTimer);
      root.hidden = true;
    } else {
      hideTimer = window.setTimeout(() => {
        if (!isOpen) root.hidden = true;
      }, 200);
    }
  };

  const runCommand = (command) => {
    if (!command) return;

    if (command.type === "goto") {
      closePalette(false, true);
      goTo(command.target);
      return;
    }

    command.run();
  };

  /* --- events ------------------------------------------------------------ */
  $$("[data-cmdk-open]").forEach((trigger) => {
    trigger.addEventListener("click", () => openPalette(trigger));
  });

  $$("[data-cmdk-close]", root).forEach((control) => {
    control.addEventListener("click", () => closePalette());
  });

  root.addEventListener("click", (event) => {
    if (event.target === root) closePalette();
  });

  list.addEventListener("click", (event) => {
    const item = event.target.closest("[data-command]");
    if (!item) return;
    runCommand(commands.find((command) => command.id === item.dataset.command));
  });

  list.addEventListener("pointerover", (event) => {
    const item = event.target.closest("[data-command]");
    if (!item) return;
    const index = results.findIndex((command) => command.id === item.dataset.command);
    if (index !== -1 && index !== activeIndex) setActive(index);
  });

  input.addEventListener("input", () => {
    setState("System ready");
    clearOutput();
    filter(input.value);
  });

  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();

    if ((event.metaKey || event.ctrlKey) && !event.altKey && key === "k") {
      event.preventDefault();
      if (isOpen) closePalette();
      else openPalette(document.activeElement);
      return;
    }

    if (!isOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closePalette();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive(activeIndex + 1);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(activeIndex - 1);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      setActive(results.length - 1);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      runCommand(results[activeIndex]);
      return;
    }

    if (event.key === "Tab") {
      const focusables = [input, closeButton].filter(Boolean);
      const current = focusables.indexOf(document.activeElement);
      if (current === -1) return;
      event.preventDefault();
      const step = event.shiftKey ? focusables.length - 1 : 1;
      focusables[(current + step) % focusables.length].focus();
    }
  });

  const platform =
    (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  const modifier = /mac|iphone|ipad|ipod/i.test(platform) ? "\u2318K" : "Ctrl K";
  $$("[data-cmdk-key]").forEach((element) => {
    element.textContent = modifier;
  });

  filter("");
}
