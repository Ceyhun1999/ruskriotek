/* Лента блога: стрелки прокручивают на одну карточку, состояние кнопок
   следует за позицией прокрутки (свайп и колесо — нативные). */
/* Страница «Статьи»: фильтр по рубрикам */
(() => {
  const list = document.querySelector("[data-articles]");
  if (!list) return;
  const tabs = document.querySelectorAll(".articles__tab");
  const items = list.querySelectorAll(".articles__item");
  const status = document.querySelector("[data-articles-status]");

  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      const rubric = tab.dataset.rubric;
      tabs.forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
      let shown = 0;
      items.forEach((item) => {
        const show = !rubric || item.dataset.rubric === rubric;
        item.hidden = !show;
        if (show) shown += 1;
      });
      if (status) status.textContent = `Показано статей: ${shown}`;
    })
  );
})();

(() => {
  const track = document.querySelector("[data-blog-track]");
  if (!track) return;
  const prev = document.querySelector("[data-blog-prev]");
  const next = document.querySelector("[data-blog-next]");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const step = () => {
    const slide = track.querySelector(".blog__slide");
    return slide ? slide.getBoundingClientRect().width - 1 : track.clientWidth;
  };

  const update = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    if (prev) prev.disabled = track.scrollLeft <= 2;
    if (next) next.disabled = track.scrollLeft >= max;
  };

  const go = (dir) =>
    track.scrollBy({ left: dir * step(), behavior: reduced.matches ? "auto" : "smooth" });

  prev?.addEventListener("click", () => go(-1));
  next?.addEventListener("click", () => go(1));
  track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
})();
