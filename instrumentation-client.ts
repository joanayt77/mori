if (
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).has("__skarmyDesign")
) {
  // Target the parent's specific origin, never "*", so selection data (which
  // carries outerHTML) can't leak to an unexpected origin if this frame is
  // ever navigated away. The parent passes its origin via __skarmyOrigin;
  // fall back to the referrer's origin, and only to "*" if neither resolves
  // (never worse than before).
  const parentOrigin = (() => {
    const declared = new URLSearchParams(window.location.search).get("__skarmyOrigin");
    if (declared) {
      try {
        return new URL(declared).origin;
      } catch (_) {}
    }
    if (document.referrer) {
      try {
        return new URL(document.referrer).origin;
      } catch (_) {}
    }
    return "*";
  })();

  const post = (type, el, extra) => {
    const rect = el.getBoundingClientRect();
    window.parent.postMessage(
      {
        type,
        source: el.dataset.source,
        rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
        ...extra,
      },
      parentOrigin,
    );
  };

  window.addEventListener("mousemove", (event) => {
    const el = event.target instanceof Element ? event.target.closest("[data-source]") : null;
    if (el) post("skarmy:hover", el);
  });

  window.addEventListener(
    "click",
    (event) => {
      const el = event.target instanceof Element ? event.target.closest("[data-source]") : null;
      if (!el) return;
      event.preventDefault();
      event.stopPropagation();
      // Shift/Meta (⌘/Ctrl) = add to the current selection set rather than
      // replace it — the parent reads this to accumulate multi-select.
      post("skarmy:select", el, {
        outerHTML: el.outerHTML,
        additive: event.shiftKey || event.metaKey || event.ctrlKey,
      });
    },
    { capture: true },
  );
}
