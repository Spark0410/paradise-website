/* ---------- opening doors ---------- */
/* Always plays on page load. If the system asks for reduced motion we still
   show a short, motion-free version (logo fades in, then the doors open). */
(function () {
  const intro = document.getElementById("intro");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DURATION = reduced ? 1500 : 3600;
  let closed = false;

  function unlock() {
    document.body.classList.remove("intro-lock");
  }

  function finish() {
    if (closed) return;
    closed = true;
    unlock();
    if (!intro) return;
    intro.classList.add("skip");
    setTimeout(() => intro.remove(), 700);
  }

  if (!intro) {
    unlock();
    return;
  }

  document.documentElement.classList.add(reduced ? "motion-lite" : "motion-full");

  intro.addEventListener("pointerdown", finish, { passive: true });
  window.addEventListener("keydown", finish, { passive: true });
  window.addEventListener("wheel", finish, { passive: true });
  window.addEventListener("touchmove", finish, { passive: true });
  setTimeout(finish, DURATION);
})();

/* ---------- fade-up on scroll ---------- */
const items = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  items.forEach((el) => io.observe(el));
} else {
  items.forEach((el) => el.classList.add("in"));
}

document.querySelectorAll(".grid .feature").forEach((el, i) => {
  el.style.transitionDelay = `${i * 90}ms`;
});

/* ---------- click / tap burst on empty space ---------- */
(function () {
  const canvas = document.getElementById("fx");
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* reduced motion: a soft, quick glow instead of flying particles */
  const COLORS = ["#c4b5fd", "#f9a8d4", "#67e8f9", "#ffffff", "#8b5cf6"];
  const MAX = 700;
  const INTERACTIVE = "a,button,input,textarea,select,label,summary,[role='button']";

  let w = 0;
  let h = 0;
  let dpr = 1;
  let bits = [];
  let raf = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function pick(list) {
    return list[(Math.random() * list.length) | 0];
  }

  function burst(x, y) {
    const touch = window.matchMedia("(pointer: coarse)").matches;

    if (reduced) {
      bits.push({ t: "ring", x, y, r: 26, life: 1, fade: 0.06, c: "#c4b5fd" });
      if (bits.length > MAX) bits = bits.slice(-MAX);
      if (!raf) raf = requestAnimationFrame(tick);
      return;
    }

    const count = Math.min(touch ? 22 : 34, MAX);

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.4 + Math.random() * (touch ? 4.6 : 6.2);
      bits.push({
        t: "p",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.1,
        r: 1 + Math.random() * 2.6,
        life: 1,
        fade: 0.012 + Math.random() * 0.016,
        c: pick(COLORS),
        spin: (Math.random() - 0.5) * 0.3,
      });
    }

    bits.push({ t: "ring", x, y, r: 5, life: 1, fade: 0.045, c: "#c4b5fd" });
    bits.push({ t: "ring", x, y, r: 2, life: 1, fade: 0.03, c: "#67e8f9" });

    if (bits.length > MAX) bits = bits.slice(-MAX);
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    for (const b of bits) {
      if (b.t === "ring") {
        ctx.beginPath();
        ctx.strokeStyle = b.c;
        ctx.globalAlpha = Math.max(b.life, 0) * 0.7;
        ctx.lineWidth = Math.max(b.life * 2.4, 0.4);
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const glow = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 4.5);
        glow.addColorStop(0, b.c);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = Math.max(b.life, 0) * 0.9;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function tick() {
    raf = 0;
    let alive = false;

    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];

      if (b.t === "ring") {
        if (!reduced) b.r += 8.5;
        b.life -= b.fade;
      } else {
        b.vy += 0.055;
        b.vx *= 0.985;
        b.vy *= 0.985;
        b.x += b.vx;
        b.y += b.vy;
        b.life -= b.fade;
      }

      if (b.life <= 0) bits.splice(i, 1);
      else alive = true;
    }

    draw();
    if (alive) raf = requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, w, h);
  }

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 250));

  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== undefined && e.button > 0) return;
      const target = e.target;
      if (target && target.closest && target.closest(INTERACTIVE)) return;
      burst(e.clientX, e.clientY);
    },
    { passive: true }
  );
})();

/* ---------- live members / online counts ---------- */
/* Pulled straight from Discord's public invite endpoint, so the numbers on
   the page stay current without touching the code again. If the request
   fails (offline, rate limit) the hard-coded numbers stay as a fallback. */
(function () {
  const API =
    "https://discord.com/api/v10/invites/pBwgvgjKxF?with_counts=true&with_expiration=true";
  const REFRESH = 60000;

  function each(sel, fn) {
    document.querySelectorAll(sel).forEach(fn);
  }

  function fmt(n) {
    if (n < 1000) return String(n);
    return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k";
  }

  function apply(members, online) {
    each("[data-live-members]", (el) => {
      el.textContent = fmt(members);
    });

    if (online === null) return;

    each("[data-live-online]", (el) => {
      el.textContent = fmt(online);
    });

    each("[data-live-pill]", (el) => {
      el.textContent = fmt(online) + " online right now · " + fmt(members) + " members";
    });

    each("[data-live-summary]", (el) => {
      el.textContent = fmt(members) + " members · " + fmt(online) + " online";
    });
  }

  function load() {
    if (!window.fetch || document.hidden) return;

    fetch(API, { headers: { Accept: "application/json" }, cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || typeof data.approximate_member_count !== "number") return;

        const online =
          typeof data.approximate_presence_count === "number"
            ? data.approximate_presence_count
            : null;

        apply(data.approximate_member_count, online);
      })
      .catch(() => {});
  }

  load();
  setInterval(load, REFRESH);
  document.addEventListener("visibilitychange", load);
})();
