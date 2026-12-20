# Research & Content Decisions: Project Git README

**Feature**: `002-project-readme`  
**Date**: 2026-12-20

## 1. Document Language & Tone

- **Decision**: Write `README.md` in Vietnamese, matching the user's request and the extension's actual UI labels (`Chọn phần tử trên trang`, `Lưu quy tắc`, `Đặt lại trang`, `Xuất JSON`, `Nhập JSON`).
- **Rationale**: Ensures 100% consistency between the documentation and what users actually see in the Popup and Options pages (`FR-001`, `FR-007`).
- **Alternatives Considered**:
  - *English README*: Would require translating Vietnamese UI button names or maintaining bilingual sections, adding friction for the primary audience.

## 2. Section Architecture & Information Hierarchy

- **Decision**: Structure `README.md` into 7 focused sections:
  1. Title & concise summary (what CSS Override Studio does)
  2. Tính năng chính (grouped by user value: Visual Picker & Live Preview, Quick & Custom CSS, Auto-load Persistence, Rule Management & Backup)
  3. Yêu cầu hệ thống & Cài đặt (Load unpacked on Chromium browsers)
  4. Hướng dẫn sử dụng (step-by-step for core workflows)
  5. Cấu trúc dự án (accurate tree of `manifest.json`, `icons/`, `src/`)
  6. Lưu ý & Giới hạn (restricted browser pages, local storage scope, `!important` behavior)
  7. Đóng góp / Phát triển (local verification workflow without build tools)
- **Rationale**: Directly satisfies `FR-002` through `FR-006` and allows both end users and contributors to scan relevant sections in seconds (`SC-001`, `SC-002`).

## 3. Source-of-Truth Verification

- **Decision**: Derive every UI label, file path, permission, and behavior strictly from `manifest.json`, `src/popup/popup.html`, `src/options/options.html`, and `src/shared/url-matcher.js`.
- **Rationale**: Prevents stale or hallucinated features (`FR-007`, `SC-003`).
