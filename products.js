(function () {
  const section = document.querySelector(".products-scroll");
  const sticky = document.querySelector(".products-sticky");
  const cards = document.querySelectorAll(".product-card");

  if (!section || !sticky || !cards.length) return;

  const INTRO = 0.06;   // brief all-collapsed intro
  const OPEN  = 0.55;   // fraction of each card's segment used to open (rest is a gap before the next)

  let ticking = false;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  // smooth ease in-out
  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  // Each card opens across its slice of the scroll and then STAYS open.
  // Because expand is a pure function of scroll progress, scrolling back up
  // reverses it: the card collapses again and the details disappear.
  function getExpand(progress, index, total) {
    const usable  = 1 - INTRO;
    const segment = usable / total;
    const start   = INTRO + index * segment;
    const openEnd = start + segment * OPEN;

    if (progress <= start)   return 0;
    if (progress >= openEnd) return 1;   // opened on the way down — stays open
    return ease(clamp((progress - start) / (segment * OPEN), 0, 1));
  }

  function measureHeights() {
    // Use content-based height: measure the tallest extra content block
    let maxH = 0;
    cards.forEach(card => {
      const extra = card.querySelector(".product-extra-text");
      if (extra) {
        // Temporarily make it visible to measure
        const prev = extra.parentElement.style.height;
        extra.parentElement.style.height = "auto";
        const h = extra.scrollHeight;
        extra.parentElement.style.height = prev;
        maxH = Math.max(maxH, h);
      }
    });
    const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const collapsed = parseFloat(getComputedStyle(sticky).getPropertyValue("--collapsed-h")) * rootPx;
    const header = sticky.querySelector(".products-header");
    const headerH = header ? header.offsetHeight : 0;
    const listH = sticky.clientHeight - headerH;
    const expanded = Math.min(
      collapsed + maxH + rootPx * 1.5,
      listH - (cards.length - 1) * collapsed
    );
    sticky.style.setProperty("--expanded-h", `${Math.max(expanded, collapsed * 1.5).toFixed(1)}px`);
  }

  function update() {
    const scrollable = section.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;

    const rect     = section.getBoundingClientRect();
    const scrolled = clamp(-rect.top, 0, scrollable);
    const progress = scrolled / scrollable;

    cards.forEach((card, i) => {
      const expand = getExpand(progress, i, cards.length);
      card.style.setProperty("--expand", expand.toFixed(4));
      card.dataset.state = expand > 0.5 ? "open" : "closed";
    });

    ticking = false;
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }

  // Clicking anywhere on a card opens its own page.
  cards.forEach(card => {
    const href = card.getAttribute("data-href");
    if (!href) return;
    card.addEventListener("click", (e) => {
      // let real links (e.g. the arrow) behave normally
      if (e.target.closest("a")) return;
      window.location.href = href;
    });
  });

  measureHeights();
  update();

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { measureHeights(); update(); });
})();
