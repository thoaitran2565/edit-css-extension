# Data Model: Web CSS Override Extension

**Feature**: `001-css-override-extension`  
**Date**: 2026-12-19

## Storage Keys (`chrome.storage.local`)

| Key | Type | Description |
|-----|------|-------------|
| `globalSettings` | `GlobalSettings` | Extension-wide settings and pause state |
| `siteRuleSets` | `Record<string, SiteRuleSet>` | Map of `siteKey` -> `SiteRuleSet` |

---

## Entities

### 1. `GlobalSettings`

Represents extension-wide configuration.

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `isPaused` | `boolean` | Yes | `false` | When `true`, all CSS overrides are temporarily disabled across all tabs (`FR-009`) |
| `defaultImportant` | `boolean` | Yes | `true` | Default `!important` behavior for newly created quick-edit rules |

---

### 2. `SiteRuleSet`

Represents all CSS override rules associated with a specific website scope (`FR-005`).

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | `string` | Yes | - | Unique identifier (same as `siteKey`, e.g., `domain:example.com` or `url:https://example.com/page`) |
| `scopeType` | `"domain" \| "exact_url"` | Yes | `"domain"` | How the rule set matches pages |
| `pattern` | `string` | Yes | - | Hostname (e.g., `example.com`) for `domain`, or `origin + pathname` for `exact_url` |
| `enabled` | `boolean` | Yes | `true` | Master toggle for all rules in this site (`FR-007`) |
| `rules` | `StyleRule[]` | Yes | `[]` | Ordered list of CSS override rules for this site |
| `updatedAt` | `number` | Yes | `Date.now()` | Epoch timestamp (ms) of last modification |

**Validation Rules**:
- `pattern` MUST be a non-empty string.
- `scopeType` MUST be `"domain"` or `"exact_url"`.
- If `rules` becomes empty after deletion, the `SiteRuleSet` may be kept or cleaned up automatically (cleanup when empty keeps storage tidy).

---

### 3. `StyleRule`

Represents a single CSS override rule targeting an element selector or custom CSS block (`FR-001`, `FR-002`, `FR-003`).

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | `string` | Yes | - | Unique rule ID (e.g., UUID or timestamp-random string) |
| `name` | `string` | No | `""` | Optional user-friendly label (e.g., "Hide sidebar") |
| `selector` | `string` | Yes | - | CSS selector (e.g., `#header`, `.ad-banner`), or `""` for page-wide raw CSS |
| `enabled` | `boolean` | Yes | `true` | Individual rule toggle (`FR-007`) |
| `important` | `boolean` | Yes | `true` | Whether generated quick-edit properties append `!important` |
| `properties` | `QuickProperties` | Yes | `{}` | Structured visual properties edited via UI controls |
| `customCss` | `string` | No | `""` | Freeform CSS declarations (for selected `selector`) or full CSS rules (when `selector` is empty) |
| `createdAt` | `number` | Yes | `Date.now()` | Epoch timestamp (ms) |
| `updatedAt` | `number` | Yes | `Date.now()` | Epoch timestamp (ms) |

---

### 4. `QuickProperties` (Embedded in `StyleRule`)

Structured map of visual quick-edit properties (`FR-002`). Empty/undefined fields are omitted from generated CSS.

| Field | Type | Example | CSS Property Mapping |
|-------|------|---------|----------------------|
| `color` | `string \| undefined` | `"#ff0000"` | `color` |
| `backgroundColor` | `string \| undefined` | `"#1a1a1a"` | `background-color` |
| `hidden` | `boolean \| undefined` | `true` | `display: none` (when `true`) |
| `fontSize` | `string \| undefined` | `"18px"` | `font-size` |
| `width` | `string \| undefined` | `"100%"` | `width` |
| `height` | `string \| undefined` | `"auto"` | `height` |
| `padding` | `string \| undefined` | `"12px"` | `padding` |
| `margin` | `string \| undefined` | `"0px"` | `margin` |

---

## State Transitions

1. **Rule Lifecycle**:
   - `Draft (Live Preview)` → User picks element & tweaks properties in Popup → Content script renders preview immediately.
   - `Saved (Enabled)` → User clicks Save (or auto-save) → Persisted to `chrome.storage.local` under `siteRuleSets[siteKey]` → Applied automatically on page load.
   - `Disabled` → User toggles rule or site off → Remains in storage, excluded from injected `<style>` text.
   - `Deleted / Reset` → Removed from `siteRuleSets[siteKey].rules` → Injected `<style>` updates immediately to restore original page styling.

2. **Global Pause**:
   - `globalSettings.isPaused = true` → Content scripts clear `<style id="css-override-ext-styles">` without deleting any `siteRuleSets`.
   - `globalSettings.isPaused = false` → Content scripts re-evaluate matching `siteRuleSets` and re-inject active rules.

3. **Export / Import Backup Format (`FR-009`)**:
   ```json
   {
     "version": 1,
     "exportedAt": 1797694800000,
     "globalSettings": { "isPaused": false, "defaultImportant": true },
     "siteRuleSets": { }
   }
   ```
