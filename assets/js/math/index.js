import renderMathInElement from "katex/contrib/auto-render";

function renderMath(root) {
  if (!root) return;
  renderMathInElement(root, {
    delimiters: [
      { left: "$$", right: "$$", display: true },
      { left: "\\[", right: "\\]", display: true },
      { left: "$", right: "$", display: false },
      { left: "\\(", right: "\\)", display: false },
    ],
    throwOnError: false,
    strict: "ignore",
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
  });
}

function renderArticleMath() {
  document.querySelectorAll("[data-math]").forEach(renderMath);
}

window.AerialMath = { render: renderArticleMath };

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderArticleMath, { once: true });
} else {
  renderArticleMath();
}
