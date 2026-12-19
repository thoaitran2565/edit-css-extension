(function (root) {
  "use strict";

  const ns = (root.CssOverride = root.CssOverride || {});

  const PICKER_HOST_ID = "css-override-ext-picker-host";

  let isActive = false;
  let hostEl = null;
  let highlightBox = null;
  let tooltipEl = null;
  let lastHovered = null;
  let onPickedCallback = null;
  let onCancelCallback = null;

  function ensureOverlay() {
    if (hostEl && document.documentElement.contains(hostEl)) {
      return;
    }

    hostEl = document.createElement("div");
    hostEl.id = PICKER_HOST_ID;
    hostEl.style.cssText =
      "position:fixed;top:0;left:0;width:0;height:0;z-index:2147483647;pointer-events:none;";

    const shadow = hostEl.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = `
      .box {
        position: fixed;
        pointer-events: none;
        border: 2px solid #2563eb;
        background: rgba(37, 99, 235, 0.14);
        border-radius: 3px;
        box-sizing: border-box;
        transition: top 40ms ease, left 40ms ease, width 40ms ease, height 40ms ease;
        display: none;
      }
      .tooltip {
        position: fixed;
        pointer-events: none;
        background: #0f172a;
        color: #f8fafc;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 11px;
        line-height: 1.3;
        padding: 4px 8px;
        border-radius: 4px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28);
        white-space: nowrap;
        max-width: 340px;
        overflow: hidden;
        text-overflow: ellipsis;
        display: none;
      }
      .banner {
        position: fixed;
        top: 10px;
        left: 50%;
        transform: translateX(-50%);
        pointer-events: none;
        background: #0f172a;
        color: #ffffff;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 12px;
        font-weight: 500;
        padding: 6px 12px;
        border-radius: 999px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(255, 255, 255, 0.15);
      }
    `;

    highlightBox = document.createElement("div");
    highlightBox.className = "box";

    tooltipEl = document.createElement("div");
    tooltipEl.className = "tooltip";

    const banner = document.createElement("div");
    banner.className = "banner";
    banner.textContent = "Nhấp vào phần tử để chỉnh CSS • Nhấn Esc để hủy";

    shadow.appendChild(style);
    shadow.appendChild(highlightBox);
    shadow.appendChild(tooltipEl);
    shadow.appendChild(banner);

    (document.body || document.documentElement).appendChild(hostEl);
  }

  function removeOverlay() {
    if (hostEl && hostEl.parentNode) {
      hostEl.parentNode.removeChild(hostEl);
    }
    hostEl = null;
    highlightBox = null;
    tooltipEl = null;
    lastHovered = null;
  }

  function updateHighlight(target) {
    if (!highlightBox || !tooltipEl || !target || target === hostEl) {
      return;
    }
    const rect = target.getBoundingClientRect();
    highlightBox.style.display = "block";
    highlightBox.style.top = rect.top + "px";
    highlightBox.style.left = rect.left + "px";
    highlightBox.style.width = rect.width + "px";
    highlightBox.style.height = rect.height + "px";

    const selector = ns.selectorGenerator.generateSelector(target);
    const dims = `${Math.round(rect.width)}×${Math.round(rect.height)}`;
    tooltipEl.textContent = `${selector} (${dims})`;
    tooltipEl.style.display = "block";

    const tooltipTop = rect.top > 34 ? rect.top - 28 : Math.min(window.innerHeight - 30, rect.bottom + 6);
    const tooltipLeft = Math.max(6, Math.min(window.innerWidth - 346, rect.left));
    tooltipEl.style.top = tooltipTop + "px";
    tooltipEl.style.left = tooltipLeft + "px";
  }

  function handleMouseMove(e) {
    if (!isActive) return;
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (!target || target === hostEl || (hostEl && hostEl.contains(target))) {
      return;
    }
    if (target !== lastHovered) {
      lastHovered = target;
      updateHighlight(target);
    }
  }

  function handleClick(e) {
    if (!isActive) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    const target = document.elementFromPoint(e.clientX, e.clientY) || lastHovered;
    stop();

    if (target && target !== hostEl && onPickedCallback) {
      onPickedCallback(target);
    }
  }

  function handleKeyDown(e) {
    if (!isActive) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      stop();
      if (onCancelCallback) {
        onCancelCallback();
      }
    }
  }

  function start(callbacks = {}) {
    if (isActive) {
      return;
    }
    onPickedCallback = callbacks.onPicked || null;
    onCancelCallback = callbacks.onCancel || null;
    isActive = true;
    ensureOverlay();
    document.addEventListener("mousemove", handleMouseMove, true);
    document.addEventListener("click", handleClick, true);
    document.addEventListener("keydown", handleKeyDown, true);
  }

  function stop() {
    if (!isActive) {
      return;
    }
    isActive = false;
    document.removeEventListener("mousemove", handleMouseMove, true);
    document.removeEventListener("click", handleClick, true);
    document.removeEventListener("keydown", handleKeyDown, true);
    removeOverlay();
  }

  ns.picker = {
    start,
    stop,
    isActive: () => isActive
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
