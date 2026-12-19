(function (root) {
  "use strict";

  const ns = (root.CssOverride = root.CssOverride || {});
  const { urlMatcher, cssCompiler, storage, selectorGenerator, picker } = ns;

  const SAVED_STYLE_ID = "css-override-ext-styles";
  const PREVIEW_STYLE_ID = "css-override-ext-preview";

  let savedCssText = "";
  let previewCssText = "";
  let activeRuleCount = 0;

  /**
   * Ensures a <style> element with the given ID exists in documentElement/head.
   * @param {string} id
   * @param {string} cssText
   */
  function applyStyleTag(id, cssText) {
    const parent = document.head || document.documentElement;
    if (!parent) {
      return;
    }

    let styleEl = document.getElementById(id);
    if (!cssText) {
      if (styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
      }
      return;
    }

    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = id;
      styleEl.type = "text/css";
      parent.appendChild(styleEl);
    } else if (styleEl.parentNode !== parent) {
      parent.appendChild(styleEl);
    }

    if (styleEl.textContent !== cssText) {
      styleEl.textContent = cssText;
    }
  }

  /**
   * Converts rgb/rgba string to #rrggbb hex when possible for color inputs.
   * @param {string} colorStr
   * @returns {string}
   */
  function rgbToHex(colorStr) {
    if (!colorStr || typeof colorStr !== "string") return "";
    if (colorStr.startsWith("#")) return colorStr;
    const match = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (!match) return "";
    const toHex = (n) => Number(n).toString(16).padStart(2, "0");
    return "#" + toHex(match[1]) + toHex(match[2]) + toHex(match[3]);
  }

  /**
   * Reads computed styles for an element to prefill quick editor controls.
   * @param {Element} el
   * @returns {object}
   */
  function extractQuickStyles(el) {
    if (!el || typeof getComputedStyle !== "function") {
      return {};
    }
    const cs = getComputedStyle(el);
    return {
      color: rgbToHex(cs.color),
      backgroundColor: cs.backgroundColor === "rgba(0, 0, 0, 0)" ? "" : rgbToHex(cs.backgroundColor),
      hidden: cs.display === "none",
      fontSize: cs.fontSize || "",
      width: "",
      height: "",
      padding: "",
      margin: ""
    };
  }

  /**
   * Loads matching SiteRuleSets from storage and applies compiled CSS.
   */
  async function loadAndApplySavedRules() {
    const currentUrl = window.location.href;
    if (urlMatcher.isRestrictedUrl(currentUrl)) {
      return 0;
    }

    try {
      const [globalSettings, allRuleSets] = await Promise.all([
        storage.getGlobalSettings(),
        storage.getAllSiteRuleSets()
      ]);

      if (globalSettings.isPaused) {
        savedCssText = "";
        activeRuleCount = 0;
        applyStyleTag(SAVED_STYLE_ID, "");
        return 0;
      }

      const matchingSets = urlMatcher.getMatchingRuleSets(currentUrl, allRuleSets);
      activeRuleCount = matchingSets.reduce((count, siteSet) => {
        if (siteSet.enabled === false) return count;
        return count + siteSet.rules.filter((r) => r.enabled !== false).length;
      }, 0);

      savedCssText = cssCompiler.compileSiteRuleSets(matchingSets);
      applyStyleTag(SAVED_STYLE_ID, savedCssText);
      return activeRuleCount;
    } catch (_err) {
      return 0;
    }
  }

  /**
   * Keeps the injected <style> elements attached even if an SPA mutates <head>.
   */
  function observeHeadMutations() {
    if (typeof MutationObserver === "undefined" || !document.documentElement) {
      return;
    }
    const observer = new MutationObserver(() => {
      if (savedCssText && !document.getElementById(SAVED_STYLE_ID)) {
        applyStyleTag(SAVED_STYLE_ID, savedCssText);
      }
      if (previewCssText && !document.getElementById(PREVIEW_STYLE_ID)) {
        applyStyleTag(PREVIEW_STYLE_ID, previewCssText);
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  // Listen for runtime messages from Popup
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || !message.type) {
      return false;
    }

    switch (message.type) {
      case "PING":
        sendResponse({
          ok: true,
          url: window.location.href,
          hostname: window.location.hostname
        });
        return false;

      case "START_PICKER":
        picker.start({
          onPicked: (target) => {
            const selector = selectorGenerator.generateSelector(target);
            const styles = extractQuickStyles(target);
            chrome.runtime.sendMessage({
              type: "ELEMENT_PICKED",
              payload: {
                url: window.location.href,
                selector,
                tagName: target.tagName ? target.tagName.toLowerCase() : "element",
                styles
              }
            });
          },
          onCancel: () => {
            chrome.runtime.sendMessage({ type: "PICKER_CANCELLED" });
          }
        });
        sendResponse({ ok: true });
        return false;

      case "STOP_PICKER":
        picker.stop();
        sendResponse({ ok: true });
        return false;

      case "PREVIEW_CSS":
        previewCssText = message.payload && typeof message.payload.cssText === "string"
          ? message.payload.cssText
          : "";
        applyStyleTag(PREVIEW_STYLE_ID, previewCssText);
        sendResponse({ ok: true });
        return false;

      case "CLEAR_PREVIEW":
        previewCssText = "";
        applyStyleTag(PREVIEW_STYLE_ID, "");
        sendResponse({ ok: true });
        return false;

      case "REAPPLY_RULES":
        loadAndApplySavedRules().then((count) => {
          sendResponse({ ok: true, activeRuleCount: count });
        });
        return true;

      case "GET_ELEMENT_COMPUTED": {
        const selector = message.payload && message.payload.selector;
        if (!selector) {
          sendResponse({ ok: false });
          return false;
        }
        try {
          const el = document.querySelector(selector);
          if (!el) {
            sendResponse({ ok: false });
            return false;
          }
          sendResponse({ ok: true, styles: extractQuickStyles(el) });
        } catch (_err) {
          sendResponse({ ok: false });
        }
        return false;
      }

      default:
        return false;
    }
  });

  // React to storage updates from Options or other tabs automatically
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && (changes.siteRuleSets || changes.globalSettings)) {
      loadAndApplySavedRules();
    }
  });

  // Initialize immediately at document_start
  loadAndApplySavedRules();
  observeHeadMutations();
})(typeof globalThis !== "undefined" ? globalThis : this);
