/* =============================================================================
   Health Professionals Portal Uganda — shared interactions
   ========================================================================== */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  /* ---- Theme toggle (persisted) ------------------------------------------ */
  var THEME_KEY = "ehealth-theme";
  function applyTheme(t) {
    if (t === "dark" || t === "light") {
      document.documentElement.setAttribute("data-theme", t);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }
  try { applyTheme(localStorage.getItem(THEME_KEY)); } catch (e) {}

  function currentTheme() {
    var attr = document.documentElement.getAttribute("data-theme");
    if (attr) return attr;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-theme-toggle]");
    if (!t) return;
    var next = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (err) {}
  });

  /* ---- Sticky nav scroll state ------------------------------------------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---- Help dropdown (click + keyboard) ---------------------------------- */
  document.querySelectorAll(".nav-dropdown").forEach(function (dd) {
    var toggle = dd.querySelector(".nav-dropdown__toggle");
    if (!toggle) return;
    toggle.addEventListener("click", function (e) {
      e.preventDefault();
      var open = dd.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("click", function (e) {
    document.querySelectorAll(".nav-dropdown.is-open").forEach(function (dd) {
      if (!dd.contains(e.target)) {
        dd.classList.remove("is-open");
        var t = dd.querySelector(".nav-dropdown__toggle");
        if (t) t.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* ---- Mobile drawer (with focus trap) ----------------------------------- */
  var drawer = document.querySelector(".nav-drawer");
  var backdrop = document.querySelector(".nav-backdrop");
  var openBtn = document.querySelector(".nav-toggle");
  var closeBtn = drawer ? drawer.querySelector(".drawer-close") : null;
  var lastFocused = null;

  function focusables() {
    return drawer.querySelectorAll('a[href],button:not([disabled]),input,select,[tabindex]:not([tabindex="-1"])');
  }
  function openDrawer() {
    if (!drawer) return;
    lastFocused = document.activeElement;
    drawer.classList.add("is-open");
    if (backdrop) backdrop.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    if (openBtn) openBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    var f = focusables(); if (f.length) f[0].focus();
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    if (backdrop) backdrop.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    if (openBtn) openBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }
  if (openBtn) openBtn.addEventListener("click", openDrawer);
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (backdrop) backdrop.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", function (e) {
    if (!drawer || !drawer.classList.contains("is-open")) return;
    if (e.key === "Escape") closeDrawer();
    if (e.key === "Tab") {
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Drawer sub-menu (Help) accordion
  document.querySelectorAll("[data-drawer-sub-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-drawer-sub-toggle");
      var sub = document.getElementById(id);
      if (sub) {
        var open = sub.toggleAttribute("hidden") === false;
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      }
    });
  });

  /* ---- Tabs (generic [data-tabset] / [data-tabpanel]) -------------------- */
  document.querySelectorAll("[data-tabset]").forEach(function (set) {
    var scope = set.closest("[data-tabscope]") || document;
    set.querySelectorAll("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-tab");
        set.querySelectorAll("[data-tab]").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        scope.querySelectorAll("[data-tabpanel]").forEach(function (p) {
          p.toggleAttribute("hidden", p.getAttribute("data-tabpanel") !== key);
        });
      });
    });
  });

  /* ---- Count-up on first view -------------------------------------------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        var target = parseFloat(el.getAttribute("data-count"));
        if (reduceMotion) { el.textContent = target.toLocaleString(); return; }
        var dur = 1300, start = performance.now();
        function tick(now) {
          var p = Math.min((now - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString();
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { io.observe(c); });
  }

  /* ---- Password show/hide ------------------------------------------------ */
  document.querySelectorAll(".password-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var input = btn.parentElement.querySelector("input");
      if (!input) return;
      var show = input.type === "password";
      input.type = show ? "text" : "password";
      var icon = btn.querySelector("i");
      if (icon) icon.className = show ? "bi bi-eye-slash" : "bi bi-eye";
    });
  });

  /* ---- App sidebar (mobile off-canvas) ----------------------------------- */
  var appSidebar = document.querySelector(".app-sidebar");
  var appBurger = document.querySelector(".app-burger");
  var appBackdrop = document.querySelector(".app-backdrop");
  function toggleAppSidebar(open) {
    if (!appSidebar) return;
    appSidebar.classList.toggle("is-open", open);
    if (appBackdrop) appBackdrop.classList.toggle("is-open", open);
    if (appBurger) appBurger.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (appBurger) appBurger.addEventListener("click", function () { toggleAppSidebar(!appSidebar.classList.contains("is-open")); });
  if (appBackdrop) appBackdrop.addEventListener("click", function () { toggleAppSidebar(false); });

  /* ---- Accordion ([data-accordion]) -------------------------------------- */
  document.querySelectorAll("[data-accordion] .acc-trigger").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".acc-item");
      var panel = item.querySelector(".acc-panel");
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      item.classList.toggle("is-open", !open);
      if (panel) panel.hidden = open;
    });
  });

  /* ---- AOS init (if present) --------------------------------------------- */
  function revealAll() {
    document.querySelectorAll("[data-aos]").forEach(function (el) {
      el.classList.add("aos-animate");
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }
  if (window.AOS) {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { revealAll(); }
    else { window.AOS.init({ duration: 650, easing: "ease-out", once: true, offset: 60 }); }
  } else {
    // AOS failed to load — never leave content hidden
    revealAll();
  }
})();
