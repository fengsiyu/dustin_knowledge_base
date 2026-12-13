import mermaid from "mermaid";

const root = document.documentElement;
let renderSequence = 0;
let renderChain = Promise.resolve();
let dialog = null;
let expandersMounted = false;

const PALETTES = {
  dark: {
    background: "transparent",
    primaryColor: "#151a17",
    primaryTextColor: "#f1eee5",
    primaryBorderColor: "#e8b35e",
    secondaryColor: "#1d2420",
    secondaryTextColor: "#f1eee5",
    secondaryBorderColor: "#77ccd7",
    tertiaryColor: "#101512",
    tertiaryTextColor: "#d8d5cc",
    tertiaryBorderColor: "#465249",
    lineColor: "#9aa39b",
    textColor: "#d8d5cc",
    edgeLabelBackground: "#0d100f",
    clusterBkg: "#101512",
    clusterBorder: "#465249",
    noteBkgColor: "#1d2420",
    noteTextColor: "#f1eee5",
    noteBorderColor: "#e8b35e",
  },
  light: {
    background: "transparent",
    primaryColor: "#fbf8f1",
    primaryTextColor: "#161a17",
    primaryBorderColor: "#986414",
    secondaryColor: "#eee8dc",
    secondaryTextColor: "#161a17",
    secondaryBorderColor: "#1d7180",
    tertiaryColor: "#e2dacb",
    tertiaryTextColor: "#343b35",
    tertiaryBorderColor: "#b8ad9b",
    lineColor: "#606861",
    textColor: "#343b35",
    edgeLabelBackground: "#f3efe6",
    clusterBkg: "#ebe5d9",
    clusterBorder: "#b8ad9b",
    noteBkgColor: "#eee8dc",
    noteTextColor: "#161a17",
    noteBorderColor: "#986414",
  },
};

function currentTheme() {
  return root.dataset.theme === "light" ? "light" : "dark";
}

function configureMermaid(theme) {
  const palette = PALETTES[theme] || PALETTES.dark;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: "base",
    htmlLabels: false,
    fontFamily: 'Manrope, "PingFang SC", "Noto Sans SC", sans-serif',
    themeVariables: {
      ...palette,
      darkMode: theme === "dark",
      fontFamily: 'Manrope, "PingFang SC", "Noto Sans SC", sans-serif',
      fontSize: "14px",
    },
    flowchart: {
      curve: "basis",
      htmlLabels: false,
      nodeSpacing: 32,
      rankSpacing: 46,
      padding: 14,
      useMaxWidth: true,
    },
    sequence: {
      actorMargin: 44,
      messageMargin: 34,
      mirrorActors: false,
      useMaxWidth: true,
    },
  });
}

function sourceFor(node) {
  if (!node.dataset.mermaidSource) {
    node.dataset.mermaidSource = node.textContent.trim();
  }
  return node.dataset.mermaidSource;
}

function showRenderError(node, source) {
  node.textContent = source;
  node.classList.add("is-error");
  delete node.dataset.processed;
}

async function renderNode(node) {
  const source = sourceFor(node);
  const id = "aerial-mermaid-" + (++renderSequence);
  node.classList.remove("is-error");
  delete node.dataset.processed;
  node.closest(".mermaid-block")?.classList.remove("is-ready");

  try {
    const result = await mermaid.render(id, source);
    node.innerHTML = result.svg;
    if (typeof result.bindFunctions === "function") result.bindFunctions(node);
    node.dataset.processed = "true";
    node.closest(".mermaid-block")?.classList.add("is-ready");
  } catch (error) {
    showRenderError(node, source);
    console.error("[mermaid] render failed", error);
  }
}

function mountExpanders() {
  if (expandersMounted) return;
  expandersMounted = true;
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".expand-mermaid");
    if (!button) return;
    const block = button.closest(".mermaid-block");
    const diagram = block ? block.querySelector(".mermaid svg") : null;
    if (diagram) openZoom(diagram);
  });
}

function ensureDialog() {
  if (dialog) return dialog;

  dialog = document.createElement("dialog");
  dialog.className = "mermaid-dialog";
  dialog.setAttribute("aria-label", "Mermaid 图表放大预览");

  const shell = document.createElement("div");
  shell.className = "mermaid-dialog-shell";

  const head = document.createElement("div");
  head.className = "mermaid-dialog-head";
  head.innerHTML = "<span>DIAGRAM · MERMAID</span><button type=\"button\" class=\"mermaid-dialog-close\">关闭</button>";
  head.querySelector("button").addEventListener("click", () => closeDialog());

  const zoom = document.createElement("div");
  zoom.className = "mermaid-zoom";

  shell.append(head, zoom);
  dialog.appendChild(shell);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });
  document.body.appendChild(dialog);
  return dialog;
}

function openZoom(diagram) {
  const preview = ensureDialog().querySelector(".mermaid-zoom");
  preview.replaceChildren(diagram.cloneNode(true));
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function closeDialog() {
  if (!dialog) return;
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

function renderAll() {
  const nodes = Array.from(document.querySelectorAll(".mermaid"));
  if (!nodes.length) return renderChain;

  configureMermaid(currentTheme());
  nodes.forEach((node) => {
    renderChain = renderChain.then(() => renderNode(node));
  });
  return renderChain;
}

let lastTheme = currentTheme();
const themeObserver = new MutationObserver(() => {
  const nextTheme = currentTheme();
  if (nextTheme === lastTheme) return;
  lastTheme = nextTheme;
  renderAll();
});
themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

window.AerialMermaid = {
  mountAll: () => {
    mountExpanders();
    return renderAll();
  },
  refresh: renderAll,
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => window.AerialMermaid.mountAll(), { once: true });
} else {
  window.AerialMermaid.mountAll();
}
