(function (root) {
  "use strict";

  const ns = (root.CssOverride = root.CssOverride || {});

  const KEYS = {
    GLOBAL_SETTINGS: "globalSettings",
    SITE_RULE_SETS: "siteRuleSets",
    PENDING_PICK: "pendingPick"
  };

  const DEFAULT_GLOBAL_SETTINGS = {
    isPaused: false,
    defaultImportant: true
  };

  /**
   * Reads GlobalSettings from chrome.storage.local with defaults.
   * @returns {Promise<{ isPaused: boolean, defaultImportant: boolean }>}
   */
  async function getGlobalSettings() {
    const data = await chrome.storage.local.get(KEYS.GLOBAL_SETTINGS);
    return {
      ...DEFAULT_GLOBAL_SETTINGS,
      ...(data[KEYS.GLOBAL_SETTINGS] || {})
    };
  }

  /**
   * Persists GlobalSettings to chrome.storage.local.
   * @param {Partial<{ isPaused: boolean, defaultImportant: boolean }>} patch
   * @returns {Promise<{ isPaused: boolean, defaultImportant: boolean }>}
   */
  async function saveGlobalSettings(patch) {
    const current = await getGlobalSettings();
    const next = {
      isPaused: typeof patch.isPaused === "boolean" ? patch.isPaused : current.isPaused,
      defaultImportant:
        typeof patch.defaultImportant === "boolean" ? patch.defaultImportant : current.defaultImportant
    };
    await chrome.storage.local.set({ [KEYS.GLOBAL_SETTINGS]: next });
    return next;
  }

  /**
   * Reads all SiteRuleSets keyed by siteKey.
   * @returns {Promise<Record<string, object>>}
   */
  async function getAllSiteRuleSets() {
    const data = await chrome.storage.local.get(KEYS.SITE_RULE_SETS);
    const ruleSets = data[KEYS.SITE_RULE_SETS];
    return ruleSets && typeof ruleSets === "object" ? ruleSets : {};
  }

  /**
   * Validates and saves a SiteRuleSet. Automatically removes the site entry
   * if its rules array is empty.
   * @param {object} ruleSet
   * @returns {Promise<Record<string, object>>}
   */
  async function saveSiteRuleSet(ruleSet) {
    if (!ruleSet || typeof ruleSet !== "object") {
      throw new Error("SiteRuleSet must be an object.");
    }
    if (ruleSet.scopeType !== "domain" && ruleSet.scopeType !== "exact_url") {
      throw new Error('scopeType must be "domain" or "exact_url".');
    }
    if (typeof ruleSet.pattern !== "string" || !ruleSet.pattern.trim()) {
      throw new Error("pattern must be a non-empty string.");
    }
    if (!ruleSet.id || typeof ruleSet.id !== "string") {
      throw new Error("id must be a non-empty string.");
    }

    const all = await getAllSiteRuleSets();
    const rules = Array.isArray(ruleSet.rules) ? ruleSet.rules : [];

    if (rules.length === 0) {
      delete all[ruleSet.id];
    } else {
      all[ruleSet.id] = {
        id: ruleSet.id,
        scopeType: ruleSet.scopeType,
        pattern: ruleSet.pattern.trim(),
        enabled: ruleSet.enabled !== false,
        rules,
        updatedAt: Date.now()
      };
    }

    await chrome.storage.local.set({ [KEYS.SITE_RULE_SETS]: all });
    return all;
  }

  /**
   * Deletes a SiteRuleSet by ID.
   * @param {string} siteKey
   * @returns {Promise<Record<string, object>>}
   */
  async function deleteSiteRuleSet(siteKey) {
    const all = await getAllSiteRuleSets();
    delete all[siteKey];
    await chrome.storage.local.set({ [KEYS.SITE_RULE_SETS]: all });
    return all;
  }

  /**
   * Stores temporary picked element data in session storage (fallback to local).
   * @param {object} pickData
   * @returns {Promise<void>}
   */
  async function setPendingPick(pickData) {
    const area = chrome.storage.session || chrome.storage.local;
    await area.set({ [KEYS.PENDING_PICK]: pickData });
  }

  /**
   * Reads temporary picked element data.
   * @returns {Promise<object | null>}
   */
  async function getPendingPick() {
    const area = chrome.storage.session || chrome.storage.local;
    const data = await area.get(KEYS.PENDING_PICK);
    return data[KEYS.PENDING_PICK] || null;
  }

  /**
   * Clears temporary picked element data.
   * @returns {Promise<void>}
   */
  async function clearPendingPick() {
    const area = chrome.storage.session || chrome.storage.local;
    await area.remove(KEYS.PENDING_PICK);
  }

  /**
   * Exports all settings and SiteRuleSets in version 1 backup format.
   * @returns {Promise<object>}
   */
  async function exportBackup() {
    const [globalSettings, siteRuleSets] = await Promise.all([
      getGlobalSettings(),
      getAllSiteRuleSets()
    ]);
    return {
      version: 1,
      exportedAt: Date.now(),
      globalSettings,
      siteRuleSets
    };
  }

  /**
   * Imports and validates a version 1 backup payload.
   * @param {object} payload
   * @param {"merge" | "replace"} mode
   * @returns {Promise<{ siteCount: number, ruleCount: number }>}
   */
  async function importBackup(payload, mode = "merge") {
    if (!payload || typeof payload !== "object" || payload.version !== 1) {
      throw new Error("Tệp sao lưu không hợp lệ hoặc sai phiên bản (yêu cầu version: 1).");
    }
    if (!payload.siteRuleSets || typeof payload.siteRuleSets !== "object") {
      throw new Error("Thiếu dữ liệu siteRuleSets trong tệp sao lưu.");
    }

    const sanitizedSets = {};
    for (const [key, rs] of Object.entries(payload.siteRuleSets)) {
      if (
        !rs ||
        typeof rs !== "object" ||
        (rs.scopeType !== "domain" && rs.scopeType !== "exact_url") ||
        typeof rs.pattern !== "string" ||
        !rs.pattern.trim() ||
        !Array.isArray(rs.rules)
      ) {
        continue;
      }
      if (rs.rules.length === 0) {
        continue;
      }
      sanitizedSets[key] = {
        id: rs.id || key,
        scopeType: rs.scopeType,
        pattern: rs.pattern.trim(),
        enabled: rs.enabled !== false,
        rules: rs.rules,
        updatedAt: typeof rs.updatedAt === "number" ? rs.updatedAt : Date.now()
      };
    }

    const existing = mode === "replace" ? {} : await getAllSiteRuleSets();
    const mergedSets = { ...existing, ...sanitizedSets };

    const nextGlobal = {
      ...DEFAULT_GLOBAL_SETTINGS,
      ...(payload.globalSettings && typeof payload.globalSettings === "object"
        ? {
            isPaused: Boolean(payload.globalSettings.isPaused),
            defaultImportant: payload.globalSettings.defaultImportant !== false
          }
        : {})
    };

    await chrome.storage.local.set({
      [KEYS.GLOBAL_SETTINGS]: nextGlobal,
      [KEYS.SITE_RULE_SETS]: mergedSets
    });

    const siteCount = Object.keys(mergedSets).length;
    const ruleCount = Object.values(mergedSets).reduce((sum, s) => sum + s.rules.length, 0);
    return { siteCount, ruleCount };
  }

  /**
   * Generates a unique ID for a StyleRule.
   * @returns {string}
   */
  function generateRuleId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "rule-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  ns.storage = {
    KEYS,
    DEFAULT_GLOBAL_SETTINGS,
    getGlobalSettings,
    saveGlobalSettings,
    getAllSiteRuleSets,
    saveSiteRuleSet,
    deleteSiteRuleSet,
    setPendingPick,
    getPendingPick,
    clearPendingPick,
    exportBackup,
    importBackup,
    generateRuleId
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
