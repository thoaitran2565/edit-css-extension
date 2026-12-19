# Implementation Plan: Web CSS Override Extension

**Branch**: `001-css-override-extension` | **Date**: 2026-12-19 | **Spec**: [spec.md](file:///d:/Code/extensions/edit-css-extension/specs/001-css-override-extension/spec.md)

**Input**: Feature specification from `/specs/001-css-override-extension/spec.md`

## Summary

Xây dựng Chrome Extension (Manifest V3) cho phép người dùng chọn trực quan phần tử trên trang web (hover & click), chỉnh sửa nhanh các thuộc tính phổ biến (màu chữ, màu nền, ẩn/hiện phần tử, kích thước chữ, chiều rộng/cao, padding/margin) hoặc viết CSS tùy chỉnh với xem trước tức thì, lưu trữ cục bộ theo phạm vi tên miền hoặc URL cụ thể, và tự động tải lại các quy tắc ghi đè khi người dùng truy cập hoặc tải lại trang.

## Technical Context

**Language/Version**: Vanilla JavaScript (ES2022), HTML5, CSS3 (zero-build Manifest V3)

**Primary Dependencies**: Chrome Extension APIs (`chrome.storage.local`, `chrome.storage.session`, `chrome.tabs`, `chrome.runtime`, `chrome.action`), Web APIs (`Shadow DOM`, `MutationObserver`, `CSSStyleSheet`, `CSS.escape`)

**Storage**: `chrome.storage.local` (persistent `SiteRuleSet` & `GlobalSettings`), `chrome.storage.session` (temporary `pendingPick` state across popup reopen)

**Testing**: Manual end-to-end verification in Chrome (`chrome://extensions` Load unpacked, see `quickstart.md`) + pure-JS unit test helpers runnable in browser DevTools or Node `--test` if available

**Target Platform**: Chromium desktop browsers (Google Chrome, Microsoft Edge, Brave) v110+

**Project Type**: Chrome Browser Extension (Manifest V3)

**Performance Goals**: Live preview updates < 50ms (well under 200ms target `SC-003`); `document_start` style injection to minimize FOUC

**Constraints**: Zero external runtime dependencies; no remote code execution (MV3 CSP compliant); isolated picker UI via Shadow DOM so host page styles never break extension overlay

**Scale/Scope**: Single-user local extension supporting dozens to hundreds of websites and rules within `chrome.storage.local` (~10 MB quota)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `.specify/memory/constitution.md` currently contains the default template placeholders (no project-specific ratified constraints).
- **Design Hygiene Check**:
  - Modular separation between shared pure logic (`src/shared/`), content-script page interaction (`src/content/`), background service worker (`src/background/`), popup editor (`src/popup/`), and options manager (`src/options/`).
  - No unnecessary build complexity or external dependencies.
  - Post-Phase 1 re-check: **PASS**.

## Project Structure

### Documentation (this feature)

```text
specs/001-css-override-extension/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   └── messages-and-storage.md
└── tasks.md             # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
manifest.json                  # Chrome Extension Manifest V3 configuration
icons/                         # Extension icons (16, 32, 48, 128 px)
src/
├── shared/
│   ├── url-matcher.js         # Domain/exact-URL key resolution & restricted page detection
│   ├── css-compiler.js        # Compile StyleRule/SiteRuleSet to CSS + syntax validation
│   └── storage.js             # chrome.storage.local & session wrappers + export/import
├── background/
│   └── service-worker.js      # Badge indicator updates & picker/session coordination
├── content/
│   ├── selector-generator.js  # Deterministic CSS selector builder for picked elements
│   ├── picker.js              # Shadow DOM hover highlight & click-to-pick overlay
│   └── injector.js            # document_start <style> injection, MutationObserver & messaging
├── popup/
│   ├── popup.html             # Quick editor & current-site rule list UI
│   ├── popup.css              # Popup styling
│   └── popup.js               # Live preview, quick property controls, custom CSS & rule CRUD
└── options/
    ├── options.html           # Full-page rule manager, global pause, export/import UI
    ├── options.css            # Options dashboard styling
    └── options.js             # Cross-site rule management, search & backup/restore
```

**Structure Decision**: Zero-build Manifest V3 extension rooted at the repository root (`manifest.json` + `src/`), allowing immediate "Load unpacked" installation in Chrome while keeping pure logic decoupled in `src/shared/`.

## Complexity Tracking

No constitution violations or unjustified complexity.
