# Tasks: Web CSS Override Extension

**Input**: Design documents from `/specs/001-css-override-extension/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/messages-and-storage.md`, `quickstart.md`

**Tests**: Not requested in specification; manual end-to-end validation scenarios are defined in `specs/001-css-override-extension/quickstart.md`.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`, `US4`)
- Exact file paths are included in every task description.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize Manifest V3 extension structure, permissions, and assets.

- [X] T001 Create extension directory structure (`icons/`, `src/shared/`, `src/background/`, `src/content/`, `src/popup/`, `src/options/`) at repository root
- [X] T002 Create Chrome Extension Manifest V3 configuration (`manifest_version: 3`, permissions `storage`, `activeTab`, `scripting`, `host_permissions: ["<all_urls>"]`, `content_scripts` at `run_at: "document_start"`, `action`, `options_page`, `background.service_worker`) in `manifest.json`
- [X] T003 [P] Generate extension icon PNG assets (`icon16.png`, `icon32.png`, `icon48.png`, `icon128.png`) in `icons/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core shared modules for URL/scope matching, CSS compilation/validation, storage persistence, and background coordination.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T004 [P] Implement URL & scope matching (`getSiteKeysForUrl`, `getMatchingRuleSets` ordering `domain` before `exact_url`, and restricted scheme filtering for `chrome:`, `chrome-extension:`, `edge:`, `about:`, `view-source:`, `chromewebstore.google.com`) in `src/shared/url-matcher.js`
- [X] T005 [P] Implement CSS compiler & syntax validator (`compileRule`, `compileSiteRuleSets`, `validateCssSnippet` using detached `CSSStyleSheet.prototype.replaceSync`, supporting `QuickProperties` + `customCss` and `!important` flag) in `src/shared/css-compiler.js`
- [X] T006 Implement `chrome.storage.local` & `chrome.storage.session` wrappers (`getGlobalSettings` with defaults `isPaused: false`, `defaultImportant: true`; `saveGlobalSettings`; `getAllSiteRuleSets`; `saveSiteRuleSet` enforcing non-empty `pattern` and `scopeType` in `"domain" | "exact_url"`; `deleteSiteRuleSet`; `getPendingPick`; `setPendingPick`; `clearPendingPick`; `exportBackup`; `importBackup`) in `src/shared/storage.js` (depends on T004)
- [X] T007 Implement background service worker to handle `ELEMENT_PICKED` / `PICKER_CANCELLED` messages, update extension action badge (`"PICK"` or active rule count), and coordinate session state in `src/background/service-worker.js` (depends on T004, T006)

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - Chỉnh sửa nhanh giao diện phần tử trên trang web (Priority: P1) 🎯 MVP

**Goal**: Allow users to visually pick an element on any supported webpage, adjust quick visual properties or custom CSS, and see live preview updates immediately (<200ms).

**Independent Test**: Open any webpage, start element picker from the popup, hover and click an element, reopen popup, change text color / hide element / font size or custom CSS, and verify the page updates immediately.

### Implementation for User Story 1

- [X] T008 [P] [US1] Implement deterministic CSS selector builder (`generateSelector` preferring unique `CSS.escape(id)`, then minimal tag/class/`nth-of-type` path) in `src/content/selector-generator.js`
- [X] T009 [P] [US1] Implement Shadow DOM element picker overlay (`#css-override-ext-picker-host`, hover highlight box, tag/dimension tooltip, click-to-select, `Escape` to cancel) in `src/content/picker.js` (depends on T008)
- [X] T010 [US1] Implement content script live-preview & computed-style handler (`PING`, `START_PICKER`, `STOP_PICKER`, `PREVIEW_CSS`, `CLEAR_PREVIEW`, `GET_ELEMENT_COMPUTED`) managing `<style id="css-override-ext-preview">` in `src/content/injector.js` (depends on T008, T009)
- [X] T011 [P] [US1] Create Popup UI layout (header with Pick Element button, selector input, quick visual controls for `color`, `backgroundColor`, `hidden`, `fontSize`, `width`, `height`, `padding`, `margin`, `!important` toggle, and custom CSS textarea with validation feedback) in `src/popup/popup.html`
- [X] T012 [P] [US1] Style Popup UI layout with clean compact spacing and visual control alignment in `src/popup/popup.css`
- [X] T013 [US1] Implement Popup live-editor controller (load `pendingPick` on open, trigger `START_PICKER`, read `GET_ELEMENT_COMPUTED`, validate custom CSS via `validateCssSnippet`, send `PREVIEW_CSS` on input changes) in `src/popup/popup.js` (depends on T005, T006, T010, T011)

**Checkpoint**: User Story 1 is functional and independently testable for visual picking and live CSS preview.

---

## Phase 4: User Story 2 - Lưu và tự động tải lại CSS ghi đè khi truy cập trang (Priority: P1)

**Goal**: Persist edited CSS override rules per website scope (`domain` or `exact_url`) and automatically inject active rules at `document_start` on page load/reload and dynamic DOM updates.

**Independent Test**: Save a rule on a webpage, reload the page or open it in a new tab, and confirm the CSS overrides apply automatically without user action.

### Implementation for User Story 2

- [X] T014 [US2] Implement `document_start` saved-rules loader, `<style id="css-override-ext-styles">` injection, `MutationObserver` re-attachment guard, `REAPPLY_RULES` handler, and `chrome.storage.onChanged` listener in `src/content/injector.js` (depends on T004, T005, T006, T010)
- [X] T015 [US2] Add scope selector (`domain` vs `exact_url`) and Save Rule action in `src/popup/popup.html` and `src/popup/popup.js` to persist `StyleRule` into `SiteRuleSet` and call `REAPPLY_RULES` (depends on T006, T013, T014)
- [X] T016 [US2] Update `src/background/service-worker.js` to display active saved-rule count badge on tab activation/navigation and storage changes (depends on T004, T006, T007)

