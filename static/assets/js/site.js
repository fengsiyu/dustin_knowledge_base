(function () {
  "use strict";

  var body = document.body;
  var root = body.dataset.root || ".";
  var themeKey = "aerial-notes-theme";
  var rootElement = document.documentElement;
  var siteScriptUrl = document.currentScript && document.currentScript.src ? document.currentScript.src : "";

  function assetUrl(filename) {
    if (!siteScriptUrl) return filename;
    var base = new URL(siteScriptUrl);
    var target = new URL(filename, base);
    var version = base.searchParams.get("v");
    if (version) target.searchParams.set("v", version);
    return target.href;
  }

  function loadScriptOnce(filename, globalName) {
    if (window[globalName]) return Promise.resolve(window[globalName]);

    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[data-aerial-asset="' + filename + '"]');
      if (existing) {
        existing.addEventListener("load", function () { resolve(window[globalName]); }, { once: true });
        existing.addEventListener("error", reject, { once: true });
        return;
      }

      var script = document.createElement("script");
      script.src = assetUrl(filename);
      script.defer = true;
      script.dataset.aerialAsset = filename;
      script.addEventListener("load", function () { resolve(window[globalName]); }, { once: true });
      script.addEventListener("error", reject, { once: true });
      document.head.appendChild(script);
    });
  }

  if (siteScriptUrl) {
    var inkScript = document.createElement("script");
    inkScript.src = assetUrl("ink.bundle.js");
    inkScript.defer = true;
    document.head.appendChild(inkScript);
  }

  function loadArticleEnhancements() {
    if (document.querySelector(".code-block")) {
      loadScriptOnce("article.bundle.js", "AerialArticle").then(function (article) {
        if (article && typeof article.enhance === "function") article.enhance();
      }).catch(function (error) {
        console.warn("[article] syntax highlighting unavailable", error);
      });
    }

    if (document.querySelector(".mermaid")) {
      loadScriptOnce("mermaid.bundle.js", "AerialMermaid").then(function (diagrams) {
        if (diagrams && typeof diagrams.mountAll === "function") diagrams.mountAll();
      }).catch(function (error) {
        console.warn("[mermaid] diagram renderer unavailable", error);
      });
    }

    if (document.querySelector("[data-math]")) {
      loadScriptOnce("math.bundle.js", "AerialMath").then(function (math) {
        if (math && typeof math.render === "function") math.render();
      }).catch(function (error) {
        console.warn("[math] KaTeX renderer unavailable", error);
      });
    }
  }

  function setTheme(theme, persist) {
    rootElement.dataset.theme = theme;
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#0d100f" : "#f3efe6");
    if (persist) {
      try {
        localStorage.setItem(themeKey, theme);
      } catch (error) {
        // Storage can be unavailable in private browsing contexts.
      }
    }
    document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
      button.setAttribute("aria-label", theme === "dark" ? "切换到亮色主题" : "切换到暗色主题");
      button.setAttribute("aria-pressed", String(theme === "dark"));
    });
  }

  var initialTheme = rootElement.dataset.theme || "dark";
  try {
    var storedTheme = localStorage.getItem(themeKey);
    if (storedTheme === "light" || storedTheme === "dark") initialTheme = storedTheme;
  } catch (error) {
    // Storage can be unavailable in private browsing contexts.
  }
  setTheme(initialTheme, false);

  function resolveUrl(path) {
    if (/^(?:[a-z]+:)?\/\//i.test(path) || path.charAt(0) === "/") return path;
    return root === "." ? "./" + path : root + "/" + path;
  }

  function installContentNavigation() {
    var nav = document.querySelector(".primary-nav");
    if (!nav) return;

    var archiveLink = nav.querySelector("[data-site-archive]");
    var aboutLink = nav.querySelector("[data-site-about]");
    var lastLink = nav.querySelector("a:last-of-type");

    if (!archiveLink && lastLink) {
      archiveLink = document.createElement("a");
      archiveLink.href = resolveUrl("archive/index.html");
      archiveLink.textContent = "时间轴";
      archiveLink.setAttribute("data-site-archive", "");
      lastLink.insertAdjacentElement("afterend", archiveLink);
    }

    if (!aboutLink && archiveLink) {
      aboutLink = document.createElement("a");
      aboutLink.href = resolveUrl("about/index.html");
      aboutLink.textContent = "关于";
      aboutLink.setAttribute("data-site-about", "");
      archiveLink.insertAdjacentElement("afterend", aboutLink);
    }

    if (archiveLink && /\/archive(?:\/|$)/.test(window.location.pathname)) {
      archiveLink.setAttribute("aria-current", "page");
    }
    if (aboutLink && /\/about(?:\/|$)/.test(window.location.pathname)) {
      aboutLink.setAttribute("aria-current", "page");
    }
  }

  installContentNavigation();
  loadArticleEnhancements();

  document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
    button.setAttribute("data-ink-live", "");
    button.addEventListener("click", function (event) {
      if (window.AerialInkTransition) {
        window.AerialInkTransition.toggle(
          event.detail === 0 ? undefined : { x: event.clientX, y: event.clientY }
        );
        return;
      }
      setTheme(rootElement.dataset.theme === "dark" ? "light" : "dark", true);
    });
  });

  var navToggle = document.querySelector("[data-nav-toggle]");
  var primaryNav = document.querySelector("[data-nav]");
  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    primaryNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  var searchDialog = document.getElementById("siteSearch");
  var searchInput = document.getElementById("siteSearchInput");
  var searchResults = document.getElementById("siteSearchResults");
  var searchHint = document.getElementById("siteSearchHint");
  var index = Array.isArray(window.KB_INDEX) ? window.KB_INDEX : [];

  function renderSearch(query) {
    if (!searchResults) return;
    var normalized = query.trim().toLowerCase();
    var matches = index.filter(function (item) {
      var haystack = [item.title, item.category, item.description, item.tags].join(" ").toLowerCase();
      return !normalized || haystack.indexOf(normalized) !== -1;
    }).slice(0, 9);

    searchResults.innerHTML = "";
    if (!matches.length) {
      searchResults.innerHTML = '<div class="search-hint" style="margin:18px 6px">没有匹配条目，试试“YOLO”“ROS2”或“点云”。</div>';
      if (searchHint) searchHint.textContent = "没有找到结果";
      return;
    }

    matches.forEach(function (item) {
      var link = document.createElement("a");
      link.className = "search-result";
      link.href = resolveUrl(item.url);
      link.innerHTML =
        "<small>" + item.category + " · " + item.read + "</small>" +
        "<strong></strong>" +
        "<span></span>";
      link.querySelector("strong").textContent = item.title;
      link.querySelector("span").textContent = item.description;
      searchResults.appendChild(link);
    });
    if (searchHint) searchHint.textContent = "找到 " + matches.length + " 条内容";
  }

  function openSearch() {
    if (!searchDialog) return;
    if (typeof searchDialog.showModal === "function") {
      searchDialog.showModal();
    } else {
      searchDialog.setAttribute("open", "");
    }
    renderSearch("");
    window.setTimeout(function () {
      if (searchInput) searchInput.focus();
    }, 30);
  }

  function closeSearch() {
    if (!searchDialog) return;
    if (typeof searchDialog.close === "function") {
      searchDialog.close();
    } else {
      searchDialog.removeAttribute("open");
    }
  }

  document.querySelectorAll("[data-search-open]").forEach(function (button) {
    button.addEventListener("click", openSearch);
  });

  document.querySelectorAll("[data-search-close]").forEach(function (button) {
    button.addEventListener("click", closeSearch);
  });

  if (searchDialog) {
    searchDialog.addEventListener("click", function (event) {
      if (event.target === searchDialog) closeSearch();
    });
    searchDialog.addEventListener("close", function () {
      if (searchInput) searchInput.value = "";
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      renderSearch(searchInput.value);
    });
  }

  document.addEventListener("keydown", function (event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openSearch();
    }
    if (event.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
      event.preventDefault();
      openSearch();
    }
  });

  var filterButtons = document.querySelectorAll("[data-filter]");
  var noteCards = Array.prototype.slice.call(document.querySelectorAll("[data-note-card]"));
  var inlineSearch = document.getElementById("noteSearch");
  var emptyState = document.getElementById("notesEmpty");
  var activeFilter = "all";

  function filterNotes() {
    if (!noteCards.length) return;
    var query = inlineSearch ? inlineSearch.value.trim().toLowerCase() : "";
    var visible = 0;
    noteCards.forEach(function (card) {
      var categories = (card.dataset.categories || card.dataset.category || "").split(/\s+/);
      var categoryMatch = activeFilter === "all" || categories.indexOf(activeFilter) !== -1;
      var searchMatch = !query || card.textContent.toLowerCase().indexOf(query) !== -1;
      var show = categoryMatch && searchMatch;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (emptyState) emptyState.classList.toggle("is-visible", visible === 0);
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeFilter = button.dataset.filter;
      filterButtons.forEach(function (item) {
        var selected = item === button;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      filterNotes();
    });
  });

  if (inlineSearch) inlineSearch.addEventListener("input", filterNotes);

  var revealTargets = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealTargets.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealTargets.forEach(function (target) {
      revealObserver.observe(target);
    });
  } else {
    revealTargets.forEach(function (target) {
      target.classList.add("is-visible");
    });
  }

  document.querySelectorAll(".copy-code").forEach(function (button) {
    button.addEventListener("click", function () {
      var block = button.closest(".code-block");
      var code = block ? block.querySelector("pre code") : null;
      if (!code) return;
      var original = button.textContent;
      navigator.clipboard.writeText(code.textContent).then(function () {
        button.textContent = "已复制";
        window.setTimeout(function () {
          button.textContent = original;
        }, 1400);
      }).catch(function () {
        button.textContent = "复制失败";
      });
    });
  });

  var backTop = document.getElementById("backTop");
  if (backTop) {
    window.addEventListener("scroll", function () {
      backTop.classList.toggle("is-visible", window.scrollY > 520);
    }, { passive: true });
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  var headings = tocLinks.map(function (link) {
    return document.getElementById(link.getAttribute("href").slice(1));
  }).filter(Boolean);
  if ("IntersectionObserver" in window && headings.length) {
    var headingObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        tocLinks.forEach(function (link) {
          var active = link.getAttribute("href") === "#" + entry.target.id;
          link.classList.toggle("is-active", active);
        });
      });
    }, { rootMargin: "-18% 0px -68% 0px", threshold: 0 });
    headings.forEach(function (heading) {
      headingObserver.observe(heading);
    });
  }

  document.querySelectorAll("[data-current-year]").forEach(function (element) {
    element.textContent = String(new Date().getFullYear());
  });
})();
