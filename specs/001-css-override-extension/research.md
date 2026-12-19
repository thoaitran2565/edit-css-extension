# Research & Technical Decisions: Web CSS Override Extension

**Feature**: `001-css-override-extension`  
**Date**: 2026-12-19

## 1. Extension Platform & Build Strategy

- **Decision**: Chrome Extension Manifest V3 (MV3) built with Vanilla JavaScript (ES2022), HTML5, and CSS3, using a zero-build unpacked directory layout.
- **Rationale**:
  - Manifest V3 is the current standard for Chromium-based desktop browsers (Chrome, Edge, Brave).
  - A zero-build Vanilla JS layout allows loading the extension directly via `chrome://extensions` ("Load unpacked") with zero build tooling dependencies (Node.js is not required in the local environment).
  - Shared pure modules (URL matching, CSS generation, selector escaping, storage helpers) can be structured cleanly for reuse across Popup, Options, Background Service Worker, and Content Scripts.
- **Alternatives Considered**:
  - *TypeScript + Vite/CRXJS*: Better static typing, but introduces a Node/npm build step that blocks direct unpacked loading in environments without Node.js.
  - *React/Vue for Popup UI*: Unnecessary bundle size and build complexity for a lightweight, fast-opening extension popup.

## 2. CSS Injection & Specificity Handling

- **Decision**: Inject and manage a dedicated `<style id="css-override-ext-styles">` element via Content Script at `run_at: "document_start"`, with per-rule `!important` support (enabled by default for visual quick-edits).
- **Rationale**:
  - Running at `document_start` allows attaching the `<style>` element to `document.documentElement` before body paint, minimizing Flash of Unstyled Content (FOUC) when loading saved overrides (`FR-006`).
  - Updating `styleEl.textContent` in-place delivers near-instant live preview (<10ms, well under the 200ms target in `SC-003`) and clean one-step removal (`SC-004`).
  - Standard `<style>` rules automatically apply to dynamically inserted DOM elements that match the selector. A lightweight `MutationObserver` on `document.documentElement` ensures the `<style>` element is re-attached if a single-page app replaces `<head>` or removes unknown style tags.
  - Supporting `!important` ensures user overrides win over high-specificity selectors and inline `style="..."` attributes (addressing the Edge Case in `spec.md`).
- **Alternatives Considered**:
  - *`chrome.scripting.insertCSS` from Background*: Works well for static injection, but cannot easily update in-place at high frequency during live color/slider dragging without accumulating or flickering stylesheets. Keeping `<style>` management in the content script gives deterministic ordering and instant live preview.

## 3. Visual Element Picker & Selector Generation

- **Decision**: Implement an in-page element picker using an isolated Shadow DOM host (`#css-override-ext-picker-host`) for the hover highlight box and tooltip, paired with a deterministic CSS selector generator.
- **Rationale**:
  - Shadow DOM isolates the picker's highlight UI from the host page's CSS rules and prevents the picker overlay from interfering with page styles or being accidentally selected.
  - When the user clicks an element, the selector generator:
    1. Checks if the element has a unique `id` (escaped with `CSS.escape`).
    2. Otherwise constructs a minimal unique selector path using tag name, valid class names, and `:nth-of-type(...)` disambiguation when needed.
    3. Allows the user to freely edit the generated selector in the popup (e.g., broadening to `.card` or narrowing).
- **Alternatives Considered**:
  - *Injecting highlight styles directly into page DOM*: Risk of host page CSS overriding highlight box positioning or colors.

## 4. Storage & Data Persistence

- **Decision**: Use `chrome.storage.local` to store `GlobalSettings` and `SiteRuleSet` entries.
- **Rationale**:
  - `chrome.storage.local` provides ~10 MB quota (vs 100 KB total / 8 KB per item in `chrome.storage.sync`), avoiding quota errors when users save many custom CSS rules across dozens of websites.
  - All data stays local on the user's browser, matching the v1 assumption in `spec.md`.
  - Changes to `chrome.storage.local` trigger `chrome.storage.onChanged`, allowing open tabs on the same domain to stay synchronized automatically.
- **Alternatives Considered**:
  - *`chrome.storage.sync`*: Too small per-item limit (8 KB) for custom CSS rulesets.
  - *`localStorage` on target pages*: Isolated per-origin, cleared when site data is cleared, and cannot be managed centrally from the Options page.

## 5. CSS Validation & Error Handling

- **Decision**: Validate custom CSS snippets using a sandboxed/detached `CSSStyleSheet` (`new CSSStyleSheet().replaceSync(...)` or style parsing) in the editor before/during preview, and isolate each rule in its own block.
- **Rationale**:
  - If a user types incomplete or invalid CSS in the custom CSS box, the editor shows a clear inline validation warning without crashing or corrupting other valid rules on the page (addressing the CSS syntax edge case).

## 6. Restricted Pages Handling

- **Decision**: Explicitly detect restricted URL schemes (`chrome:`, `chrome-extension:`, `edge:`, `about:`, `view-source:`, and Chrome Web Store URLs) in the Popup and Background script.
- **Rationale**:
  - Chromium blocks content scripts on internal browser pages. Detecting these schemes upfront allows the Popup to show a clear, friendly status message ("Trang hệ thống trình duyệt không hỗ trợ chỉnh sửa CSS") while still allowing the user to open the Rule Manager (Options) page.
