(function () {

  const nav = document.getElementById("global-nav");

  if (!nav) return;



  const links = nav.querySelectorAll(".global-nav-link");

  const navLogo = document.getElementById("nav-logo-img");

  const navToggle = document.getElementById("nav-toggle");

  const navLinksEl = document.getElementById("global-nav-links");

  if (navToggle && navLinksEl) {

    navToggle.addEventListener("click", function () {

      const isOpen = navLinksEl.classList.toggle("is-open");

      navToggle.classList.toggle("is-active", isOpen);

      navToggle.setAttribute("aria-expanded", String(isOpen));

      document.body.classList.toggle("nav-open", isOpen);

    });

    navLinksEl.querySelectorAll("a").forEach(function (link) {

      link.addEventListener("click", function () {

        navLinksEl.classList.remove("is-open");

        navToggle.classList.remove("is-active");

        navToggle.setAttribute("aria-expanded", "false");

        document.body.classList.remove("nav-open");

      });

    });

    window.addEventListener("resize", function () {

      if (window.innerWidth > 640) {

        navLinksEl.classList.remove("is-open");

        navToggle.classList.remove("is-active");

        navToggle.setAttribute("aria-expanded", "false");

        document.body.classList.remove("nav-open");

      }

    });

  }

  const page = document.body.getAttribute("data-page");

  const isHome = !page;

  const lightSections = document.querySelectorAll(".section--light");



  const sections = isHome

    ? [

        { id: "home", el: document.getElementById("home") },

        { id: "systems", el: document.getElementById("systems") },

        { id: "update", el: document.getElementById("update") },

        { id: "contact", el: document.getElementById("contact") },

      ]

    : [];



  function updateNavTheme() {

    const navBottom = nav.getBoundingClientRect().bottom;

    let isLight = false;



    lightSections.forEach(function (el) {

      const r = el.getBoundingClientRect();

      if (r.top < navBottom - 8 && r.bottom > navBottom + 24) isLight = true;

    });



    nav.classList.toggle("is-light", isLight);



    if (navLogo) {

      const dark = navLogo.dataset.logoDark || "Public/logo.png";

      const light = navLogo.dataset.logoLight || "Public/greyscale.png";

      navLogo.src = isLight ? light : dark;

    }

  }



  function updateActiveSection() {

    if (!isHome) return;



    const navBottom = nav.getBoundingClientRect().bottom;

    let current = "home";



    sections.forEach(function (s) {

      if (s.el && s.el.getBoundingClientRect().top <= navBottom + 80) {

        current = s.id;

      }

    });



    links.forEach(function (link) {

      const href = link.getAttribute("href") || "";

      const target = href.replace(/^[^#]*#/, "");

      const isExternal = href.includes(".html");

      link.classList.toggle("is-active", !isExternal && target === current);

    });

  }



  function update() {

    updateNavTheme();

    updateActiveSection();

  }



  window.addEventListener("scroll", update, { passive: true });

  window.addEventListener("resize", update);

  update();

})();

(function () {

  if (window.matchMedia("(pointer: coarse)").matches) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ease = 0.12;

  let current = window.scrollY;

  let target = window.scrollY;

  let ticking = false;

  function maxScroll() {

    return document.documentElement.scrollHeight - window.innerHeight;

  }

  function raf() {

    current += (target - current) * ease;

    if (Math.abs(target - current) < 0.5) {

      current = target;

      window.scrollTo({ top: current, left: 0, behavior: "instant" });

      ticking = false;

      return;

    }

    window.scrollTo({ top: current, left: 0, behavior: "instant" });

    requestAnimationFrame(raf);

  }

  window.addEventListener("wheel", function (e) {

    if (!ticking) {

      current = window.scrollY;

      target = current;

    }

    target = Math.max(0, Math.min(maxScroll(), target + e.deltaY));

    if (!ticking) {

      ticking = true;

      requestAnimationFrame(raf);

    }

    e.preventDefault();

  }, { passive: false });

})();

