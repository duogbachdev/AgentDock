const one = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const menu = one(".hamburger");
const lang = one(".lang");
function showMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  one("#nav").classList.toggle("open", open);
}
menu.onclick = () => showMenu(!one("#nav").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!e.target.closest(".lang")) lang.open = false;
  if (!e.target.closest(".hamburger")) showMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (lang.open) lang.querySelector("summary").focus();
    lang.open = false;
    showMenu(false);
  }
});
for (const a of all(".lang a")) {
  a.addEventListener("click", () => {
    a.hash = location.hash;
  });
}
const shot = one("#shot img");
for (const selector of [".project", ".choice"]) {
  const options = all(selector);
  options.forEach(
    (item, i) =>
      (item.onclick = () => {
        options.forEach((el) => el.setAttribute("aria-pressed", String(el === item)));
        if (selector === ".project") all(".session").forEach((el, n) => (el.hidden = n !== i));
        else {
          shot.src = item.dataset.src;
          shot.alt = item.dataset.alt;
        }
      }),
  );
}
one("#shot").onclick = () => {
  const img = one("#zoom img");
  img.src = shot.src;
  img.alt = shot.alt;
  one("#zoom").showModal();
};
all(".verify").forEach((b) => (b.onclick = () => one("#hash").showModal()));
all("dialog").forEach((d) => {
  d.querySelector(".close").onclick = () => d.close();
  d.onclick = (e) => {
    if (e.target === d && !d.matches(":hover")) d.close();
  };
});
for (const b of all(".command button")) {
  const text = b.innerText;
  b.onclick = async () => {
    const code = b.previousElementSibling;
    try {
      await navigator.clipboard.writeText(code.textContent);
      b.innerText = b.dataset.copied;
      setTimeout(() => (b.innerText = text), 1800);
    } catch {
      const r = document.createRange();
      r.selectNodeContents(code);
      const s = getSelection();
      s.removeAllRanges();
      s.addRange(r);
    }
  };
}
// Static contour lines on a high-DPI canvas. Draw only when the hero changes size.
const canvas = one("canvas");
function draw() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const d = Math.min(2, devicePixelRatio || 1);
  if (!w || !h) return;
  canvas.width = w * d;
  canvas.height = h * d;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(d, d);
  let seed = 123;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < w * 0.21; n++) {
    const x = rnd() * w,
      y = rnd() * h;
    ctx.fillStyle = "rgba(156,202,255," + (0.06 + rnd() * 0.43) + ")";
    const r = 0.5 + rnd() * 0.98;
    ctx.fillRect(x, y, r, r);
  }
  for (let side = 0; side < 2; side++) {
    ctx.save();
    if (side) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    const gradient = ctx.createLinearGradient(0, 0, w * 0.48, 0);
    gradient.addColorStop(0, side ? "#41b4ff" : "#5072ff");
    gradient.addColorStop(0.36, side ? "#427bff" : "#45a2ff");
    gradient.addColorStop(0.76, "#296dff36");
    gradient.addColorStop(1, "#2868ff00");
    ctx.strokeStyle = gradient;
    const mobile = w < 700;
    const edge = side ? 0.445 : 0.4;
    for (let n = 0; n < 86; n++) {
      const t = n / 85;
      ctx.beginPath();
      ctx.moveTo(-0.04 * w, h * (edge - 0.2 * t));
      ctx.bezierCurveTo(
        0.105 * w,
        h * (edge + 0.29 * t),
        0.17 * w,
        h * (0.2 + 0.38 * t),
        0.29 * w,
        h * (0.57 + 0.21 * t),
      );
      ctx.bezierCurveTo(0.38 * w, 0.79 * h, 0.41 * w, 0.57 * h, 0.51 * w, 0.67 * h);
      ctx.globalAlpha = (mobile ? 0.26 : 0.86) * (1 - t * t) * (0.165 + Math.pow(1 - t, 3) * 0.48);
      ctx.lineWidth = n === 0 ? 1.45 : 0.74;
      if (n < 12) {
        ctx.shadowColor = "#2a83ff";
        ctx.shadowBlur = n ? 9 : 20;
      } else ctx.shadowBlur = 0;
      ctx.stroke();
    }
    ctx.restore();
  }
}
if (window.ResizeObserver) new ResizeObserver(draw).observe(canvas);
else {
  draw();
  window.addEventListener("resize", draw);
}

const tour = one("#demo video");
if (tour && tour.canPlayType("video/mp4")) {
  const chapters = all(".chapters button");
  const updateChapter = () => {
    const current = chapters.findLast((button) => Number(button.dataset.second) <= tour.currentTime);
    for (const button of chapters) {
      if (button === current && !tour.ended) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    }
  };
  for (const button of chapters) {
    button.addEventListener("click", () => {
      tour.currentTime = Number(button.dataset.second);
      // If playback is blocked, the native controls remain available.
      tour.play().catch(() => {});
      if (tour.getBoundingClientRect().top < 76) {
        tour.scrollIntoView({ block: "start" });
      }
    });
  }
  tour.addEventListener("timeupdate", updateChapter);
  tour.addEventListener("ended", updateChapter);
  updateChapter();
  one(".chapters").hidden = false;
}
