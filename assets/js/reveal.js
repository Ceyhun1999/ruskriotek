/* ==========================================================================
   Проявление текста при появлении в зоне видимости.
   [data-split]        — побуквенно (буквы поднимаются на 5px, шаг 10 мс);
                         исходный текст остаётся для скринридеров,
                         анимированная копия скрыта от них (aria-hidden).
   [data-reveal-slide] — блок целиком доезжает снизу.
   data-line-delay="0.3" — задержка начала в секундах.
   ========================================================================== */
(() => {
  document.documentElement.classList.add("js");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = [...document.querySelectorAll("[data-split], [data-reveal-slide], [data-reveal-draw]")];
  if (!targets.length) return;

  if (reduced || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  function split(el) {
    const text = el.textContent.replace(/[ \t\n\r]+/g, " ").trim();
    const delay = el.dataset.lineDelay;
    if (delay) el.style.setProperty("--line-delay", `${delay}s`);

    const sr = document.createElement("span");
    sr.className = "visually-hidden";
    sr.textContent = text;

    const visual = document.createElement("span");
    visual.setAttribute("aria-hidden", "true");

    let i = 0;
    text.split(" ").forEach((word, w, words) => {
      const wordEl = document.createElement("span");
      wordEl.className = "split__word";
      const chars = w < words.length - 1 ? `${word} ` : word;
      for (const ch of chars) {
        const c = document.createElement("span");
        c.className = "split__char";
        c.style.setProperty("--i", i++);
        c.textContent = ch;
        wordEl.appendChild(c);
      }
      visual.appendChild(wordEl);
    });

    el.replaceChildren(sr, visual);
  }

  document.querySelectorAll("[data-split]").forEach(split);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
  );
  targets.forEach((el) => io.observe(el));
})();
