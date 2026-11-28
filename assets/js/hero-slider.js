/* ==========================================================================
   Hero-слайдер.
   - Автопрокрутка привязана к анимации сегмента-индикатора (animationend).
   - Пауза: вкладка скрыта, экран вне видимости, фокус/наведение на управлении.
   - Любое действие пользователя (кнопка, сегмент, свайп, стрелки) останавливает
     автопрокрутку окончательно — это и есть механизм остановки (WCAG 2.2.2).
   - prefers-reduced-motion: без автопрокрутки и без приближения кадра.
   ========================================================================== */
(() => {
  const root = document.querySelector("[data-hero-slider]");
  if (!root) return;

  const slides = [...root.querySelectorAll(".hero__slide")];
  const dots = [...root.querySelectorAll(".hero__dot")];
  const count = root.querySelector(".hero__count");
  const caption = root.querySelector(".hero__caption");
  const status = root.querySelector(".hero__row1-title");
  const controls = [root.querySelector(".hero__progress"), root.querySelector(".hero__row2-button")].filter(Boolean);
  if (slides.length < 2) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pad = (n) => String(n).padStart(2, "0");
  const total = slides.length;

  let index = 0;
  let autoplay = !reduced.matches;
  const pauses = new Set();

  function setStatic() {
    autoplay = false;
    root.classList.add("is-static");
    status.setAttribute("aria-live", "polite");
  }

  function syncPaused() {
    root.classList.toggle("is-paused", pauses.size > 0);
  }

  function pause(reason, on) {
    if (on) pauses.add(reason);
    else pauses.delete(reason);
    syncPaused();
  }

  function restartFill(dot) {
    // перезапуск CSS-анимации сегмента
    dot.classList.remove("is-active");
    void dot.offsetWidth;
    dot.classList.add("is-active");
  }

  function go(next, byUser = false) {
    if (byUser) setStatic();
    const target = (next + total) % total;
    if (target === index && !byUser) return;
    index = target;

    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle("is-active", active);
      slide.toggleAttribute("aria-hidden", !active);
      if (active) {
        const img = slide.querySelector("img");
        if (img && img.loading === "lazy") img.loading = "eager";
      }
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("is-done", i < index);
      dot.classList.remove("is-active");
      dot.toggleAttribute("aria-current", i === index);
    });
    restartFill(dots[index]);

    count.textContent = `${pad(index + 1)} / ${pad(total)}`;
    caption.classList.add("is-changing");
    window.setTimeout(() => {
      caption.textContent = slides[index].dataset.caption || "";
      caption.classList.remove("is-changing");
    }, reduced.matches ? 0 : 200);

    // подгрузить следующий кадр заранее
    const upcoming = slides[(index + 1) % total].querySelector("img");
    if (upcoming && upcoming.loading === "lazy") upcoming.loading = "eager";
  }

  /* --- Автопрокрутка по окончании заполнения сегмента --- */
  root.addEventListener("animationend", (e) => {
    if (!e.target.classList.contains("hero__dot-fill")) return;
    if (!autoplay || pauses.size) return;
    go(index + 1);
  });

  /* --- Управление --- */
  dots.forEach((dot, i) => dot.addEventListener("click", () => go(i, true)));
  root.querySelector("[data-hero-prev]")?.addEventListener("click", () => go(index - 1, true));
  root.querySelector("[data-hero-next]")?.addEventListener("click", () => go(index + 1, true));

  root.addEventListener("keydown", (e) => {
    if (!controls.some((c) => c.contains(e.target))) return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1, true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1, true); }
  });

  /* --- Свайп (касание и перо) --- */
  let startX = 0;
  let startY = 0;
  let tracking = false;
  root.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    tracking = true;
    startX = e.clientX;
    startY = e.clientY;
  });
  root.addEventListener("pointerup", (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      go(index + (dx < 0 ? 1 : -1), true);
    }
  });
  root.addEventListener("pointercancel", () => { tracking = false; });

  /* --- Паузы --- */
  controls.forEach((c) => {
    c.addEventListener("pointerenter", () => pause("hover", true));
    c.addEventListener("pointerleave", () => pause("hover", false));
    c.addEventListener("focusin", () => pause("focus", true));
    c.addEventListener("focusout", (e) => {
      if (!c.contains(e.relatedTarget)) pause("focus", false);
    });
  });

  document.addEventListener("visibilitychange", () => pause("hidden", document.hidden));

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => pause("offscreen", !entry.isIntersecting), {
      threshold: 0.25,
    }).observe(root);
  }

  /* --- Reduced motion (в том числе переключение «на лету») --- */
  if (!autoplay) setStatic();
  reduced.addEventListener("change", (e) => {
    if (e.matches) setStatic();
  });
})();
