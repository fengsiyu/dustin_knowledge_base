import Prism from "prismjs";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "prismjs/components/prism-python";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-json";
import "prismjs/components/prism-yaml";
import "prismjs/components/prism-toml";
import "prismjs/components/prism-ini";
import "prismjs/components/prism-cmake";
import "prismjs/components/prism-markdown";
import "prismjs/components/prism-javascript";
import "prismjs/plugins/line-numbers/prism-line-numbers";

const LANGUAGE_ALIASES = {
  bash: "bash",
  c: "c",
  cpp: "cpp",
  "c++": "cpp",
  cmake: "cmake",
  ini: "ini",
  javascript: "javascript",
  js: "javascript",
  json: "json",
  markdown: "markdown",
  md: "markdown",
  plain: "plain",
  plaintext: "plain",
  py: "python",
  python: "python",
  sh: "bash",
  shell: "bash",
  terminal: "bash",
  text: "plain",
  toml: "toml",
  yaml: "yaml",
  yml: "yaml",
};

const HEADER_LANGUAGES = {
  architecture: "plain",
  aipp: "plain",
  cpp: "cpp",
  json: "json",
  output: "plain",
  pipeline: "plain",
  profile: "yaml",
  python: "python",
  shell: "bash",
  terminal: "bash",
  text: "plain",
  yaml: "yaml",
};

function normalizeLanguage(value) {
  const key = String(value || "").trim().toLowerCase();
  return LANGUAGE_ALIASES[key] || HEADER_LANGUAGES[key] || "plain";
}

function inferLanguage(block, code) {
  const languageClass = Array.from(code.classList).find((name) => name.startsWith("language-"));
  if (languageClass) return normalizeLanguage(languageClass.slice("language-".length));

  const header = block.querySelector(".code-head span");
  const label = header ? header.textContent.split("/")[0] : "";
  return normalizeLanguage(label);
}

function enhanceCodeBlock(block) {
  if (block.dataset.enhanced === "true") return;

  const pre = block.querySelector("pre");
  const code = pre ? pre.querySelector("code") : null;
  if (!pre || !code) return;

  const language = inferLanguage(block, code);
  const grammar = Prism.languages[language] || Prism.languages.plain;
  code.classList.add("language-" + (Prism.languages[language] ? language : "plain"));
  pre.classList.add("line-numbers");
  block.dataset.enhanced = "true";

  if (grammar) {
    Prism.highlightElement(code);
  }
}

function enhanceArticle() {
  document.querySelectorAll(".code-block").forEach(enhanceCodeBlock);
}

window.AerialArticle = { enhance: enhanceArticle };

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", enhanceArticle, { once: true });
} else {
  enhanceArticle();
}
