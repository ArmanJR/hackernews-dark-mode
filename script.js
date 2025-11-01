// ==UserScript==
// @name         Hacker News — Dark Mode
// @namespace    https://news.ycombinator.com/
// @version      1.5.1
// @author       https://github.com/armanjr
// @description  Dark theme with black navbar, gray subtext links, dynamic comment highlighting, and subtle extra spacing between stories
// @match        https://news.ycombinator.com/*
// @icon         https://news.ycombinator.com/y18.svg
// @grant        GM_addStyle
// ==/UserScript==

(function () {
  const STORAGE_KEY = "hn-dark-mode-enabled";
  const isEnabled = () => localStorage.getItem(STORAGE_KEY) !== "false";
  const setEnabled = (on) => {
    localStorage.setItem(STORAGE_KEY, on ? "true" : "false");
    document.documentElement.classList.toggle("hn-dark", on);
    toggleBtn.textContent = on ? "🌙" : "☀️";
    updateCommentColors();
  };

  GM_addStyle(`
    :root.hn-dark {
      --hn-bg:        #0f1115;
      --hn-elev:      #151923;
      --hn-header:    #000;
      --hn-text:      #e6e6e6;
      --hn-muted:     #999;
      --hn-link:      #ff914d;
      --hn-visited:   #b48ead;
      --hn-border:    #242a35;
      --hn-comment:   #c0c0c0;
      --hn-hot:       #ff6600;
    }

    .hn-dark body, .hn-dark html {
      background: var(--hn-bg) !important;
      color: var(--hn-text) !important;
    }

    .hn-dark table#hnmain {
      background: var(--hn-bg) !important;
      color: var(--hn-text) !important;
    }

    /* Navbar */
    .hn-dark td[bgcolor="#ff6600"] { background: var(--hn-header) !important; }
    .hn-dark .pagetop, .hn-dark .pagetop a,
    .hn-dark .hnname a { color: #fff !important; }

    /* Titles */
    .hn-dark .title .titleline > a { color: var(--hn-link) !important; }
    .hn-dark .title .sitebit .sitestr { color: var(--hn-muted) !important; }

    /* Subtext */
    .hn-dark .subtext, .hn-dark .subline, .hn-dark .age,
    .hn-dark .score, .hn-dark .rank, .hn-dark .hnuser {
      color: var(--hn-muted) !important;
    }
    .hn-dark td.subtext a,
    .hn-dark .subtext a {
      color: var(--hn-muted) !important;
      font-weight: normal !important;
    }

    /* Gentle spacing between stories */
    .hn-dark tr.athing {
      display: table-row;
    }
    .hn-dark tr.athing + tr {
      padding-bottom: 4px !important;
    }
    .hn-dark td.title {
      padding-top: 3px !important;
      padding-bottom: 4px !important;
    }
    .hn-dark td.subtext {
      padding-bottom: 6px !important;
    }

    /* Comments */
    .hn-dark .comment, .hn-dark .commtext, .hn-dark .default {
      color: var(--hn-comment) !important;
    }

    .hn-dark pre, .hn-dark code, .hn-dark tt {
      background: var(--hn-elev) !important;
      color: var(--hn-comment) !important;
      border: 1px solid var(--hn-border) !important;
      border-radius: 6px !important;
      padding: 2px 4px;
    }

    /* Links */
    .hn-dark a:link { color: var(--hn-link) !important; }
    .hn-dark a:visited { color: var(--hn-visited) !important; }

    .hn-dark a.morelink {
      background: var(--hn-elev) !important;
      color: var(--hn-link) !important;
      border: 1px solid var(--hn-border) !important;
      padding: 3px 8px !important;
      border-radius: 6px !important;
    }

    .hn-dark .yclinks, .hn-dark .yclinks a {
      color: var(--hn-muted) !important;
    }

    .hn-dark input[type="text"], .hn-dark input[type="search"] {
      background: var(--hn-elev) !important;
      color: var(--hn-text) !important;
      border: 1px solid var(--hn-border) !important;
      border-radius: 6px !important;
      padding: 4px 8px !important;
    }

    /* Toggle button */
    #hn-dark-toggle {
      position: fixed;
      right: 14px;
      bottom: 14px;
      width: 36px;
      height: 36px;
      display: grid;
      place-items: center;
      font-size: 16px;
      color: var(--hn-text);
      background: var(--hn-elev);
      border: 1px solid var(--hn-border);
      border-radius: 10px;
      cursor: pointer;
      z-index: 9999;
      box-shadow: 0 2px 10px rgba(0,0,0,.35);
      transition: transform .1s ease;
    }
    #hn-dark-toggle:hover { transform: translateY(-1px); }
  `);

  if (isEnabled()) document.documentElement.classList.add("hn-dark");

  const toggleBtn = document.createElement("button");
  toggleBtn.id = "hn-dark-toggle";
  toggleBtn.type = "button";
  toggleBtn.textContent = isEnabled() ? "🌙" : "☀️";
  toggleBtn.title = 'Toggle Hacker News dark mode (press "d")';
  toggleBtn.addEventListener("click", () =>
    setEnabled(!document.documentElement.classList.contains("hn-dark"))
  );
  document.body.appendChild(toggleBtn);

  window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() !== "d") return;
    const t = e.target;
    if (
      t &&
      (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)
    )
      return;
    setEnabled(!document.documentElement.classList.contains("hn-dark"));
  });

  function updateCommentColors() {
    if (!document.documentElement.classList.contains("hn-dark")) return;
    document.querySelectorAll('.subtext a[href*="item?id="]').forEach((a) => {
      const text = a.textContent.trim();
      const match = text.match(/^(\d+)\s*comments?$/);
      if (match) {
        const count = parseInt(match[1]);
        if (count >= 100) {
          a.style.setProperty("color", "var(--hn-hot)", "important");
          a.style.setProperty("font-weight", "normal", "important");
        } else {
          a.style.setProperty("color", "var(--hn-muted)", "important");
          a.style.setProperty("font-weight", "normal", "important");
        }
      } else {
        a.style.setProperty("color", "var(--hn-muted)", "important");
        a.style.setProperty("font-weight", "normal", "important");
      }
    });
  }

  updateCommentColors();
  const observer = new MutationObserver(updateCommentColors);
  observer.observe(document.body, { childList: true, subtree: true });
})();
