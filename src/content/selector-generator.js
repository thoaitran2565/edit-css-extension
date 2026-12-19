(function (root) {
  "use strict";

  const ns = (root.CssOverride = root.CssOverride || {});

  /**
   * Checks if a selector uniquely matches the target element in the document.
   * @param {string} selector
   * @param {Element} target
   * @returns {boolean}
   */
  function isUniqueSelector(selector, target) {
    try {
      const matches = document.querySelectorAll(selector);
      return matches.length === 1 && matches[0] === target;
    } catch (_err) {
      return false;
    }
  }

  /**
   * Escapes a CSS identifier safely.
   * @param {string} value
   * @returns {string}
   */
  function escapeIdent(value) {
    if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
      return CSS.escape(value);
    }
    return String(value).replace(/([^\w-])/g, "\\$1");
  }

  /**
   * Extracts clean class names, ignoring dynamic/empty classes.
   * @param {Element} el
   * @returns {string[]}
   */
  function getValidClasses(el) {
    if (!el.classList || el.classList.length === 0) {
      return [];
    }
    return Array.from(el.classList)
      .filter((cls) => cls && !cls.startsWith("css-override-ext-"))
      .slice(0, 3);
  }

  /**
   * Computes a single segment selector for an element relative to its parent.
   * @param {Element} el
   * @returns {string}
   */
  function getSegment(el) {
    const tag = el.tagName ? el.tagName.toLowerCase() : "div";

    if (el.id) {
      const idSel = "#" + escapeIdent(el.id);
      if (isUniqueSelector(idSel, el)) {
        return idSel;
      }
    }

    const classes = getValidClasses(el);
    let base = tag;
    if (classes.length > 0) {
      base += "." + classes.map(escapeIdent).join(".");
    }

    const parent = el.parentElement;
    if (!parent) {
      return base;
    }

    const siblings = Array.from(parent.children).filter(
      (child) => child.tagName === el.tagName
    );
    if (siblings.length > 1) {
      const index = siblings.indexOf(el) + 1;
      return `${base}:nth-of-type(${index})`;
    }

    return base;
  }

  /**
   * Generates a deterministic, readable CSS selector for the given element.
   * @param {Element} el
   * @returns {string}
   */
  function generateSelector(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) {
      return "";
    }

    if (el === document.documentElement) {
      return "html";
    }
    if (el === document.body) {
      return "body";
    }

    if (el.id) {
      const idSel = "#" + escapeIdent(el.id);
      if (isUniqueSelector(idSel, el)) {
        return idSel;
      }
    }

    const tag = el.tagName ? el.tagName.toLowerCase() : "div";
    const classes = getValidClasses(el);
    if (classes.length > 0) {
      const classSel = tag + "." + classes.map(escapeIdent).join(".");
      if (isUniqueSelector(classSel, el)) {
        return classSel;
      }
    }

    const parts = [];
    let current = el;
    while (current && current.nodeType === Node.ELEMENT_NODE && current !== document.documentElement) {
      const seg = getSegment(current);
      parts.unshift(seg);

      const candidate = parts.join(" > ");
      if (isUniqueSelector(candidate, el)) {
        return candidate;
      }

      if (seg.startsWith("#")) {
        break;
      }

      current = current.parentElement;
    }

    return parts.join(" > ") || tag;
  }

  ns.selectorGenerator = {
    generateSelector
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
