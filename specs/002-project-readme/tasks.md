# Tasks: Project Git README Documentation

**Input**: Design documents from `/specs/002-project-readme/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `quickstart.md`

**Tests**: Not requested in specification; manual documentation validation checklist is defined in `specs/002-project-readme/quickstart.md`.

**Organization**: Tasks are grouped by user story to ensure every section of `README.md` delivers clear, verifiable value.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (independent verification/drafting)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`, `US4`)
- Exact file paths are included in every task description.

---

## Phase 1: Setup & Source Verification

**Purpose**: Verify actual codebase paths, manifest metadata, and UI labels before writing `README.md`.

- [X] T001 Audit `manifest.json`, `icons/`, and `src/` directory layout to collect exact extension name, version, permissions, and file tree
- [X] T002 [P] Audit `src/popup/popup.html`, `src/options/options.html`, and `src/shared/url-matcher.js` to collect exact Vietnamese UI labels, supported scopes, and restricted page rules

---

## Phase 2: User Story 1 - Hiểu nhanh mục đích và tính năng của dự án (Priority: P1) 🎯 MVP

**Goal**: Provide a clear title, overview, and scannable feature list at the top of `README.md`.

**Independent Test**: A first-time reader can summarize the extension's purpose and at least 3 core capabilities after reading the intro and features sections.

- [X] T003 [US1] Create `README.md` at repository root with project title (`CSS Override Studio`), concise overview, and categorized key features list in `README.md`

---

## Phase 3: User Story 2 - Cài đặt và chạy thử tiện ích trên trình duyệt (Priority: P1)

**Goal**: Enable any user to clone/download the repository and load the extension into a Chromium browser in under 3 minutes.

**Independent Test**: Follow the installation steps on Chrome (`chrome://extensions/` → Developer mode → Load unpacked) and confirm the extension loads with no errors.

- [X] T004 [US2] Add system requirements and step-by-step Chromium local installation instructions (`git clone`, `chrome://extensions/`, Developer mode, Load unpacked) in `README.md`

---

## Phase 4: User Story 3 - Tra cứu hướng dẫn sử dụng & quản lý dữ liệu (Priority: P2)

**Goal**: Document step-by-step usage for picking elements, live editing, saving by scope, toggling/resetting, global pause, and JSON backup/restore.

**Independent Test**: Follow each usage workflow in `README.md` against the running extension and verify every button name and outcome matches.

- [X] T005 [US3] Add step-by-step usage guide covering Visual Element Picker (`Chọn phần tử trên trang`), quick CSS properties & custom CSS live preview, saving by `domain` or `exact_url`, rule management/reset (`Đặt lại trang`), global pause, and JSON export/import (`Xuất JSON`, `Nhập JSON`) in `README.md`

---

## Phase 5: User Story 4 - Nắm bắt tổng quan cấu trúc dự án (Priority: P3)

**Goal**: Provide an accurate directory tree and component overview for contributors and maintainers.

**Independent Test**: Compare the documented tree in `README.md` against the actual files in the repository and confirm 100% alignment.

- [X] T006 [US4] Add Project Structure tree (`manifest.json`, `icons/`, `src/shared/`, `src/background/`, `src/content/`, `src/popup/`, `src/options/`) and development/local verification notes in `README.md`

---

## Phase 6: Polish & Validation

**Purpose**: Document limitations/edge cases and validate against `specs/002-project-readme/quickstart.md`.

- [X] T007 Add Limitations & Notes section (restricted browser pages like `chrome://`, `edge://`, Chrome Web Store, local-only `chrome.storage.local` persistence, `!important` specificity behavior) in `README.md`
- [X] T008 Validate `README.md` against all checklist items in `specs/002-project-readme/quickstart.md` (zero placeholders, valid Markdown formatting, 100% match with codebase)

---

## Dependencies & Execution Order

- **Phase 1 (T001–T002)**: Must run first so `README.md` uses verified paths and UI labels.
- **Phases 2–6 (T003–T008)**: All write to `README.md` sequentially so sections build cleanly in order.

## Implementation Strategy

- Complete T001–T002 to gather exact facts from the repository, then author `README.md` cleanly across T003–T007 and run the final validation check in T008.
