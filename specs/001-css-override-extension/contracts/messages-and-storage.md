# Internal Contracts: Messaging & Storage Interfaces

**Feature**: `001-css-override-extension`  
**Date**: 2026-12-19

## 1. Runtime Message Protocol (`chrome.tabs.sendMessage` / `chrome.runtime.sendMessage`)

All messages use a JSON object with a `type` discriminator and optional `payload`.

### Popup → Content Script (`chrome.tabs.sendMessage`)

| Message `type` | Payload | Response | Purpose |
|----------------|---------|----------|---------|
| `PING` | `undefined` | `{ ok: true, url: string, hostname: string }` | Check if content script is active on current tab |
| `START_PICKER` | `undefined` | `{ ok: true }` | Activate visual element picker overlay on the page (`FR-001`) |
| `STOP_PICKER` | `undefined` | `{ ok: true }` | Deactivate visual element picker overlay |
| `PREVIEW_CSS` | `{ cssText: string }` | `{ ok: true }` | Apply temporary live-preview CSS alongside/over saved rules (`FR-004`) |
| `CLEAR_PREVIEW` | `undefined` | `{ ok: true }` | Clear temporary preview CSS and revert to saved active rules |
| `REAPPLY_RULES` | `undefined` | `{ ok: true, activeRuleCount: number }` | Force content script to reload rules from storage and re-inject `<style>` |
| `GET_ELEMENT_COMPUTED` | `{ selector: string }` | `{ ok: boolean, styles?: QuickProperties }` | Read current computed styles of a selected element to pre-fill UI controls |

### Content Script → Runtime (`chrome.runtime.sendMessage`)

| Message `type` | Payload | Purpose |
|----------------|---------|---------|
| `ELEMENT_PICKED` | `{ selector: string, tagName: string, styles: QuickProperties }` | Notify popup/storage when user clicks an element during picker mode (`FR-001`) |
| `PICKER_CANCELLED` | `undefined` | Notify when user cancels picker mode (e.g., presses `Escape`) |

> **Note on Popup Lifecycle**: Because a Chrome extension popup closes when the user clicks inside the web page to pick an element, the content script stores the last picked element (`pendingPick`) in `chrome.storage.session` (or `chrome.storage.local` temporary key) and sends `ELEMENT_PICKED`. When the user re-opens the popup (or if an active badge indicator is shown), the popup reads `pendingPick` so the selected element and its computed styles are immediately ready in the editor.

---

## 2. CSS Compilation Contract (`src/shared/css-compiler.js`)

Pure functions for compiling `SiteRuleSet`s into valid CSS strings:

- `compileRule(rule: StyleRule): string`
  - Returns empty string if `!rule.enabled`.
  - Builds declarations from `rule.properties` (appending ` !important` if `rule.important` is true).
  - Combines with `rule.customCss`:
    - If `rule.selector` is non-empty: wraps quick properties + `customCss` declarations inside `${rule.selector} { ... }`.
    - If `rule.selector` is empty: emits `rule.customCss` directly as raw CSS.
- `compileSiteRuleSets(ruleSets: SiteRuleSet[]): string`
  - Filters `enabled === true`, compiles each active `StyleRule`, and joins them with newlines.
- `validateCssSnippet(cssText: string, hasSelector: boolean): { valid: boolean, error?: string }`
  - Uses `CSSStyleSheet.prototype.replaceSync` on a detached stylesheet (wrapping in `div { ... }` if `hasSelector` is true and testing declarations) to verify syntax without mutating the DOM.

---

## 3. URL & Scope Matching Contract (`src/shared/url-matcher.js`)

- `getSiteKeysForUrl(urlString: string): { domainKey: string, exactUrlKey: string, hostname: string, exactPath: string } | null`
  - Returns `null` for unsupported schemes (`chrome:`, `chrome-extension:`, `edge:`, `about:`, `view-source:`, `chromewebstore.google.com`).
  - `domainKey`: `"domain:" + url.hostname`
  - `exactUrlKey`: `"url:" + url.origin + url.pathname`
- `getMatchingRuleSets(urlString: string, allRuleSets: Record<string, SiteRuleSet>): SiteRuleSet[]`
  - Returns matching `SiteRuleSet`s ordered with `domain` rules first and `exact_url` rules second (so more specific URL rules override domain-wide rules).
