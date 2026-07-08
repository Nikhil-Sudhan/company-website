/* ─────────────────────────────────────────────────────
   motion.js — shared motion & continuity layer
   One easing language across every page:
   · page enter (hero choreography via body.is-loaded)
   · page exit (fade before internal navigation)
   · scroll reveals (auto-tagged, staggered)
   Respects prefers-reduced-motion throughout.
   ───────────────────────────────────────────────────── */
(function () {
  var docEl = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* gate all motion styles behind .js so no-JS visitors see everything */
  docEl.classList.add("js");

  /* ── page enter ── */
  function markLoaded() {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        document.body.classList.add("is-loaded");
      });
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", markLoaded);
  } else {
    markLoaded();
  }

  /* restore state when returning via back/forward cache */
  window.addEventListener("pageshow", function () {
    document.body.classList.remove("is-exiting");
    document.body.classList.add("is-loaded");
  });

  if (reduced) return; /* no exit fades, no scroll reveals */

  /* ── page exit: brief fade before internal navigation ── */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#") return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download")) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (/^(mailto:|tel:|javascript:)/i.test(href)) return;
    var url;
    try { url = new URL(a.href, window.location.href); } catch (err) { return; }
    if (url.origin !== window.location.origin) return;
    /* same-page hash navigation: let smooth scroll handle it */
    if (url.pathname === window.location.pathname && url.hash) return;

    e.preventDefault();
    document.body.classList.add("is-exiting");
    setTimeout(function () { window.location.href = a.href; }, 260);
  });

  /* ── scroll reveals ──
     Elements are tagged here (not in HTML) so markup stays clean and
     no-JS pages are untouched. Grouped selectors stagger per parent. */
  var singles = [
    ".brand-statement-name",
    ".products-header-title",
    ".mission-statement", ".mission-sub",
    ".cta-label", ".cta-heading", ".cta-sub", ".cta-actions",
    ".capabilities-head > *",
    ".about-section-head",
    ".about-background p",
    ".updates-head",
    ".systems-intro p",
    ".contact-form-embed", ".contact-aside",
    ".subpage-actions",
    ".product-page-desc p",
    ".product-section-title",
    ".product-visual", ".product-arch-summary",
    ".product-tech-header",
    ".product-sequence > *"
  ];
  var groups = [
    ".capability-card",
    ".about-statements .about-statement",
    ".about-value",
    ".about-roadmap-row",
    ".update-row",
    ".system-entry",
    ".product-card-block",
    ".product-metrics > div",
    ".product-specs-grid > div",
    ".product-use-cases article",
    ".site-footer-brand", ".site-footer-col"
  ];

  function tag(el, index) {
    if (el.hasAttribute("data-reveal")) return;
    el.setAttribute("data-reveal", "");
    if (index) el.style.setProperty("--reveal-i", Math.min(index, 6));
  }

  singles.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) { tag(el, 0); });
  });
  groups.forEach(function (sel) {
    var counters = new Map();
    document.querySelectorAll(sel).forEach(function (el) {
      var parent = el.parentElement || document.body;
      var i = counters.get(parent) || 0;
      counters.set(parent, i + 1);
      tag(el, i);
    });
  });

  function settle(el) {
    /* hand the element back to the stylesheet so hover transitions
       (cards, rows) work normally after the reveal finishes */
    el.removeAttribute("data-reveal");
    el.classList.remove("is-visible");
    el.style.removeProperty("--reveal-i");
  }

  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll("[data-reveal]").forEach(settle);
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      io.unobserve(el);
      el.classList.add("is-visible");
      var delay = parseFloat(el.style.getPropertyValue("--reveal-i") || 0) * 90;
      setTimeout(function () { settle(el); }, 1000 + delay);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });

  document.querySelectorAll("[data-reveal]").forEach(function (el) {
    io.observe(el);
  });
})();
