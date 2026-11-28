/* Подсветка плитки клиента под курсором (референс okmedia.az). */
(() => {
  const tiles = document.querySelectorAll(".client-tile");
  if (!tiles.length || !window.matchMedia("(hover: hover)").matches) return;
  tiles.forEach((tile) => {
    tile.addEventListener("pointermove", (e) => {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty("--x", `${e.clientX - r.left}px`);
      tile.style.setProperty("--y", `${e.clientY - r.top}px`);
    });
  });
})();
