importScripts("../shared/url-matcher.js", "../shared/css-compiler.js", "../shared/storage.js");

(function () {
  "use strict";

  const { urlMatcher, storage } = globalThis.CssOverride;

  /**
   * Updates the extension toolbar badge for a specific tab.
   * @param {number} tabId
   * @param {string} urlString
   */
  async function updateBadgeForTab(tabId, urlString) {
    if (typeof tabId !== "number" || tabId < 0) {
      return;
    }

    try {
      const pending = await storage.getPendingPick();
      if (pending && pending.tabId === tabId && pending.status === "picking") {
        await chrome.action.setBadgeText({ tabId, text: "PICK" });
        await chrome.action.setBadgeBackgroundColor({ tabId, color: "#f59e0b" });
        return;
      }

      if (urlMatcher.isRestrictedUrl(urlString)) {
        await chrome.action.setBadgeText({ tabId, text: "" });
        return;
      }

      const [globalSettings, allRuleSets] = await Promise.all([
        storage.getGlobalSettings(),
        storage.getAllSiteRuleSets()
      ]);

      if (globalSettings.isPaused) {
        await chrome.action.setBadgeText({ tabId, text: "OFF" });
        await chrome.action.setBadgeBackgroundColor({ tabId, color: "#64748b" });
        return;
      }

      const matching = urlMatcher.getMatchingRuleSets(urlString, allRuleSets);
      const activeCount = matching.reduce((count, siteSet) => {
        if (siteSet.enabled === false) return count;
        return count + siteSet.rules.filter((r) => r.enabled !== false).length;
      }, 0);

      await chrome.action.setBadgeText({
        tabId,
        text: activeCount > 0 ? String(activeCount) : ""
      });
      if (activeCount > 0) {
        await chrome.action.setBadgeBackgroundColor({ tabId, color: "#2563eb" });
      }
    } catch (_err) {
      // Tab may have closed while updating badge.
    }
  }

  async function refreshActiveTabBadge() {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]) {
      await updateBadgeForTab(tabs[0].id, tabs[0].url || "");
    }
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || !message.type) {
      return false;
    }

    if (message.type === "ELEMENT_PICKED") {
      const tabId = sender.tab ? sender.tab.id : undefined;
      const url = sender.tab ? sender.tab.url : message.payload && message.payload.url;
      storage
        .setPendingPick({
          status: "picked",
          tabId,
          url,
          selector: message.payload.selector,
          tagName: message.payload.tagName,
          styles: message.payload.styles || {},
          pickedAt: Date.now()
        })
        .then(() => {
          if (typeof tabId === "number") {
            return chrome.action
              .setBadgeText({ tabId, text: "1+" })
              .then(() => chrome.action.setBadgeBackgroundColor({ tabId, color: "#10b981" }));
          }
        })
        .then(() => sendResponse({ ok: true }))
        .catch(() => sendResponse({ ok: false }));
      return true;
    }

    if (message.type === "PICKER_CANCELLED") {
      storage
        .clearPendingPick()
        .then(() => refreshActiveTabBadge())
        .then(() => sendResponse({ ok: true }))
        .catch(() => sendResponse({ ok: false }));
      return true;
    }

    return false;
  });

  chrome.tabs.onActivated.addListener(async (activeInfo) => {
    try {
      const tab = await chrome.tabs.get(activeInfo.tabId);
      await updateBadgeForTab(tab.id, tab.url || "");
    } catch (_err) {
      // Ignore closed tabs.
    }
  });

  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === "complete" || changeInfo.url) {
      updateBadgeForTab(tabId, changeInfo.url || tab.url || "");
    }
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && (changes.siteRuleSets || changes.globalSettings)) {
      refreshActiveTabBadge();
    }
  });
})();
