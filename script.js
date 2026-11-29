(() => {
  /* ==================== 1. ЭЛЕМЕНТЫ И МОДАЛКИ ==================== */
  const roseBtn = document.getElementById("rose-trigger");
  const heartBtn = document.getElementById("heart-trigger");
  const modalRose = document.getElementById("modal-rose");
  const modalHeart = document.getElementById("modal-heart");
  const scrollDownBtn = document.getElementById("scroll-down");
  const heartSection = document.getElementById("heart-section");
  const burstLayer = document.getElementById("burst-layer");

  let heartsLayer = document.getElementById("hearts-layer");
  if (!heartsLayer) {
    heartsLayer = document.createElement("div");
    heartsLayer.id = "hearts-layer";
    heartsLayer.setAttribute("aria-hidden", "true");
    document.body.insertBefore(heartsLayer, burstLayer);
  }

  let roseStormActive = false;
  let floatingHeartsActive = false;

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (!document.querySelector(".modal-backdrop.is-open")) {
      document.body.classList.remove("modal-open");
    }
  }

  function spawnBurstAt(cx, cy, symbols, count = 14, minDist = 60, maxDist = 135) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "burst-particle";
      el.textContent = symbols[i % symbols.length];

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = minDist + Math.random() * (maxDist - minDist);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 18;
      const rot = `${Math.round((Math.random() - 0.5) * 180)}deg`;

      el.style.setProperty("--x0", `${cx - 10}px`);
      el.style.setProperty("--y0", `${cy - 10}px`);
      el.style.setProperty("--x1", `${cx - 10 + dx}px`);
      el.style.setProperty("--y1", `${cy - 10 + dy}px`);
      el.style.setProperty("--rot", rot);
      el.style.fontSize = `${14 + Math.random() * 11}px`;

      burstLayer.appendChild(el);
      el.addEventListener("animationend", () => el.remove());
    }
  }

  function spawnShockwave(cx, cy) {
    const ring = document.createElement("span");
    ring.className = "pop-ring";
    ring.style.setProperty("--cx", `${cx - 12}px`);
    ring.style.setProperty("--cy", `${cy - 12}px`);
    burstLayer.appendChild(ring);
    ring.addEventListener("animationend", () => ring.remove());
  }

  function spawnBurstFromEl(originEl, symbols) {
    const rect = originEl.getBoundingClientRect();
    spawnBurstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, symbols, 16, 70, 145);
  }

  function hapticTap(ms = 20) {
    if (navigator.vibrate) {
      navigator.vibrate(ms);
    }
  }

  roseBtn.addEventListener("click", () => {
    hapticTap(22);
    spawnBurstFromEl(roseBtn, ["🌸", "🌷", "🌹", "✨", "💗"]);
    activateRosePetalStorm();
    setTimeout(() => openModal(modalRose), 140);
  });

  heartBtn.addEventListener("click", () => {
    hapticTap(22);
    spawnBurstFromEl(heartBtn, ["♥", "💖", "💕", "✨", "💗"]);
    activateFloatingHearts();
    setTimeout(() => openModal(modalHeart), 140);
  });

  [modalRose, modalHeart].forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest("[data-close]")) {
        closeModal(modal);
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal(modalRose);
      closeModal(modalHeart);
    }
  });

  scrollDownBtn.addEventListener("click", () => {
    heartSection.scrollIntoView({ behavior: "smooth" });
  });

  /* ==================== 2. ПОЯВЛЕНИЕ ВТОРОГО ЭКРАНА ==================== */
  const revealEl = document.querySelector(".section-reveal");
  if ("IntersectionObserver" in window && revealEl) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealEl.classList.add("is-visible");
            observer.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(heartSection);
  } else if (revealEl) {
    revealEl.classList.add("is-visible");
  }

  /* ==================== 3. ПАДАЮЩИЕ ЛЕПЕСТКИ (И БУРЯ ПОСЛЕ РОЗЫ) ==================== */
  const canvas = document.getElementById("petals-canvas");
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let petals = [];

  const calmColors = [
    "rgba(255, 130, 182, 0.58)",
    "rgba(255, 172, 208, 0.68)",
    "rgba(235, 68, 128, 0.42)",
    "rgba(255, 245, 250, 0.62)"
  ];

  const stormColors = [
    "rgba(240, 48, 118, 0.72)",
    "rgba(255, 92, 152, 0.74)",
    "rgba(255, 145, 190, 0.78)",
    "rgba(214, 24, 92, 0.62)",
    "rgba(255, 205, 226, 0.8)"
  ];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createPetal(randomY = false, storm = false) {
    const palette = storm ? stormColors : calmColors;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -18 - Math.random() * 80,
      size: storm ? 6.5 + Math.random() * 9.5 : 5 + Math.random() * 6.5,
      speedY: storm ? 0.95 + Math.random() * 1.45 : 0.45 + Math.random() * 0.65,
      speedX: storm ? (Math.random() - 0.35) * 0.9 : (Math.random() - 0.5) * 0.35,
      swayAmp: storm ? 0.8 + Math.random() * 1.4 : 0.4 + Math.random() * 0.75,
      swayPhase: Math.random() * Math.PI * 2,
      flipPhase: Math.random() * Math.PI * 2,
      flipSpeed: storm ? 0.03 + Math.random() * 0.045 : 0.012 + Math.random() * 0.015,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * (storm ? 0.045 : 0.02),
      color: palette[Math.floor(Math.random() * palette.length)],
      storm
    };
  }

  function initPetals() {
    resizeCanvas();
    const count = width < 500 ? 18 : 24;
    petals = Array.from({ length: count }, () => createPetal(true, false));
  }

  function activateRosePetalStorm() {
    if (roseStormActive) return;
    roseStormActive = true;

    const targetCount = width < 500 ? 78 : 100;
    const toAdd = Math.max(0, targetCount - petals.length);

    // Часть новых лепестков сразу рассыпается сверху, часть — по всему экрану
    for (let i = 0; i < toAdd; i++) {
      const p = createPetal(false, true);
      p.y = i < toAdd * 0.35 ? Math.random() * height * 0.65 : -20 - Math.random() * height * 0.8;
      petals.push(p);
    }
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    const flutterX = 0.48 + 0.52 * Math.abs(Math.cos(p.flipPhase));
    ctx.scale(flutterX, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.bezierCurveTo(p.size * 0.95, -p.size * 0.65, p.size * 0.85, p.size * 0.75, 0, p.size);
    ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.75, -p.size * 0.95, -p.size * 0.65, 0, -p.size);
    ctx.fill();
    ctx.restore();
  }

  /* ==================== 4. ПЛАВАЮЩИЕ ВЗРЫВАЮЩИЕСЯ СЕРДЕЧКИ ==================== */
  const heartPalettes = [
    ["#ff6aa3", "#d9165b"],
    ["#ff80b5", "#e6266b"],
    ["#ff5291", "#b80f4c"],
    ["#ff96c2", "#eb3678"],
    ["#ff4585", "#c41252"]
  ];

  const floatingHearts = [];
  let heartIdSeq = 0;

  function makeHeartSvg(c1, c2, id) {
    return `
      <svg viewBox="0 0 64 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="fhg-${id}" x1="12" y1="8" x2="54" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${c1}" />
            <stop offset="100%" stop-color="${c2}" />
          </linearGradient>
        </defs>
        <path d="M32 54 C32 54 6 37 6 19.5 C6 10.5 13 4.5 21 4.5 C26.2 4.5 29.8 7.5 32 11.4 C34.2 7.5 37.8 4.5 43 4.5 C51 4.5 58 10.5 58 19.5 C58 37 32 54 32 54 Z" fill="url(#fhg-${id})" />
        <path d="M14.5 19 C14.5 13.8 18.2 10.5 23 10.5 C24.6 10.5 25.8 11 26.6 11.8 C21.8 12.6 18.4 15.8 17.5 20.8 C17.2 22 14.5 21.6 14.5 19 Z" fill="#ffffff" opacity="0.52" />
      </svg>
    `;
  }

  function spawnFloatingHeart(startRandomY = false) {
    const id = ++heartIdSeq;
    const size = 34 + Math.random() * 22;
    const [c1, c2] = heartPalettes[Math.floor(Math.random() * heartPalettes.length)];

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "floating-heart";
    btn.setAttribute("aria-label", "Лопнуть сердечко");
    btn.style.width = `${size}px`;
    btn.style.height = `${size}px`;
    btn.innerHTML = makeHeartSvg(c1, c2, id);

    const heartObj = {
      el: btn,
      size,
      x: 16 + Math.random() * Math.max(40, width - size - 32),
      y: startRandomY ? Math.random() * height : height + 20 + Math.random() * 140,
      speedY: 0.7 + Math.random() * 0.95,
      swayAmp: 0.55 + Math.random() * 0.9,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.018 + Math.random() * 0.018,
      baseRot: (Math.random() - 0.5) * 24,
      rotAmp: 8 + Math.random() * 10,
      pulsePhase: Math.random() * Math.PI * 2,
      popped: false
    };

    const popHeart = (e) => {
      if (heartObj.popped) return;
      e.stopPropagation();
      heartObj.popped = true;

      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      hapticTap(16);
      btn.classList.add("is-popping");
      spawnShockwave(cx, cy);
      spawnBurstAt(cx, cy, ["♥", "💖", "💕", "✨", "💗", "🌸"], 12, 42, 115);

      setTimeout(() => {
        btn.remove();
        const idx = floatingHearts.indexOf(heartObj);
        if (idx !== -1) floatingHearts.splice(idx, 1);
        // Через секунду снизу вылетает новое сердечко, чтобы эффект не заканчивался
        setTimeout(() => {
          if (floatingHeartsActive) spawnFloatingHeart(false);
        }, 700 + Math.random() * 700);
      }, 220);
    };

    btn.addEventListener("pointerdown", popHeart);
    heartsLayer.appendChild(btn);
    floatingHearts.push(heartObj);
  }

  function activateFloatingHearts() {
    if (floatingHeartsActive) return;
    floatingHeartsActive = true;

    const count = width < 500 ? 18 : 24;
    for (let i = 0; i < count; i++) {
      // Часть появляется сразу на экране, часть поднимается волнами снизу
      spawnFloatingHeart(i < Math.floor(count * 0.45));
    }
  }

  function updateFloatingHearts() {
    if (!floatingHeartsActive) return;

    for (const h of floatingHearts) {
      if (h.popped) continue;

      h.y -= h.speedY;
      h.swayPhase += h.swaySpeed;
      h.pulsePhase += 0.05;
      h.x += Math.sin(h.swayPhase) * h.swayAmp;

      if (h.y < -h.size - 24) {
        h.y = height + 20 + Math.random() * 90;
        h.x = 16 + Math.random() * Math.max(40, width - h.size - 32);
      }
      if (h.x < -h.size) h.x = width;
      if (h.x > width + h.size) h.x = -h.size;

      const rot = h.baseRot + Math.sin(h.swayPhase) * h.rotAmp;
      const scale = 0.94 + Math.sin(h.pulsePhase) * 0.07;
      h.el.style.transform = `translate3d(${h.x.toFixed(1)}px, ${h.y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
    }
  }

  /* ==================== 5. ОБЩИЙ ЦИКЛ АНИМАЦИИ ==================== */
  function animate() {
    ctx.clearRect(0, 0, width, height);
    for (const p of petals) {
      p.y += p.speedY;
      p.swayPhase += p.storm ? 0.022 : 0.015;
      p.flipPhase += p.flipSpeed;
      p.x += p.speedX + Math.sin(p.swayPhase) * p.swayAmp;
      p.rotation += p.rotSpeed;

      if (p.y > height + 28) {
        Object.assign(p, createPetal(false, roseStormActive));
      }
      if (p.x < -28) p.x = width + 22;
      if (p.x > width + 28) p.x = -22;

      drawPetal(p);
    }

    updateFloatingHearts();
    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resizeCanvas);
  initPetals();
  animate();
})();
