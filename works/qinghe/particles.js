(() => {
  const canvas = document.getElementById("cursor-particles");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  const palette = ["255,117,72", "244,203,69", "168,230,74", "220,232,201", "21,22,34"];
  let particles = [];
  const bursts = [];
  let width = 0;
  let height = 0;
  let ratio = 1;
  let lastEmit = 0;
  let raf = 0;
  const mouse = { x: -9999, y: -9999 };

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createParticle() {
    const size = Math.round(rand(5, 18));
    return {
      x: rand(-40, width + 40),
      y: rand(-40, height + 40),
      vx: rand(-0.12, 0.12),
      vy: rand(-0.08, 0.18),
      size,
      alpha: rand(0.055, 0.24),
      color: palette[Math.floor(rand(0, palette.length))],
      angle: rand(0, Math.PI),
      spin: rand(-0.003, 0.003),
    };
  }

  function resize() {
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(320, Math.max(118, Math.floor((width * height) / 6200)));
    particles = Array.from({ length: count }, createParticle);
  }

  function addParticle(x, y) {
    const count = window.innerWidth < 720 ? 2 : 5;
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.16 + Math.random() * 0.82;
      bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.25,
        size: 4 + Math.random() * 8,
        life: 1,
        decay: 0.016 + Math.random() * 0.02,
        color: palette[Math.floor(rand(0, palette.length))],
      });
    }
    if (bursts.length > 140) {
      bursts.splice(0, bursts.length - 140);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    ctx.save();
    ctx.globalAlpha = 0.22;
    for (let x = 0; x < width; x += 72) {
      for (let y = 0; y < height; y += 72) {
        if ((x + y) % 144 === 0) {
          ctx.fillStyle = "rgba(21,22,34,0.045)";
          ctx.fillRect(x, y, 13, 13);
        }
      }
    }
    ctx.restore();

    for (const p of particles) {
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 150) {
        const force = (150 - dist) / 150;
        p.x += (dx / (dist || 1)) * force * 1.1;
        p.y += (dy / (dist || 1)) * force * 1.1;
      }

      p.x += p.vx;
      p.y += p.vy;
      p.angle += p.spin;

      if (p.x > width + 48) p.x = -48;
      if (p.x < -48) p.x = width + 48;
      if (p.y > height + 48) p.y = -48;
      if (p.y < -48) p.y = height + 48;

      ctx.save();
      ctx.translate(p.x + p.size / 2, p.y + p.size / 2);
      ctx.rotate(p.angle);
      ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }

    for (let i = bursts.length - 1; i >= 0; i -= 1) {
      const p = bursts[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.012;
      p.life -= p.decay;
      if (p.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life) * 0.26;
      ctx.fillStyle = `rgb(${p.color})`;
      ctx.fillRect(p.x, p.y, p.size * p.life, p.size * p.life);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener(
    "pointermove",
    (event) => {
      const now = performance.now();
      if (now - lastEmit < 26) return;
      lastEmit = now;
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      addParticle(event.clientX, event.clientY);
    },
    { passive: true },
  );

  window.addEventListener("pointerleave", () => {
    mouse.x = -9999;
    mouse.y = -9999;
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(draw);
    }
  });

  resize();
  raf = requestAnimationFrame(draw);
})();
