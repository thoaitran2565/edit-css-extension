(function (root) {
  "use strict";

  const ns = (root.CssOverride = root.CssOverride || {});

  const RESTRICTED_PROTOCOLS = new Set([
    "chrome:",
    "chrome-extension:",
    "edge:",
    "about:",
    "view-source:",
    "devtools:",
    "javascript:",
    "data:"
  ]);

  const RESTRICTED_HOSTS = new Set([
    "chromewebstore.google.com",
    "chrome.google.com"
  ]);

  /**
   * Checks whether a URL is a restricted browser/internal page where
   * content scripts cannot run.
   * @param {string} urlString
   * @returns {boolean}
   */
  function isRestrictedUrl(urlString) {
    if (!urlString || typeof urlString !== "string") {
      return true;
    }
    try {
      const url = new URL(urlString);
      if (RESTRICTED_PROTOCOLS.has(url.protocol)) {
        return true;
      }
      if (url.protocol !== "http:" && url.protocol !== "https:" && url.protocol !== "file:") {
        return true;
      }
      if (RESTRICTED_HOSTS.has(url.hostname)) {
        return true;
      }
      return false;
    } catch (_err) {
      return true;
    }
  }

  /**
   * Computes domain and exact-URL keys for a supported URL.
   * Returns null for restricted or invalid URLs.
   * @param {string} urlString
   * @returns {{ domainKey: string, exactUrlKey: string, hostname: string, exactPath: string } | null}
   */
  function getSiteKeysForUrl(urlString) {
    if (isRestrictedUrl(urlString)) {
      return null;
    }
    try {
      const url = new URL(urlString);
      const hostname = url.hostname || "local-file";
      const exactPath = url.origin + url.pathname;
      return {
        domainKey: "domain:" + hostname,
        exactUrlKey: "url:" + exactPath,
        hostname,
        exactPath
      };
    } catch (_err) {
      return null;
    }
  }

  /**
   * Returns matching SiteRuleSets ordered with domain rules first and
   * exact_url rules second so more specific rules win by cascade order.
   * @param {string} urlString
   * @param {Record<string, object>} allRuleSets
   * @returns {Array<object>}
   */
  function getMatchingRuleSets(urlString, allRuleSets) {
    const keys = getSiteKeysForUrl(urlString);
    if (!keys || !allRuleSets || typeof allRuleSets !== "object") {
      return [];
    }

    const matches = [];
    const domainSet = allRuleSets[keys.domainKey];
    if (domainSet && domainSet.scopeType === "domain") {
      matches.push(domainSet);
    }

    const exactSet = allRuleSets[keys.exactUrlKey];
    if (exactSet && exactSet.scopeType === "exact_url") {
      matches.push(exactSet);
    }

    return matches;
  }

  ns.urlMatcher = {
    isRestrictedUrl,
    getSiteKeysForUrl,
    getMatchingRuleSets
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
