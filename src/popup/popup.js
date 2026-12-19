(function () {
  "use strict";

  const { urlMatcher, cssCompiler, storage } = globalThis.CssOverride;

  const els = {
    siteHost: document.getElementById("siteHost"),
    globalPauseToggle: document.getElementById("globalPauseToggle"),
    globalPauseLabel: document.getElementById("globalPauseLabel"),
    openOptionsBtn: document.getElementById("openOptionsBtn"),
    restrictedView: document.getElementById("restrictedView"),
    restrictedOptionsBtn: document.getElementById("restrictedOptionsBtn"),
    editorView: document.getElementById("editorView"),
    pickElementBtn: document.getElementById("pickElementBtn"),
    resetPageBtn: document.getElementById("resetPageBtn"),
    editorModeLabel: document.getElementById("editorModeLabel"),
    cancelEditBtn: document.getElementById("cancelEditBtn"),
    ruleNameInput: document.getElementById("ruleNameInput"),
    selectorInput: document.getElementById("selectorInput"),
    selectorError: document.getElementById("selectorError"),
    colorPicker: document.getElementById("colorPicker"),
    colorInput: document.getElementById("colorInput"),
    bgColorPicker: document.getElementById("bgColorPicker"),
    bgColorInput: document.getElementById("bgColorInput"),
    fontSizeInput: document.getElementById("fontSizeInput"),
    widthInput: document.getElementById("widthInput"),
    heightInput: document.getElementById("heightInput"),
    paddingInput: document.getElementById("paddingInput"),
    marginInput: document.getElementById("marginInput"),
    hiddenCheckbox: document.getElementById("hiddenCheckbox"),
    importantCheckbox: document.getElementById("importantCheckbox"),
    customCssInput: document.getElementById("customCssInput"),
    cssError: document.getElementById("cssError"),
    scopeSelect: document.getElementById("scopeSelect"),
    clearDraftBtn: document.getElementById("clearDraftBtn"),
    saveRuleBtn: document.getElementById("saveRuleBtn"),
    statusMessage: document.getElementById("statusMessage"),
    ruleCount: document.getElementById("ruleCount"),
    siteEnabledToggle: document.getElementById("siteEnabledToggle"),
    rulesList: document.getElementById("rulesList"),
    emptyRulesMsg: document.getElementById("emptyRulesMsg")
  };

  let activeTab = null;
  let siteKeys = null;
  let editingRuleId = null;
  let editingSiteKey = null;

  function showStatus(text, isError = false) {
    els.statusMessage.textContent = text;
    els.statusMessage.classList.toggle("error", isError);
    els.statusMessage.classList.remove("hidden");
    setTimeout(() => {
      els.statusMessage.classList.add("hidden");
    }, 2600);
  }

  async function sendToActiveTab(message) {
    if (!activeTab || typeof activeTab.id !== "number") return null;
    try {
      return await chrome.tabs.sendMessage(activeTab.id, message);
    } catch (_err) {
      return null;
    }
  }

  function readDraftRule() {
    return {
      id: editingRuleId || "draft",
      name: els.ruleNameInput.value.trim(),
      selector: els.selectorInput.value.trim(),
      enabled: true,
      important: els.importantCheckbox.checked,
      properties: {
        color: els.colorInput.value.trim() || undefined,
        backgroundColor: els.bgColorInput.value.trim() || undefined,
        hidden: els.hiddenCheckbox.checked,
        fontSize: els.fontSizeInput.value.trim() || undefined,
        width: els.widthInput.value.trim() || undefined,
        height: els.heightInput.value.trim() || undefined,
        padding: els.paddingInput.value.trim() || undefined,
        margin: els.marginInput.value.trim() || undefined
      },
      customCss: els.customCssInput.value
    };
  }

  function populateEditor(rule, scopeType) {
    const props = (rule && rule.properties) || {};
    els.ruleNameInput.value = (rule && rule.name) || "";
    els.selectorInput.value = (rule && rule.selector) || "";
    els.colorInput.value = props.color || "";
    if (props.color && /^#[0-9a-f]{6}$/i.test(props.color)) {
      els.colorPicker.value = props.color;
    }
    els.bgColorInput.value = props.backgroundColor || "";
    if (props.backgroundColor && /^#[0-9a-f]{6}$/i.test(props.backgroundColor)) {
      els.bgColorPicker.value = props.backgroundColor;
    }
    els.fontSizeInput.value = props.fontSize || "";
    els.widthInput.value = props.width || "";
    els.heightInput.value = props.height || "";
    els.paddingInput.value = props.padding || "";
    els.marginInput.value = props.margin || "";
    els.hiddenCheckbox.checked = Boolean(props.hidden);
    els.importantCheckbox.checked = rule ? rule.important !== false : true;
    els.customCssInput.value = (rule && rule.customCss) || "";
    if (scopeType) {
      els.scopeSelect.value = scopeType;
    }
  }

  function resetDraftForm() {
    editingRuleId = null;
    editingSiteKey = null;
    els.editorModeLabel.textContent = "Tạo quy tắc mới";
    els.cancelEditBtn.classList.add("hidden");
    populateEditor(null, "domain");
    els.selectorError.classList.add("hidden");
    els.cssError.classList.add("hidden");
    sendToActiveTab({ type: "CLEAR_PREVIEW" });
  }

  function validateEditorInputs() {
    const selector = els.selectorInput.value.trim();
    const customCss = els.customCssInput.value.trim();

    const selResult = cssCompiler.validateSelector(selector);
    if (!selResult.valid) {
      els.selectorError.textContent = selResult.error;
      els.selectorError.classList.remove("hidden");
    } else {
      els.selectorError.classList.add("hidden");
    }

    const cssResult = cssCompiler.validateCssSnippet(customCss, Boolean(selector));
    if (!cssResult.valid) {
      els.cssError.textContent = cssResult.error;
      els.cssError.classList.remove("hidden");
    } else {
      els.cssError.classList.add("hidden");
    }

    return selResult.valid && cssResult.valid;
  }

  async function triggerLivePreview() {
    if (!validateEditorInputs()) {
      return;
    }
    const draft = readDraftRule();
    const cssText = cssCompiler.compileRule(draft);
    await sendToActiveTab({ type: "PREVIEW_CSS", payload: { cssText } });
  }

  async function renderSavedRules() {
    if (!siteKeys || !activeTab) return;
    const allRuleSets = await storage.getAllSiteRuleSets();
    const matchingSets = urlMatcher.getMatchingRuleSets(activeTab.url, allRuleSets);

    const allRules = [];
    let anySiteEnabled = false;
    for (const siteSet of matchingSets) {
      if (siteSet.enabled !== false) anySiteEnabled = true;
      for (const rule of siteSet.rules) {
        allRules.push({ siteSet, rule });
      }
    }

    els.ruleCount.textContent = String(allRules.length);
    els.siteEnabledToggle.checked = allRules.length === 0 ? true : anySiteEnabled;
    els.siteEnabledToggle.disabled = allRules.length === 0;
    els.rulesList.innerHTML = "";
    els.emptyRulesMsg.classList.toggle("hidden", allRules.length > 0);

    for (const { siteSet, rule } of allRules) {
      const li = document.createElement("li");
      li.className = "rule-item" + (rule.enabled === false || siteSet.enabled === false ? " disabled" : "");

      const info = document.createElement("div");
      info.className = "rule-info";

      const title = document.createElement("div");
      title.className = "rule-title";
      title.textContent = rule.name || rule.selector || "CSS toàn trang";

      const meta = document.createElement("div");
      meta.className = "rule-meta mono";
      meta.textContent = `${siteSet.scopeType === "exact_url" ? "URL" : "Domain"} • ${rule.selector || "(raw CSS)"}`;

      info.appendChild(title);
      info.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "rule-actions";

      const toggle = document.createElement("input");
      toggle.type = "checkbox";
      toggle.checked = rule.enabled !== false;
      toggle.title = "Bật/tắt quy tắc";
      toggle.addEventListener("change", async () => {
        const updatedRules = siteSet.rules.map((r) =>
          r.id === rule.id ? { ...r, enabled: toggle.checked, updatedAt: Date.now() } : r
        );
        await storage.saveSiteRuleSet({ ...siteSet, rules: updatedRules });
        await sendToActiveTab({ type: "REAPPLY_RULES" });
        await renderSavedRules();
      });

      const editBtn = document.createElement("button");
      editBtn.className = "mini-btn";
      editBtn.textContent = "Sửa";
      editBtn.addEventListener("click", () => {
        editingRuleId = rule.id;
        editingSiteKey = siteSet.id;
        els.editorModeLabel.textContent = "Đang sửa quy tắc";
        els.cancelEditBtn.classList.remove("hidden");
        populateEditor(rule, siteSet.scopeType);
        triggerLivePreview();
      });

      const delBtn = document.createElement("button");
      delBtn.className = "mini-btn danger";
      delBtn.textContent = "Xóa";
      delBtn.addEventListener("click", async () => {
        const remaining = siteSet.rules.filter((r) => r.id !== rule.id);
        await storage.saveSiteRuleSet({ ...siteSet, rules: remaining });
        if (editingRuleId === rule.id) {
          resetDraftForm();
        }
        await sendToActiveTab({ type: "REAPPLY_RULES" });
        await renderSavedRules();
      });

      actions.appendChild(toggle);
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      li.appendChild(info);
      li.appendChild(actions);
      els.rulesList.appendChild(li);
    }
  }

  async function saveCurrentRule() {
    if (!siteKeys || !activeTab) return;
    if (!validateEditorInputs()) {
      showStatus("Vui lòng sửa lỗi cú pháp trước khi lưu.", true);
      return;
    }

    const draft = readDraftRule();
    const compiled = cssCompiler.compileRule(draft);
    if (!compiled) {
      showStatus("Hãy nhập ít nhất một thuộc tính hoặc CSS tùy chỉnh.", true);
      return;
    }

    const scopeType = els.scopeSelect.value === "exact_url" ? "exact_url" : "domain";
    const targetKey = scopeType === "exact_url" ? siteKeys.exactUrlKey : siteKeys.domainKey;
    const targetPattern = scopeType === "exact_url" ? siteKeys.exactPath : siteKeys.hostname;

    const allRuleSets = await storage.getAllSiteRuleSets();

    // If editing an existing rule and scope changed, remove from old siteSet
    if (editingRuleId && editingSiteKey && editingSiteKey !== targetKey && allRuleSets[editingSiteKey]) {
      const oldSet = allRuleSets[editingSiteKey];
      await storage.saveSiteRuleSet({
        ...oldSet,
        rules: oldSet.rules.filter((r) => r.id !== editingRuleId)
      });
    }

    const freshSets = await storage.getAllSiteRuleSets();
    const existingSet = freshSets[targetKey] || {
      id: targetKey,
      scopeType,
      pattern: targetPattern,
      enabled: true,
      rules: []
    };

    const now = Date.now();
    const newRule = {
      id: editingRuleId || storage.generateRuleId(),
      name: draft.name,
      selector: draft.selector,
      enabled: true,
      important: draft.important,
      properties: draft.properties,
      customCss: draft.customCss,
      createdAt: now,
      updatedAt: now
    };

    const idx = existingSet.rules.findIndex((r) => r.id === newRule.id);
    const nextRules =
      idx >= 0
        ? existingSet.rules.map((r, i) => (i === idx ? { ...newRule, createdAt: r.createdAt || now } : r))
        : [...existingSet.rules, newRule];

    await storage.saveSiteRuleSet({
      ...existingSet,
      enabled: true,
      rules: nextRules
    });

    await storage.clearPendingPick();
    await sendToActiveTab({ type: "CLEAR_PREVIEW" });
    await sendToActiveTab({ type: "REAPPLY_RULES" });

    resetDraftForm();
    await renderSavedRules();
    showStatus("Đã lưu và áp dụng quy tắc CSS!");
  }

  function bindEvents() {
    els.openOptionsBtn.addEventListener("click", () => chrome.runtime.openOptionsPage());
    els.restrictedOptionsBtn.addEventListener("click", () => chrome.runtime.openOptionsPage());

    els.globalPauseToggle.addEventListener("change", async () => {
      const isPaused = !els.globalPauseToggle.checked;
      await storage.saveGlobalSettings({ isPaused });
      els.globalPauseLabel.textContent = isPaused ? "Tạm dừng" : "Đang bật";
      await sendToActiveTab({ type: "REAPPLY_RULES" });
    });

    els.pickElementBtn.addEventListener("click", async () => {
      if (!activeTab) return;
      await storage.setPendingPick({ status: "picking", tabId: activeTab.id, url: activeTab.url });
      const res = await sendToActiveTab({ type: "START_PICKER" });
      if (res && res.ok) {
        window.close();
      } else {
        showStatus("Không thể kích hoạt chọn phần tử trên trang này.", true);
      }
    });

    els.resetPageBtn.addEventListener("click", async () => {
      if (!siteKeys) return;
      await storage.deleteSiteRuleSet(siteKeys.domainKey);
      await storage.deleteSiteRuleSet(siteKeys.exactUrlKey);
      resetDraftForm();
      await sendToActiveTab({ type: "REAPPLY_RULES" });
      await renderSavedRules();
      showStatus("Đã khôi phục giao diện gốc cho trang.");
    });

    els.cancelEditBtn.addEventListener("click", resetDraftForm);
    els.clearDraftBtn.addEventListener("click", resetDraftForm);
    els.saveRuleBtn.addEventListener("click", saveCurrentRule);

    els.siteEnabledToggle.addEventListener("change", async () => {
      if (!siteKeys || !activeTab) return;
      const enabled = els.siteEnabledToggle.checked;
      const allRuleSets = await storage.getAllSiteRuleSets();
      const matchingSets = urlMatcher.getMatchingRuleSets(activeTab.url, allRuleSets);
      for (const siteSet of matchingSets) {
        await storage.saveSiteRuleSet({ ...siteSet, enabled });
      }
      await sendToActiveTab({ type: "REAPPLY_RULES" });
      await renderSavedRules();
    });

    // Color picker sync
    els.colorPicker.addEventListener("input", () => {
      els.colorInput.value = els.colorPicker.value;
      triggerLivePreview();
    });
    els.bgColorPicker.addEventListener("input", () => {
      els.bgColorInput.value = els.bgColorPicker.value;
      triggerLivePreview();
    });

    // Live preview inputs
    const liveInputs = [
      els.selectorInput,
      els.colorInput,
      els.bgColorInput,
      els.fontSizeInput,
      els.widthInput,
      els.heightInput,
      els.paddingInput,
      els.marginInput,
      els.customCssInput
    ];
    for (const input of liveInputs) {
      input.addEventListener("input", triggerLivePreview);
    }
    els.hiddenCheckbox.addEventListener("change", triggerLivePreview);
    els.importantCheckbox.addEventListener("change", triggerLivePreview);

    // Clear temporary preview if popup closes without saving
    window.addEventListener("unload", () => {
      if (activeTab && typeof activeTab.id === "number") {
        chrome.tabs.sendMessage(activeTab.id, { type: "CLEAR_PREVIEW" }).catch(() => {});
      }
    });
  }

  async function init() {
    bindEvents();

    const globalSettings = await storage.getGlobalSettings();
    els.globalPauseToggle.checked = !globalSettings.isPaused;
    els.globalPauseLabel.textContent = globalSettings.isPaused ? "Tạm dừng" : "Đang bật";
    els.importantCheckbox.checked = globalSettings.defaultImportant !== false;

    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    activeTab = tabs[0] || null;
    const url = (activeTab && activeTab.url) || "";

    siteKeys = urlMatcher.getSiteKeysForUrl(url);
    if (!siteKeys) {
      els.siteHost.textContent = "Trang bị hạn chế";
      els.editorView.classList.add("hidden");
      els.restrictedView.classList.remove("hidden");
      return;
    }

    els.siteHost.textContent = siteKeys.hostname;
    await renderSavedRules();

    // Load pending element pick if user just picked an element
    const pending = await storage.getPendingPick();
    if (pending && pending.status === "picked" && pending.tabId === activeTab.id && pending.selector) {
      els.selectorInput.value = pending.selector;
      if (pending.styles) {
        if (pending.styles.color) {
          els.colorInput.value = pending.styles.color;
          if (/^#[0-9a-f]{6}$/i.test(pending.styles.color)) {
            els.colorPicker.value = pending.styles.color;
          }
        }
        if (pending.styles.fontSize) {
          els.fontSizeInput.value = pending.styles.fontSize;
        }
      }
      await storage.clearPendingPick();
      await triggerLivePreview();
    }
  }

  init();
})();
