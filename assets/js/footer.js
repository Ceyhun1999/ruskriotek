/* ==========================================================================
   Предфутер-аккордеон «Обсудим ваш проект?», имя файла, кнопка «наверх».
   ========================================================================== */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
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

  // Наверх
  document.querySelectorAll("[data-scroll-top]").forEach((btn) =>
    btn.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: reduced.matches ? "auto" : "smooth" })
    )
  );
})();
