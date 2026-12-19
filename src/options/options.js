(function () {
  "use strict";

  const { cssCompiler, storage } = globalThis.CssOverride;

  const els = {
    globalPauseCheckbox: document.getElementById("globalPauseCheckbox"),
    globalPauseText: document.getElementById("globalPauseText"),
    exportBtn: document.getElementById("exportBtn"),
    importBtn: document.getElementById("importBtn"),
    importFileInput: document.getElementById("importFileInput"),
    toast: document.getElementById("toast"),
    searchInput: document.getElementById("searchInput"),
    statsLabel: document.getElementById("statsLabel"),
    sitesContainer: document.getElementById("sitesContainer"),
    emptyState: document.getElementById("emptyState"),
    editModal: document.getElementById("editModal"),
    modalBackdrop: document.getElementById("modalBackdrop"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    cancelModalBtn: document.getElementById("cancelModalBtn"),
    saveModalBtn: document.getElementById("saveModalBtn"),
    editName: document.getElementById("editName"),
    editSelector: document.getElementById("editSelector"),
    editImportant: document.getElementById("editImportant"),
    editCustomCss: document.getElementById("editCustomCss"),
    modalError: document.getElementById("modalError")
  };

  let editingTarget = null;

  function showToast(text, isError = false) {
    els.toast.textContent = text;
    els.toast.classList.toggle("error", isError);
    els.toast.classList.remove("hidden");
    setTimeout(() => els.toast.classList.add("hidden"), 3200);
  }

  function openEditModal(siteSet, rule) {
    editingTarget = { siteSet, rule };
    els.editName.value = rule.name || "";
    els.editSelector.value = rule.selector || "";
    els.editImportant.checked = rule.important !== false;
    els.editCustomCss.value = rule.customCss || "";
    els.modalError.classList.add("hidden");
    els.editModal.classList.remove("hidden");
  }

  function closeEditModal() {
    editingTarget = null;
    els.editModal.classList.add("hidden");
  }

  async function render() {
    const [globalSettings, allRuleSets] = await Promise.all([
      storage.getGlobalSettings(),
      storage.getAllSiteRuleSets()
    ]);

    els.globalPauseCheckbox.checked = !globalSettings.isPaused;
    els.globalPauseText.textContent = globalSettings.isPaused ? "Đang tạm dừng" : "Đang hoạt động";

    const query = els.searchInput.value.trim().toLowerCase();
    const siteList = Object.values(allRuleSets).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    let totalRules = 0;
    const filteredSites = [];

    for (const siteSet of siteList) {
      totalRules += siteSet.rules.length;
      if (!query) {
        filteredSites.push(siteSet);
        continue;
      }
      const patternMatches = siteSet.pattern.toLowerCase().includes(query);
      const matchingRules = siteSet.rules.filter(
        (r) =>
          (r.name && r.name.toLowerCase().includes(query)) ||
          (r.selector && r.selector.toLowerCase().includes(query)) ||
          (r.customCss && r.customCss.toLowerCase().includes(query))
      );
      if (patternMatches) {
        filteredSites.push(siteSet);
      } else if (matchingRules.length > 0) {
        filteredSites.push({ ...siteSet, rules: matchingRules });
      }
    }

    els.statsLabel.textContent = `${siteList.length} trang • ${totalRules} quy tắc`;
    els.sitesContainer.innerHTML = "";
    els.emptyState.classList.toggle("hidden", siteList.length > 0);

    for (const siteSet of filteredSites) {
      const card = document.createElement("section");
      card.className = "site-card" + (siteSet.enabled === false ? " disabled" : "");

      const header = document.createElement("div");
      header.className = "site-header";

      const titleGroup = document.createElement("div");
      titleGroup.className = "site-title-group";

      const badge = document.createElement("span");
      badge.className = "scope-badge" + (siteSet.scopeType === "exact_url" ? " url" : "");
      badge.textContent = siteSet.scopeType === "exact_url" ? "URL cụ thể" : "Tên miền";

      const pattern = document.createElement("span");
      pattern.className = "site-pattern mono";
      pattern.textContent = siteSet.pattern;

      titleGroup.appendChild(badge);
      titleGroup.appendChild(pattern);

      const actions = document.createElement("div");
      actions.className = "site-actions";

      const siteToggleLabel = document.createElement("label");
      siteToggleLabel.className = "checkbox-inline";
      const siteToggle = document.createElement("input");
      siteToggle.type = "checkbox";
      siteToggle.checked = siteSet.enabled !== false;
      siteToggle.addEventListener("change", async () => {
        await storage.saveSiteRuleSet({ ...siteSet, enabled: siteToggle.checked });
        await render();
      });
      siteToggleLabel.appendChild(siteToggle);
      siteToggleLabel.appendChild(document.createTextNode("Bật trang"));

      const delSiteBtn = document.createElement("button");
      delSiteBtn.className = "btn-sm danger";
      delSiteBtn.textContent = "Xóa trang";
      delSiteBtn.addEventListener("click", async () => {
        await storage.deleteSiteRuleSet(siteSet.id);
        await render();
        showToast(`Đã xóa toàn bộ quy tắc của ${siteSet.pattern}.`);
      });

      actions.appendChild(siteToggleLabel);
      actions.appendChild(delSiteBtn);

      header.appendChild(titleGroup);
      header.appendChild(actions);

      const table = document.createElement("table");
      table.className = "rule-table";
      const tbody = document.createElement("tbody");

      for (const rule of siteSet.rules) {
        const tr = document.createElement("tr");

        const tdToggle = document.createElement("td");
        tdToggle.style.width = "40px";
        const ruleToggle = document.createElement("input");
        ruleToggle.type = "checkbox";
        ruleToggle.checked = rule.enabled !== false;
        ruleToggle.addEventListener("change", async () => {
          const all = await storage.getAllSiteRuleSets();
          const current = all[siteSet.id];
          if (!current) return;
          const nextRules = current.rules.map((r) =>
            r.id === rule.id ? { ...r, enabled: ruleToggle.checked, updatedAt: Date.now() } : r
          );
          await storage.saveSiteRuleSet({ ...current, rules: nextRules });
          await render();
        });
        tdToggle.appendChild(ruleToggle);

        const tdInfo = document.createElement("td");
        tdInfo.style.width = "32%";
        const nameDiv = document.createElement("div");
        nameDiv.style.fontWeight = "600";
        nameDiv.textContent = rule.name || "(Không tên)";
        const selDiv = document.createElement("div");
        selDiv.className = "mono";
        selDiv.style.fontSize = "12px";
        selDiv.style.color = "#475569";
        selDiv.textContent = rule.selector || "(CSS toàn trang)";
        tdInfo.appendChild(nameDiv);
        tdInfo.appendChild(selDiv);

        const tdCss = document.createElement("td");
        const pre = document.createElement("pre");
        pre.className = "css-preview mono";
        pre.textContent = cssCompiler.compileRule({ ...rule, enabled: true }) || "(Trống)";
        tdCss.appendChild(pre);

        const tdActions = document.createElement("td");
        tdActions.style.width = "120px";
        tdActions.style.textAlign = "right";
        const editBtn = document.createElement("button");
        editBtn.className = "btn-sm";
        editBtn.textContent = "Sửa";
        editBtn.style.marginRight = "6px";
        editBtn.addEventListener("click", () => openEditModal(siteSet, rule));

        const delBtn = document.createElement("button");
        delBtn.className = "btn-sm danger";
        delBtn.textContent = "Xóa";
        delBtn.addEventListener("click", async () => {
          const all = await storage.getAllSiteRuleSets();
          const current = all[siteSet.id];
          if (!current) return;
          const nextRules = current.rules.filter((r) => r.id !== rule.id);
          await storage.saveSiteRuleSet({ ...current, rules: nextRules });
          await render();
        });

        tdActions.appendChild(editBtn);
        tdActions.appendChild(delBtn);

        tr.appendChild(tdToggle);
        tr.appendChild(tdInfo);
        tr.appendChild(tdCss);
        tr.appendChild(tdActions);
        tbody.appendChild(tr);
      }

      table.appendChild(tbody);
      card.appendChild(header);
      card.appendChild(table);
      els.sitesContainer.appendChild(card);
    }
  }

  function bindEvents() {
    els.globalPauseCheckbox.addEventListener("change", async () => {
      const isPaused = !els.globalPauseCheckbox.checked;
      await storage.saveGlobalSettings({ isPaused });
      await render();
    });

    els.searchInput.addEventListener("input", render);

    els.exportBtn.addEventListener("click", async () => {
      const backup = await storage.exportBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `css-override-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Đã xuất tệp sao lưu JSON.");
    });

    els.importBtn.addEventListener("click", () => els.importFileInput.click());

    els.importFileInput.addEventListener("change", async () => {
      const file = els.importFileInput.files && els.importFileInput.files[0];
      els.importFileInput.value = "";
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const result = await storage.importBackup(parsed, "merge");
        await render();
        showToast(`Đã nhập thành công ${result.siteCount} trang (${result.ruleCount} quy tắc).`);
      } catch (err) {
        showToast(err && err.message ? err.message : "Tệp JSON không hợp lệ.", true);
      }
    });

    els.modalBackdrop.addEventListener("click", closeEditModal);
    els.closeModalBtn.addEventListener("click", closeEditModal);
    els.cancelModalBtn.addEventListener("click", closeEditModal);

    els.saveModalBtn.addEventListener("click", async () => {
      if (!editingTarget) return;
      const selector = els.editSelector.value.trim();
      const customCss = els.editCustomCss.value;

      const selValid = cssCompiler.validateSelector(selector);
      if (!selValid.valid) {
        els.modalError.textContent = selValid.error;
        els.modalError.classList.remove("hidden");
        return;
      }
      const cssValid = cssCompiler.validateCssSnippet(customCss, Boolean(selector));
      if (!cssValid.valid) {
        els.modalError.textContent = cssValid.error;
        els.modalError.classList.remove("hidden");
        return;
      }

      const all = await storage.getAllSiteRuleSets();
      const current = all[editingTarget.siteSet.id];
      if (!current) {
        closeEditModal();
        return;
      }

      const nextRules = current.rules.map((r) =>
        r.id === editingTarget.rule.id
          ? {
              ...r,
              name: els.editName.value.trim(),
              selector,
              important: els.editImportant.checked,
              customCss,
              updatedAt: Date.now()
            }
          : r
      );

      await storage.saveSiteRuleSet({ ...current, rules: nextRules });
      closeEditModal();
      await render();
      showToast("Đã cập nhật quy tắc CSS.");
    });

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === "local" && (changes.siteRuleSets || changes.globalSettings)) {
        render();
      }
    });
  }

  bindEvents();
  render();
})();
