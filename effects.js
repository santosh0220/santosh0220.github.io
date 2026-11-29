// Scroll and mouse effects. Remove this file's script tag in index.html to turn them off.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const items = [...document.querySelectorAll(".hero>div, h2, .card, .flow span")];
  // Layout position, not affected by the animation itself (prevents flicker)
  const pageTop = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
  function update() {
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    for (const e of items) {
      const top = pageTop(e) - scrollY, bottom = top + e.offsetHeight;
      e.classList.toggle("above", bottom < 110 && scrollY > 0);
      e.classList.toggle("below", !end && top > innerHeight - 40);
    }
  }
  update();                               // hide off-screen items first
  document.body.offsetHeight;
  items.forEach((e, i) => { e.classList.add("reveal"); e.style.transitionDelay = `${(i % 3) * 70}ms,`.repeat(4) + "0ms,0ms,0ms"; });
  let waiting = false;
  const queue = () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; update(); }); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);

  // Tilt: mouse only, so phones scroll normally
  const tilt = el => {
    const max = el.offsetWidth > 600 ? 3 : 10;
    el.addEventListener("pointermove", ev => {
      if (ev.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      el.style.transform = `perspective(800px) rotateX(${(.5 - y) * max}deg) rotateY(${(x - .5) * max}deg) scale(1.03)`;
      el.style.setProperty("--mx", `${x * 100}%`); el.style.setProperty("--my", `${y * 100}%`);
      el.classList.add("tilting");
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; el.classList.remove("tilting"); });
  };
  document.querySelectorAll(".card").forEach(tilt);
  addEventListener("photo-ready", () => tilt(document.querySelector(".photo")));
})();
