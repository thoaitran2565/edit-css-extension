# Quickstart & Validation Guide: Web CSS Override Extension

**Feature**: `001-css-override-extension`  
**Date**: 2026-12-19

## Prerequisites

- Google Chrome (or any Chromium-based desktop browser: Edge, Brave) version 110+.
- No build tools required — the extension uses a zero-build Manifest V3 Vanilla JS structure.

## 1. Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked**.
4. Select the repository root folder (`d:\Code\extensions\edit-css-extension`).
5. Confirm **Web CSS Override** appears in the extensions list with no manifest errors. Pin it to the toolbar for quick access.

## 2. End-to-End Validation Scenarios

### Scenario A: Visual Element Picker & Live Preview (US1)
1. Open any standard website (e.g., `https://example.com`).
2. Click the extension icon in the toolbar to open the Popup.
3. Click **Pick Element** (`Chọn phần tử`).
4. Hover over the `<h1>` heading — verify a highlight box and selector tooltip appear without shifting page layout.
5. Click the `<h1>` heading, then reopen the extension Popup.
6. Verify the selector (`h1`) is populated. Change **Text Color** to `#e11d48` and **Font Size** to `42px`.
7. **Expected**: The heading on `example.com` updates immediately (<200ms) while adjusting controls.

### Scenario B: Save & Auto-Load on Page Reload (US2)
1. Continuing from Scenario A, click **Save Rule**.
2. Reload the page (`F5` / `Ctrl+R`), or open `https://example.com` in a new tab.
3. **Expected**: The `<h1>` heading renders with `#e11d48` color and `42px` font size automatically on load.
4. Click **Pick Element**, select a `<p>` element, toggle **Hide Element**, and save.
5. Reload the page — **Expected**: Both rules remain active.

### Scenario C: Toggle, Edit, Delete & Reset (US3)
1. Open the Popup on `https://example.com`.
2. Toggle off the `<p>` hide rule — **Expected**: The paragraph reappears immediately without deleting the rule.
3. Click **Reset Page** (or delete all rules) — **Expected**: `https://example.com` returns 100% to its original appearance.

### Scenario D: Global Pause & Export/Import (US4)
1. Save at least one rule on `https://example.com`.
2. Open the **Manage Rules** (Options) page from the Popup.
3. Toggle **Global Pause** ON — **Expected**: Overrides disappear on `https://example.com`; toggling OFF restores them.
4. Click **Export JSON** to download the backup file, delete all rules, then click **Import JSON** with the exported file — **Expected**: All rules are restored and re-applied on `https://example.com`.

### Scenario E: Restricted Pages Edge Case
1. Navigate to `chrome://settings/`.
2. Open the extension Popup.
3. **Expected**: The Popup displays a clear message that browser internal pages cannot be edited, with a button to open the Rule Manager.
