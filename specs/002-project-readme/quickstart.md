# Quickstart Validation Guide: Project Git README

**Feature**: `002-project-readme`  
**Date**: 2026-12-20

## Validation Checklist

1. **File Placement**: Confirm `README.md` exists at repository root (`d:\Code\extensions\edit-css-extension\README.md`).
2. **Section Completeness (`SC-002`)**: Verify `README.md` contains all required sections:
   - Giới thiệu tổng quan
   - Tính năng chính
   - Cài đặt (Load unpacked trên Chrome/Edge/Brave)
   - Hướng dẫn sử dụng (chọn phần tử, chỉnh sửa & xem trước, lưu theo tên miền/URL, quản lý/tạm dừng, xuất/nhập JSON)
   - Cấu trúc dự án
   - Lưu ý & Giới hạn
3. **Accuracy Against Codebase (`SC-003`)**:
   - Cross-check directory tree in `README.md` against `manifest.json`, `icons/`, and `src/`.
   - Cross-check button labels (`Chọn phần tử trên trang`, `Lưu quy tắc`, `Đặt lại trang`, `Xuất JSON`, `Nhập JSON`) against `src/popup/popup.html` and `src/options/options.html`.
4. **Markdown Hygiene (`SC-004`)**:
   - Verify no placeholder text (`TODO`, `[TBD]`, `[INSERT]`) remains.
   - Verify all relative links (if any) resolve to existing files in the repository.
