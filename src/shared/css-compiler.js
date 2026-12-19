(function (root) {
  "use strict";

  const ns = (root.CssOverride = root.CssOverride || {});

  const PROPERTY_MAP = [
    ["color", "color"],
    ["backgroundColor", "background-color"],
    ["fontSize", "font-size"],
    ["width", "width"],
    ["height", "height"],
    ["padding", "padding"],
    ["margin", "margin"]
  ];

  /**
   * Formats a single CSS declaration with optional !important.
   * @param {string} prop
   * @param {string} value
   * @param {boolean} important
   * @returns {string}
   */
  function formatDeclaration(prop, value, important) {
    const trimmed = String(value).trim();
    if (!trimmed) {
      return "";
    }
    const hasImportant = /!\s*important\s*$/i.test(trimmed);
    const suffix = important && !hasImportant ? " !important" : "";
    return `  ${prop}: ${trimmed}${suffix};`;
  }

  /**
   * Compiles quick visual properties into CSS declaration lines.
   * @param {object} properties
   * @param {boolean} important
   * @returns {string[]}
   */
  function compileQuickProperties(properties, important) {
    if (!properties || typeof properties !== "object") {
      return [];
    }
    const lines = [];
    if (properties.hidden === true) {
      lines.push(formatDeclaration("display", "none", important));
    }
    for (const [key, cssProp] of PROPERTY_MAP) {
      const val = properties[key];
      if (val !== undefined && val !== null && String(val).trim() !== "") {
        lines.push(formatDeclaration(cssProp, val, important));
      }
    }
    return lines;
  }

  /**
   * Compiles a single StyleRule into a CSS string.
   * Returns empty string if disabled or empty.
   * @param {object} rule
   * @returns {string}
   */
  function compileRule(rule) {
    if (!rule || rule.enabled === false) {
      return "";
    }

    const important = rule.important !== false;
    const selector = typeof rule.selector === "string" ? rule.selector.trim() : "";
    const customCss = typeof rule.customCss === "string" ? rule.customCss.trim() : "";
    const quickLines = compileQuickProperties(rule.properties, important);

    if (!selector) {
      return customCss;
    }

    const bodyParts = [...quickLines];
    if (customCss) {
      const indented = customCss
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => (line.endsWith(";") || line.endsWith("}") || line.endsWith("{") ? `  ${line}` : `  ${line};`));
      bodyParts.push(...indented);
    }

    if (bodyParts.length === 0) {
      return "";
    }

    return `${selector} {\n${bodyParts.join("\n")}\n}`;
  }

  /**
   * Compiles an array of SiteRuleSet objects into a single CSS string.
   * @param {Array<object>} ruleSets
   * @returns {string}
   */
  function compileSiteRuleSets(ruleSets) {
    if (!Array.isArray(ruleSets) || ruleSets.length === 0) {
      return "";
    }

    const chunks = [];
    for (const ruleSet of ruleSets) {
      if (!ruleSet || ruleSet.enabled === false || !Array.isArray(ruleSet.rules)) {
        continue;
      }
      for (const rule of ruleSet.rules) {
        const compiled = compileRule(rule);
        if (compiled) {
          chunks.push(compiled);
        }
      }
    }
    return chunks.join("\n\n");
  }

  /**
   * Validates a CSS selector or snippet without mutating the document DOM.
   * @param {string} cssText
   * @param {boolean} hasSelector
   * @returns {{ valid: boolean, error?: string }}
   */
  function validateCssSnippet(cssText, hasSelector) {
    const trimmed = typeof cssText === "string" ? cssText.trim() : "";
    if (!trimmed) {
      return { valid: true };
    }

    const openBraces = (trimmed.match(/\{/g) || []).length;
    const closeBraces = (trimmed.match(/\}/g) || []).length;
    if (openBraces !== closeBraces) {
      return { valid: false, error: "Số lượng dấu ngoặc nhọn { } không khớp." };
    }

    if (typeof CSSStyleSheet !== "undefined") {
      try {
        const sheet = new CSSStyleSheet();
        const probe = hasSelector && openBraces === 0 ? `div {\n${trimmed}\n}` : trimmed;
        sheet.replaceSync(probe);
        if (!hasSelector && sheet.cssRules.length === 0) {
          return { valid: false, error: "Không tìm thấy quy tắc CSS hợp lệ (cần dạng selector { ... })." };
        }
      } catch (err) {
        return { valid: false, error: err && err.message ? err.message : "Cú pháp CSS không hợp lệ." };
      }
    }

    return { valid: true };
  }

  /**
   * Validates a CSS selector string using document.createDocumentFragment/querySelector.
   * @param {string} selector
   * @returns {{ valid: boolean, error?: string }}
   */
  function validateSelector(selector) {
    const trimmed = typeof selector === "string" ? selector.trim() : "";
    if (!trimmed) {
      return { valid: true };
    }
    if (typeof document !== "undefined") {
      try {
        document.createDocumentFragment().querySelector(trimmed);
      } catch (_err) {
        return { valid: false, error: "CSS selector không hợp lệ." };
      }
    }
    return { valid: true };
  }

  ns.cssCompiler = {
    compileQuickProperties,
    compileRule,
    compileSiteRuleSets,
    validateCssSnippet,
    validateSelector
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
