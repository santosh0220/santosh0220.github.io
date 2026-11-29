// Slow-moving circuit background. Change the settings below, or remove this script tag to turn it off.
(() => {
  const SPEED = 35;           // pulse speed, pixels per second
  const BRIGHTNESS = 0.13;   // strength of the still tracks (0 to 1)
  const COLORS = ["#38e1ff", "#9b6bff", "#4ade80"];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const make = () => {
    const c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    return c;
  };
  const screenC = make(), board = make(), ctx = screenC.getContext("2d"), bg = board.getContext("2d");
  screenC.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
  const edge = document.createElement("div");
  edge.className = "edge-blur";
  document.body.prepend(screenC, edge);
  let W, H, ratio, traces = [];
  const rnd = (a, b) => a + Math.random() * (b - a);

  // Microchips with neat parallel tracks (a "bus") leaving each side
  const CHIPS = [[.07, .2], [.93, .13], [.86, .74], [.12, .84], [.74, .42]];
  const PINS = 6, GAP = 12, HALF = 46;
  function makeTrace(cx, cy, side, i, color) {
    const a = side * Math.PI / 2, ux = Math.cos(a), uy = Math.sin(a);   // outward
    const vx = -uy, vy = ux;                                           // along the chip edge
    const bend = side % 2 ? -1 : 1, o = (i - (PINS - 1) / 2) * GAP;
    const run = 35 + (bend > 0 ? PINS - 1 - i : i) * 7;
    const diag = 60 + side * 18, tail = rnd(70, Math.max(120, W * .22));
    const pts = [[cx + ux * HALF + vx * o, cy + uy * HALF + vy * o]];
    const go = (dx, dy) => { const [x, y] = pts[pts.length - 1]; pts.push([x + dx, y + dy]); };
    go(ux * run, uy * run);
    go((ux + vx * bend) * diag, (uy + vy * bend) * diag);
    go(ux * tail, uy * tail);
    let total = 0;
    const segs = pts.slice(1).map((p, k) => { const l = Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]); total += l; return l; });
    return { pts, segs, total, color, offset: rnd(0, total + 500), pulse: Math.random() < .35 };
  }
  function drawChip([cx, cy], color) {
    bg.globalAlpha = BRIGHTNESS * 2.2; bg.strokeStyle = color; bg.lineWidth = 1.5; bg.fillStyle = "#111728";
    bg.beginPath(); bg.rect(cx - HALF, cy - HALF, HALF * 2, HALF * 2); bg.fill(); bg.stroke();
    bg.strokeRect(cx - HALF / 2, cy - HALF / 2, HALF, HALF);
  }
  function pointAt(t, d) {
    for (let k = 0; k < t.segs.length; k++) {
      if (d <= t.segs[k]) {
        const f = d / t.segs[k], a = t.pts[k], b = t.pts[k + 1];
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      }
      d -= t.segs[k];
    }
    return t.pts[t.pts.length - 1];
  }
  function pad(c, [x, y], color, r) {
    c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = color; c.lineWidth = 1.5; c.stroke();
  }
  function setup() {
    ratio = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    for (const c of [screenC, board]) { c.width = W * ratio; c.height = H * ratio; c.getContext("2d").setTransform(ratio, 0, 0, ratio, 0, 0); }
    const chips = CHIPS.slice(0, W < 700 ? 4 : 5).map(([x, y]) => [x * W, y * H]);
    traces = chips.flatMap(([x, y], c) => [0, 1, 2, 3].flatMap(side =>
      Array.from({ length: PINS }, (_, i) => makeTrace(x, y, side, i, COLORS[c % COLORS.length]))));
    bg.globalAlpha = BRIGHTNESS;
    for (const t of traces) {
      bg.beginPath(); t.pts.forEach(([x, y], k) => k ? bg.lineTo(x, y) : bg.moveTo(x, y));
      bg.strokeStyle = t.color; bg.lineWidth = 1.5; bg.stroke();
      pad(bg, t.pts[t.pts.length - 1], t.color, 3);
    }
    chips.forEach((p, c) => drawChip(p, COLORS[c % COLORS.length]));
  }
  function draw(ms) {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(board, 0, 0, W, H);
    if (still) return;
    for (const t of traces) {
      if (!t.pulse) continue;
      const head = (t.offset + ms / 1000 * SPEED) % (t.total + 500);
      ctx.fillStyle = t.color;
      for (let j = 0; j < 22; j++) {                    // glowing dot with a fading tail
        const d = head - j * 3;
        if (d < 0 || d > t.total) continue;
        const [x, y] = pointAt(t, d);
        ctx.globalAlpha = .8 * (1 - j / 22);
        ctx.beginPath(); ctx.arc(x, y, j ? 1.4 : 2.6, 0, 7); ctx.fill();
      }
      if (head >= t.total && head < t.total + 60) {     // end pad lights up
        ctx.globalAlpha = 1 - (head - t.total) / 60;
        pad(ctx, t.pts[t.pts.length - 1], t.color, 6);
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(draw);
  }
  setup(); requestAnimationFrame(draw);
  let timer, lastW = W;
  addEventListener("resize", () => {                    // ignore small height changes from phone address bars
    clearTimeout(timer);
    timer = setTimeout(() => { if (innerWidth !== lastW || Math.abs(innerHeight - H) > 150) { lastW = innerWidth; setup(); if (still) draw(0); } }, 200);
  });
})();
