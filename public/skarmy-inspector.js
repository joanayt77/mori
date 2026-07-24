/* Skarmy design-mode inspector. Active only when URL has ?__skarmyDesign=1 */
(function () {
  try {
    var params = new URLSearchParams(window.location.search);
    if (params.get("__skarmyDesign") !== "1") return;
  } catch (e) {
    return;
  }

  function findTagged(target) {
    if (!target || !target.closest) return null;
    return target.closest("[data-source]");
  }

  document.addEventListener(
    "mousemove",
    function (ev) {
      var el = findTagged(ev.target);
      if (!el) return;
      window.parent.postMessage(
        {
          type: "skarmy:hover",
          source: el.dataset.source,
          rect: el.getBoundingClientRect().toJSON(),
        },
        "*"
      );
    },
    true
  );

  document.addEventListener(
    "click",
    function (ev) {
      var el = findTagged(ev.target);
      if (!el) return;
      ev.preventDefault();
      ev.stopPropagation();
      window.parent.postMessage(
        {
          type: "skarmy:select",
          source: el.dataset.source,
          rect: el.getBoundingClientRect().toJSON(),
          outerHTML: el.outerHTML,
        },
        "*"
      );
    },
    true
  );
})();
