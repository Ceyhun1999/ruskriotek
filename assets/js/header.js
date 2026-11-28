/* ==========================================================================
   Header: всегда зафиксирован; смена темы по секции, выпадающие меню,
   мобильное меню. Без зависимостей.
   ========================================================================== */
(() => {
  const header = document.querySelector("[data-header]");
  if (!header) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = window.matchMedia("(min-width: 1024px)");
  let ticking = false;
  let menuOpen = false;

  /* --- Тема шапки: светлая/тёмная по секции под ней --- */
  const themed = [...document.querySelectorAll("[data-header-theme]")];

  // Только чтение: какая секция под серединой шапки
  function readTheme() {
    const probe = parseFloat(getComputedStyle(header).top) + header.offsetHeight / 2;
    for (const section of themed) {
      const r = section.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) return section.dataset.headerTheme;
    }
    return "light"; // фон страницы светлый по умолчанию
  }

  function updateTheme(theme = readTheme()) {
    if (header.dataset.theme !== theme) header.dataset.theme = theme;
  }

  // После начала прокрутки кнопка «Контакты» становится красной
  const SCROLLED = 50;
  function updateScrolled() {
    header.classList.toggle("is-scrolled", window.scrollY > SCROLLED);
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateTheme();
      updateScrolled();
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateTheme();
  updateScrolled();

  /* --- Выпадающие меню (клик и клавиатура; наведение — в CSS) --- */
  const dropdowns = [...header.querySelectorAll("[data-dropdown]")];

  function setDropdown(dd, open) {
    dd.classList.toggle("is-open", open);
    dd.querySelector("button").setAttribute("aria-expanded", String(open));
  }

  function closeDropdowns(except) {
    dropdowns.forEach((dd) => dd !== except && setDropdown(dd, false));
  }

  dropdowns.forEach((dd) => {
    const btn = dd.querySelector("button");
    btn.addEventListener("click", () => {
      const open = !dd.classList.contains("is-open");
      closeDropdowns(dd);
      setDropdown(dd, open);
    });
    dd.addEventListener("focusout", (e) => {
      if (!dd.contains(e.relatedTarget)) setDropdown(dd, false);
    });
    dd.addEventListener("mouseleave", () => {
      if (!dd.contains(document.activeElement)) setDropdown(dd, false);
    });
    dd.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && dd.classList.contains("is-open")) {
        setDropdown(dd, false);
        btn.focus();
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!header.contains(e.target)) closeDropdowns();
  });

  /* --- Мобильное меню --- */
  const menuBtn = header.querySelector(".header__btn-menu");
  const menu = document.getElementById("mobile-menu");
  const main = document.getElementById("main");

  function openMenu() {
    menuOpen = true;
    menu.hidden = false;
    menu.getBoundingClientRect(); // применить начальное состояние до перехода
    menu.classList.add("is-visible");
    menuBtn.setAttribute("aria-expanded", "true");
    header.classList.add("is-menu-open");
    if (main) main.inert = true;
    document.body.classList.add("is-locked");
    const first = menu.querySelector("button, a");
    if (first) first.focus({ preventScroll: true });
  }

  function closeMenu({ restoreFocus = true } = {}) {
    if (!menuOpen) return;
    menuOpen = false;
    menu.classList.remove("is-visible");
    menuBtn.setAttribute("aria-expanded", "false");
    header.classList.remove("is-menu-open");
    document.body.classList.remove("is-locked");
    if (main) main.inert = false;
    // Скрываем после завершения перехода (300 мс), без опоры на transitionend
    window.setTimeout(() => {
      if (!menuOpen) menu.hidden = true;
    }, reducedMotion.matches ? 0 : 320);
    if (restoreFocus) menuBtn.focus();
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", () => (menuOpen ? closeMenu() : openMenu()));

    menu.addEventListener("click", (e) => {
      const link = e.target.closest("a");
      if (link) closeMenu({ restoreFocus: false });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !menuOpen) return;
      closeMenu();
    });

    // Удерживаем фокус внутри открытого меню (шапка с кнопкой закрытия — тоже)
    document.addEventListener("focusin", (e) => {
      if (!menuOpen) return;
      if (!menu.contains(e.target) && !header.contains(e.target)) {
        menuBtn.focus();
      }
    });

    desktop.addEventListener("change", (e) => {
      if (e.matches) closeMenu({ restoreFocus: false });
    });

    // Аккордеоны
    menu.querySelectorAll(".menu__item_acc > button").forEach((btn) => {
      const list = document.getElementById(btn.getAttribute("aria-controls"));
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(open));
        if (open) {
          list.hidden = false;
          list.getBoundingClientRect();
          list.classList.add("is-visible");
        } else {
          list.classList.remove("is-visible");
          list.hidden = true;
        }
      });
    });
  }

  /* --- Кнопка «вниз» на первом экране --- */
  document.querySelectorAll("[data-scroll-next]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const section = btn.closest("section");
      const top = section ? section.getBoundingClientRect().bottom + window.scrollY : window.innerHeight;
      window.scrollTo({ top, behavior: reducedMotion.matches ? "auto" : "smooth" });
    });
  });
})();