**Checkpoint**: User Stories 1 and 2 work together end-to-end (pick, live edit, save, reload persistence).

---

## Phase 5: User Story 3 - Quản lý, bật/tắt và khôi phục các quy tắc CSS đã lưu (Priority: P2)

**Goal**: Enable users to view saved rules for the current page and across all sites, toggle rules/sites on or off, edit or delete rules, and reset a page back to its original styling.

**Independent Test**: Create multiple rules, toggle individual rules or the site off/on to verify original styles return and reapply, edit a rule, and click Reset Page to remove all overrides for that site.

### Implementation for User Story 3

- [X] T017 [US3] Add current-site rule list UI (site master enable/disable toggle, per-rule toggle, edit button loading rule into editor, delete button, and "Reset Page" button) in `src/popup/popup.html`, `src/popup/popup.css`, and `src/popup/popup.js` (depends on T015)
- [X] T018 [P] [US3] Create Options / Rule Manager dashboard HTML structure (search/filter bar, site cards list, rule editor modal/drawer, delete site/rule actions) in `src/options/options.html`
- [X] T019 [P] [US3] Style Options / Rule Manager dashboard in `src/options/options.css`
- [X] T020 [US3] Implement cross-site rule management logic (list all `SiteRuleSet`s, search by pattern/selector, toggle site/rule enabled state, edit rule CSS/selector, delete rule/site) in `src/options/options.js` (depends on T005, T006, T018)

**Checkpoint**: All rule management, toggling, editing, and reset flows work in both Popup and Options.

---

## Phase 6: User Story 4 - Tạm dừng nhanh và sao lưu/khôi phục bộ quy tắc (Priority: P3)

**Goal**: Provide a global pause toggle across all tabs and JSON export/import backup for all saved rules and settings.

**Independent Test**: Enable Global Pause to verify all overrides stop applying across tabs; disable to restore. Export rules to JSON, clear storage, import JSON, and verify all rules return.

### Implementation for User Story 4

- [X] T021 [US4] Add Global Pause toggle (`globalSettings.isPaused`) to `src/popup/popup.html` / `src/popup/popup.js` and `src/options/options.html` / `src/options/options.js`, and ensure `src/content/injector.js` and `src/background/service-worker.js` respect `isPaused` (depends on T014, T017, T020)
- [X] T022 [US4] Implement JSON Export (download `.json` backup matching `version: 1` schema) and JSON Import (validate schema, merge/replace `siteRuleSets` and `globalSettings`, show status feedback) in `src/options/options.html` and `src/options/options.js` (depends on T006, T020)

**Checkpoint**: All 4 user stories are complete and independently testable.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Harden edge cases, restricted-page UX, and run full quickstart validation.

- [X] T023 Add restricted-page detection UI state (`chrome://`, `edge://`, `about:`, Chrome Web Store) in `src/popup/popup.html` and `src/popup/popup.js` with link to open Options page
- [X] T024 Harden edge cases across `src/shared/storage.js` (auto-clean empty `SiteRuleSet` when last rule is deleted), `src/content/selector-generator.js` (safe handling of special characters and Shadow DOM / SVG elements), and `src/content/injector.js` (graceful handling when `PREVIEW_CSS` clears on popup close without saving)
- [ ] T025 Run all validation scenarios (Scenarios A–E) documented in `specs/001-css-override-extension/quickstart.md` in Chrome

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — starts immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 (`manifest.json` & folder structure) — BLOCKS all user stories.
- **User Story 1 (Phase 3 - P1)**: Depends on Phase 2. Delivers MVP (visual picker + live preview).
- **User Story 2 (Phase 4 - P1)**: Depends on Phase 2 and extends US1's `injector.js` & `popup.js` for saving and `document_start` auto-loading.
- **User Story 3 (Phase 5 - P2)**: Depends on Phase 4 (saved rules exist to manage) for Popup list; Options page (`T018`–`T020`) can be built in parallel after Phase 2.
- **User Story 4 (Phase 6 - P3)**: Depends on Phase 4 & 5 (`injector.js`, `popup.js`, `options.js`).
- **Polish (Phase 7)**: Depends on all desired user stories being complete.

### Parallel Opportunities

- **Phase 1**: `T003` (icons) can run in parallel with `T002` (`manifest.json`).
- **Phase 2**: `T004` (`url-matcher.js`) and `T005` (`css-compiler.js`) can run in parallel.
- **Phase 3 (US1)**: `T008` (`selector-generator.js`), `T011` (`popup.html`), and `T012` (`popup.css`) can run in parallel.
- **Phase 5 (US3)**: `T018` (`options.html`) and `T019` (`options.css`) can run in parallel with `T017` (Popup rule list).

---

## Implementation Strategy

### MVP First (User Story 1 + User Story 2)

1. Complete **Phase 1: Setup** (`T001`–`T003`).
2. Complete **Phase 2: Foundational** (`T004`–`T007`).
3. Complete **Phase 3: User Story 1** (`T008`–`T013`) — validate visual element picking and live CSS preview.
4. Complete **Phase 4: User Story 2** (`T014`–`T016`) — validate saving and automatic CSS override loading on page reload.
5. Deliver MVP, then incrementally add **Phase 5 (US3)**, **Phase 6 (US4)**, and **Phase 7 (Polish)**.
