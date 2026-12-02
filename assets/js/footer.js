/* ==========================================================================
   Предфутер-аккордеон «Обсудим ваш проект?», имя файла, кнопка «наверх».
   ========================================================================== */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Корень сайта — от адреса этого скрипта (assets/js/footer.js), работает и на 404
  const siteRoot = new URL("../../", document.currentScript ? document.currentScript.src : location.href);
  const acc = document.querySelector("[data-cta-acc]");

  if (acc) {
    const head = acc.querySelector(".cta-acc__head");
    const body = acc.querySelector(".cta-acc__body");

    const setOpen = (open, focus = false) => {
      acc.classList.toggle("is-open", open);
      head.setAttribute("aria-expanded", String(open));
      body.hidden = !open;
      if (open && focus) body.querySelector("input")?.focus({ preventScroll: true });
    };

    head.addEventListener("click", () => setOpen(!acc.classList.contains("is-open")));

    // Ссылки на #zayavka раскрывают форму
    const openFromHash = () => {
      if (location.hash === "#zayavka") {
        setOpen(true, true);
        (acc.closest("section") || acc).scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth", block: "start" });
      }
    };
    window.addEventListener("hashchange", openFromHash);
    document.querySelectorAll('a[href="#zayavka"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        history.replaceState(null, "", "#zayavka");
        openFromHash();
      })
    );
    openFromHash();

    // Имя прикреплённого файла
    const file = acc.querySelector('input[type="file"]');
    const fileName = acc.querySelector(".cta-form__file-name");
    file?.addEventListener("change", () => {
      fileName.textContent = file.files[0] ? file.files[0].name : "";
    });
  }

  // Страница «Вопросы»: аккордеон, пункты открываются независимо
  document.querySelectorAll("[data-faq-item]").forEach((item) => {
    const head = item.querySelector(".faq-item__head");
    const body = item.querySelector(".faq-item__body");
    head.addEventListener("click", () => {
      const open = !item.classList.contains("is-open");
      item.classList.toggle("is-open", open);
      head.setAttribute("aria-expanded", String(open));
      body.hidden = !open;
    });
  });

  // Страницы услуг: строка «Назад / название» появляется, когда H1 ушёл вверх
  const subnav = document.querySelector("[data-subnav]");
  const pageTitle = document.querySelector(".page-top__title");
  if (subnav && pageTitle && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      const passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      subnav.classList.toggle("is-visible", passed);
      subnav.toggleAttribute("inert", !passed);
    }).observe(pageTitle);
    subnav.toggleAttribute("inert", true);
  }

  // Уведомление о cookie: показывается, пока посетитель не нажал «Принять»
  const COOKIE_KEY = "rk-cookie-ok";
  let accepted = false;
  try { accepted = localStorage.getItem(COOKIE_KEY) === "1"; } catch (e) { accepted = false; }
  if (!accepted) {
    const box = document.createElement("div");
    box.className = "cookie";
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", "Уведомление об использовании cookie");
    const policy = new URL("politika-konfidencialnosti.html", siteRoot).href;
    box.innerHTML =
      '<p class="cookie__text">Мы используем файлы cookie, чтобы сайт работал корректно. ' +
      'Подробнее — в&nbsp;<a href="' + policy + '">Политике конфиденциальности</a>.</p>' +
      '<button class="cookie__btn" type="button">Принять</button>';
    document.body.appendChild(box);
    requestAnimationFrame(() => setTimeout(() => box.classList.add("is-visible"), reduced.matches ? 0 : 600));
    box.querySelector(".cookie__btn").addEventListener("click", () => {
      try { localStorage.setItem(COOKIE_KEY, "1"); } catch (e) { /* приватный режим */ }
      box.classList.remove("is-visible");
      setTimeout(() => box.remove(), reduced.matches ? 0 : 300);
    });
  }

  // Наверх
  document.querySelectorAll("[data-scroll-top]").forEach((btn) =>
    btn.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: reduced.matches ? "auto" : "smooth" })
    )
  );
})();
