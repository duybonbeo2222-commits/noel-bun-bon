/**
 * Gửi Bun — Đêm Noel của em (logic điều phối 5 màn + thư tình + lưu thiệp PNG)
 */
(function () {
  const cfg = window.NOEL_CONFIG;
  const audio = window.NoelAudio;

  // Stage metadata
  const STAGE_LABELS = {
    intro: null,
    flight: "01 · CHUYẾN BAY",
    stars: "02 · THẮP SAO",
    gift: "03 · MỞ HỘP QUÀ",
    tunnel: "04 · ĐƯỜNG HẦM KÝ ỨC",
    chibi: `05 · GỬI ${cfg.recipientName.toUpperCase()}`,
    letter: "LÁ THƯ NOEL"
  };

  let currentStage = "intro";
  const stagePill = document.getElementById("stage-pill");

  function goToStage(name) {
    if (currentStage === "flight" && name !== "flight") stopFlight();
    if (currentStage === "tunnel" && name !== "tunnel") stopTunnel();

    currentStage = name;
    document.querySelectorAll(".stage").forEach((el) => {
      el.classList.toggle("is-active", el.id === `stage-${name}`);
    });

    const label = STAGE_LABELS[name];
    if (label) {
      stagePill.textContent = label;
      stagePill.classList.remove("is-hidden");
    } else {
      stagePill.classList.add("is-hidden");
    }

    if (name === "flight") startFlight();
    if (name === "stars") initStarsStage();
    if (name === "gift") resetGiftStage();
    if (name === "tunnel") startTunnel();
    if (name === "chibi") initChibiHearts();
    if (name === "letter") renderLetterPage();
  }

  // Hydrate labels from config
  document.getElementById("intro-title").textContent = `Gửi ${cfg.recipientName} — Đêm Noel của em`;
  document.getElementById("intro-meta").textContent = `${cfg.senderName} ♥ ${cfg.recipientName}`;
  document.getElementById("gift-tag").textContent = `${cfg.senderName} ♥ ${cfg.recipientName}`;
  document.getElementById("arch-banner").textContent = `${cfg.senderName} ♥ ${cfg.recipientName} · 2026`;
  document.getElementById("chibi-name-sender").textContent = cfg.senderName;
  document.getElementById("chibi-name-recipient").textContent = cfg.recipientName;
  document.getElementById("letter-monogram").textContent = cfg.monogram;

  // Optional chibi photo cutouts
  if (cfg.chibiPhotos && cfg.chibiPhotos.sender) {
    document.getElementById("chibi-face-sender").innerHTML = `<img src="${cfg.chibiPhotos.sender}" alt="${cfg.senderName}" />`;
  }
  if (cfg.chibiPhotos && cfg.chibiPhotos.recipient) {
    document.getElementById("chibi-face-recipient").innerHTML = `<img src="${cfg.chibiPhotos.recipient}" alt="${cfg.recipientName}" />`;
  }

  // Global audio toggle buttons
  document.querySelectorAll("[data-audio-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.toggle();
    });
  });

  // ============================================================
  // BACKGROUND SNOWFALL
  // ============================================================
  const snowCanvas = document.getElementById("snow-canvas");
  const sCtx = snowCanvas.getContext("2d");
  let flakes = [];

  function resizeSnow() {
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
    const count = Math.min(90, Math.floor((snowCanvas.width * snowCanvas.height) / 14000));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * snowCanvas.width,
      y: Math.random() * snowCanvas.height,
      r: 1 + Math.random() * 2.6,
      vy: 0.4 + Math.random() * 1.1,
      vx: -0.35 + Math.random() * 0.7,
      a: 0.25 + Math.random() * 0.65
    }));
  }

  function tickSnow() {
    sCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    for (const f of flakes) {
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.y * 0.015) * 0.25;
      if (f.y > snowCanvas.height + 6) {
        f.y = -6;
        f.x = Math.random() * snowCanvas.width;
      }
      if (f.x > snowCanvas.width + 6) f.x = -6;
      if (f.x < -6) f.x = snowCanvas.width + 6;
      sCtx.fillStyle = `rgba(255, 250, 240, ${f.a})`;
      sCtx.beginPath();
      sCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      sCtx.fill();
    }
    requestAnimationFrame(tickSnow);
  }
  resizeSnow();
  window.addEventListener("resize", resizeSnow);
  tickSnow();

  // Intro start button
  document.getElementById("btn-start").addEventListener("click", () => {
    audio.start();
    audio.playChime(2);
    goToStage("flight");
  });

  // ============================================================
  // STAGE 1 · SANTA PARACHUTE MINI-GAME
  // ============================================================
  const flightCanvas = document.getElementById("flight-canvas");
  const fCtx = flightCanvas.getContext("2d");
  const flightToast = document.getElementById("flight-toast");
  const btnLeft = document.getElementById("btn-left");
  const btnRight = document.getElementById("btn-right");
  const btnAuto = document.getElementById("btn-autoland");

  let flightRaf = null;
  let flightState = null;
  const input = { left: false, right: false, dragX: null };

  function resizeFlight() {
    const rect = flightCanvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    flightCanvas.width = rect.width * dpr;
    flightCanvas.height = rect.height * dpr;
    fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: rect.width, h: rect.height };
  }

  function startFlight() {
    const { w, h } = resizeFlight();
    flightToast.classList.remove("is-visible");
    btnAuto.disabled = false;
    input.left = false;
    input.right = false;
    input.dragX = null;

    flightState = {
      w,
      h,
      x: w * (0.28 + Math.random() * 0.44),
      y: 96,
      vx: 0,
      vy: 1.05,
      swayT: 0,
      auto: false,
      landed: false,
      targetX: w * 0.5,
      roofY: h - 148,
      sparkles: [],
      stars: Array.from({ length: 42 }, () => ({
        x: Math.random() * w,
        y: Math.random() * (h * 0.65),
        r: 0.8 + Math.random() * 1.8,
        p: Math.random() * Math.PI * 2
      }))
    };

    const loop = () => {
      updateFlight();
      drawFlight();
      flightRaf = requestAnimationFrame(loop);
    };
    flightRaf = requestAnimationFrame(loop);
  }

  function stopFlight() {
    if (flightRaf) {
      cancelAnimationFrame(flightRaf);
      flightRaf = null;
    }
  }

  function updateFlight() {
    const s = flightState;
    if (!s) return;
    s.swayT += 0.035;

    if (!s.landed) {
      const wind = Math.sin(s.swayT) * 0.45;
      if (s.auto) {
        const dx = s.targetX - s.x;
        s.vx = Math.max(-4.5, Math.min(4.5, dx * 0.08));
        s.vy = 2.6;
      } else if (input.dragX !== null) {
        const dx = input.dragX - s.x;
        s.vx = Math.max(-5, Math.min(5, dx * 0.14));
        s.vy = 1.25;
      } else {
        let accel = wind;
        if (input.left) accel -= 2.8;
        if (input.right) accel += 2.8;
        s.vx = s.vx * 0.86 + accel * 0.25;
        s.vy = 1.15;
      }

      s.x += s.vx;
      s.y += s.vy;
      s.x = Math.max(36, Math.min(s.w - 36, s.x));

      if (s.y >= s.roofY - 38) {
        const dist = Math.abs(s.x - s.targetX);
        if (dist <= 56) {
          s.landed = true;
          s.x = s.targetX;
          s.y = s.roofY - 38;
          audio.playSuccess();
          flightToast.textContent = "Hạ cánh trúng ngôi sao rồi! ✨";
          flightToast.classList.add("is-visible");
          btnAuto.disabled = true;
          for (let i = 0; i < 28; i++) {
            const ang = (Math.PI * 2 * i) / 28;
            const spd = 2 + Math.random() * 4;
            s.sparkles.push({
              x: s.x,
              y: s.y + 10,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 1.5,
              life: 1,
              color: i % 2 === 0 ? "#ffd866" : "#ff8ba0"
            });
          }
          setTimeout(() => {
            if (currentStage === "flight") goToStage("stars");
          }, 1250);
        } else {
          // Gently bounce back up a bit so the user never feels stuck
          s.y = 104;
          s.x = s.w * (0.28 + Math.random() * 0.44);
          audio.playPop();
          flightToast.textContent = "Lệch chút xíu, thử lại hoặc bấm Tự hạ cánh nhé!";
          flightToast.classList.add("is-visible");
          setTimeout(() => {
            if (!s.landed) flightToast.classList.remove("is-visible");
          }, 1200);
        }
      }
    }

    for (const sp of s.sparkles) {
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.08;
      sp.life -= 0.022;
    }
    s.sparkles = s.sparkles.filter((sp) => sp.life > 0);
  }

  function drawStarShape(ctx, cx, cy, spikes, outerR, innerR, color) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawFlight() {
    const s = flightState;
    if (!s) return;
    const { w, h } = s;

    // Sky gradient
    const sky = fCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#090f24");
    sky.addColorStop(0.65, "#15254a");
    sky.addColorStop(1, "#21325e");
    fCtx.fillStyle = sky;
    fCtx.fillRect(0, 0, w, h);

    // Moon
    const moonX = w - 68;
    const moonY = 128;
    const moonGlow = fCtx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 72);
    moonGlow.addColorStop(0, "rgba(255, 240, 195, 0.55)");
    moonGlow.addColorStop(1, "rgba(255, 240, 195, 0)");
    fCtx.fillStyle = moonGlow;
    fCtx.beginPath();
    fCtx.arc(moonX, moonY, 72, 0, Math.PI * 2);
    fCtx.fill();
    fCtx.fillStyle = "#fff1c7";
    fCtx.beginPath();
    fCtx.arc(moonX, moonY, 26, 0, Math.PI * 2);
    fCtx.fill();

    // Twinkling stars
    for (const st of s.stars) {
      const a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(s.swayT * 2 + st.p));
      fCtx.fillStyle = `rgba(255, 248, 220, ${a})`;
      fCtx.beginPath();
      fCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      fCtx.fill();
    }

    // House + Snowy Roof + Chimney
    const roofY = s.roofY;
    const houseW = Math.min(w - 36, 320);
    const houseX = (w - houseW) / 2;

    // House body
    fCtx.fillStyle = "#2b1c26";
    fCtx.fillRect(houseX + 20, roofY + 26, houseW - 40, h - roofY);

    // Warm lit windows
    fCtx.fillStyle = "#ffd37a";
    fCtx.fillRect(houseX + 52, roofY + 56, 36, 36);
    fCtx.fillRect(houseX + houseW - 88, roofY + 56, 36, 36);
    fCtx.strokeStyle = "#5c3422";
    fCtx.lineWidth = 3;
    fCtx.strokeRect(houseX + 52, roofY + 56, 36, 36);
    fCtx.strokeRect(houseX + houseW - 88, roofY + 56, 36, 36);

    // Chimney
    const chimX = s.targetX + 58;
    fCtx.fillStyle = "#7b2d2e";
    fCtx.fillRect(chimX, roofY - 26, 34, 48);
    fCtx.fillStyle = "#eaf2ff";
    fCtx.beginPath();
    fCtx.roundRect(chimX - 4, roofY - 30, 42, 10, 5);
    fCtx.fill();

    // Roof
    fCtx.fillStyle = "#4d232c";
    fCtx.beginPath();
    fCtx.moveTo(houseX, roofY + 34);
    fCtx.lineTo(w / 2, roofY - 8);
    fCtx.lineTo(houseX + houseW, roofY + 34);
    fCtx.closePath();
    fCtx.fill();

    // Snow blanket on roof
    fCtx.strokeStyle = "#eef5ff";
    fCtx.lineWidth = 10;
    fCtx.lineCap = "round";
    fCtx.beginPath();
    fCtx.moveTo(houseX + 4, roofY + 32);
    fCtx.quadraticCurveTo(w / 2, roofY - 12, houseX + houseW - 4, roofY + 32);
    fCtx.stroke();

    // Glowing Star Landing Target
    const pulse = 1 + 0.14 * Math.sin(s.swayT * 3);
    const tGlow = fCtx.createRadialGradient(s.targetX, roofY - 2, 4, s.targetX, roofY - 2, 46 * pulse);
    tGlow.addColorStop(0, "rgba(246, 201, 103, 0.85)");
    tGlow.addColorStop(1, "rgba(246, 201, 103, 0)");
    fCtx.fillStyle = tGlow;
    fCtx.beginPath();
    fCtx.arc(s.targetX, roofY - 2, 46 * pulse, 0, Math.PI * 2);
    fCtx.fill();
    drawStarShape(fCtx, s.targetX, roofY - 4, 5, 16 * pulse, 7 * pulse, "#ffe07d");

    // Santa with Parachute
    const tilt = Math.max(-0.22, Math.min(0.22, s.vx * 0.05));
    fCtx.save();
    fCtx.translate(s.x, s.y);
    fCtx.rotate(tilt);

    if (!s.landed) {
      // Parachute cords
      fCtx.strokeStyle = "rgba(255,245,225,0.75)";
      fCtx.lineWidth = 1.5;
      fCtx.beginPath();
      fCtx.moveTo(-26, -24);
      fCtx.lineTo(-8, 6);
      fCtx.moveTo(26, -24);
      fCtx.lineTo(8, 6);
      fCtx.moveTo(0, -26);
      fCtx.lineTo(0, 6);
      fCtx.stroke();

      // Parachute canopy
      fCtx.fillStyle = "#d62d3d";
      fCtx.beginPath();
      fCtx.arc(0, -24, 28, Math.PI, 0);
      fCtx.closePath();
      fCtx.fill();
      fCtx.fillStyle = "#fff5e1";
      fCtx.beginPath();
      fCtx.arc(0, -24, 28, Math.PI * 1.33, Math.PI * 1.67);
      fCtx.lineTo(0, -24);
      fCtx.closePath();
      fCtx.fill();
      fCtx.strokeStyle = "#f6c967";
      fCtx.lineWidth = 2;
      fCtx.beginPath();
      fCtx.moveTo(-28, -24);
      fCtx.lineTo(28, -24);
      fCtx.stroke();
    }

    // Santa body
    fCtx.fillStyle = "#c82333";
    fCtx.beginPath();
    fCtx.roundRect(-12, 8, 24, 24, 9);
    fCtx.fill();
    // Belt
    fCtx.fillStyle = "#2b1a14";
    fCtx.fillRect(-12, 21, 24, 4);
    fCtx.fillStyle = "#f6c967";
    fCtx.fillRect(-4, 20, 8, 6);
    // Head
    fCtx.fillStyle = "#ffd8b8";
    fCtx.beginPath();
    fCtx.arc(0, 2, 10, 0, Math.PI * 2);
    fCtx.fill();
    // Beard
    fCtx.fillStyle = "#fff";
    fCtx.beginPath();
    fCtx.arc(0, 7, 9, 0, Math.PI);
    fCtx.fill();
    // Hat
    fCtx.fillStyle = "#c82333";
    fCtx.beginPath();
    fCtx.moveTo(-10, -3);
    fCtx.lineTo(2, -16);
    fCtx.lineTo(10, -3);
    fCtx.closePath();
    fCtx.fill();
    fCtx.fillStyle = "#fff";
    fCtx.beginPath();
    fCtx.arc(2, -16, 3.5, 0, Math.PI * 2);
    fCtx.fill();
    fCtx.restore();

    // Sparkles on landing
    for (const sp of s.sparkles) {
      fCtx.globalAlpha = Math.max(0, sp.life);
      fCtx.fillStyle = sp.color;
      fCtx.beginPath();
      fCtx.arc(sp.x, sp.y, 4, 0, Math.PI * 2);
      fCtx.fill();
    }
    fCtx.globalAlpha = 1;
  }

  // Flight controls
  function bindHoldButton(btn, key) {
    const down = (e) => {
      e.preventDefault();
      input[key] = true;
      btn.classList.add("is-pressed");
    };
    const up = () => {
      input[key] = false;
      btn.classList.remove("is-pressed");
    };
    btn.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    btn.addEventListener("pointercancel", up);
    btn.addEventListener("pointerleave", up);
  }
  bindHoldButton(btnLeft, "left");
  bindHoldButton(btnRight, "right");

  flightCanvas.addEventListener("pointerdown", (e) => {
    const rect = flightCanvas.getBoundingClientRect();
    input.dragX = e.clientX - rect.left;
  });
  flightCanvas.addEventListener("pointermove", (e) => {
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    const rect = flightCanvas.getBoundingClientRect();
    input.dragX = e.clientX - rect.left;
  });
  window.addEventListener("pointerup", () => {
    input.dragX = null;
  });

  window.addEventListener("keydown", (e) => {
    if (currentStage !== "flight") return;
    if (e.key === "ArrowLeft") input.left = true;
    if (e.key === "ArrowRight") input.right = true;
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") input.left = false;
    if (e.key === "ArrowRight") input.right = false;
  });

  btnAuto.addEventListener("click", () => {
    if (!flightState || flightState.landed) return;
    flightState.auto = true;
    audio.playPop();
  });

  // ============================================================
  // STAGE 2 · LIGHT THE 5 STARS
  // ============================================================
  const STAR_POSITIONS = [
    { x: 50, y: 10 },
    { x: 40, y: 36 },
    { x: 61, y: 44 },
    { x: 32, y: 63 },
    { x: 68, y: 68 }
  ];

  const treeWrap = document.getElementById("tree-wrap");
  const starsProgress = document.getElementById("stars-progress");
  const starCaption = document.getElementById("star-caption");
  const btnToGift = document.getElementById("btn-to-gift");
  let litCount = 0;

  function initStarsStage() {
    litCount = 0;
    btnToGift.hidden = true;
    starCaption.textContent = "Chạm vào 5 ngôi sao trên cây thông để mở khóa hộp quà nhé ✨";
    treeWrap.querySelectorAll(".star-btn").forEach((n) => n.remove());
    starsProgress.innerHTML = "";

    STAR_POSITIONS.forEach((pos, idx) => {
      const dot = document.createElement("span");
      dot.className = "progress-dot";
      dot.dataset.idx = idx;
      starsProgress.appendChild(dot);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "star-btn";
      btn.style.left = `${pos.x}%`;
      btn.style.top = `${pos.y}%`;
      btn.textContent = "★";
      btn.setAttribute("aria-label", `Thắp ngôi sao ${idx + 1}`);
      btn.addEventListener("click", () => {
        if (btn.classList.contains("is-lit")) return;
        btn.classList.add("is-lit");
        starsProgress.children[idx].classList.add("is-lit");
        audio.playChime(litCount);
        starCaption.textContent = cfg.starCaptions[idx] || "Một ngôi sao nữa đã sáng!";
        litCount++;
        if (litCount === STAR_POSITIONS.length) {
          audio.playSuccess();
          btnToGift.hidden = false;
        }
      });
      treeWrap.appendChild(btn);
    });
  }

  btnToGift.addEventListener("click", () => {
    audio.playPop();
    goToStage("gift");
  });

  // ============================================================
  // STAGE 3 · GIFT BOX (TAP TO OPEN, NO PASSCODE)
  // ============================================================
  const giftArea = document.getElementById("gift-area");
  const giftBurst = document.getElementById("gift-burst");
  const btnOpenGift = document.getElementById("btn-open-gift");
  let giftOpened = false;

  function resetGiftStage() {
    giftOpened = false;
    giftArea.classList.remove("is-open");
    giftBurst.innerHTML = "";
    btnOpenGift.disabled = false;
    btnOpenGift.textContent = "Mở hộp quà 🎁";
  }

  function triggerOpenGift() {
    if (giftOpened) return;
    giftOpened = true;
    giftArea.classList.add("is-open");
    btnOpenGift.disabled = true;
    btnOpenGift.textContent = "Đang mở quà... ✨";
    audio.playPop();
    audio.playSuccess();

    const colors = ["#ffd866", "#ff8ba0", "#ffffff", "#f6c967", "#e04352"];
    for (let i = 0; i < 24; i++) {
      const p = document.createElement("span");
      p.className = "gift-particle";
      const angle = (Math.PI * 2 * i) / 24;
      const dist = 70 + Math.random() * 85;
      p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      p.style.setProperty("--dy", `${Math.sin(angle) * dist - 40}px`);
      p.style.background = colors[i % colors.length];
      p.style.width = `${6 + Math.random() * 6}px`;
      p.style.height = p.style.width;
      giftBurst.appendChild(p);
    }

    setTimeout(() => {
      if (currentStage === "gift") goToStage("tunnel");
    }, 1300);
  }

  giftArea.addEventListener("click", triggerOpenGift);
  giftArea.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") triggerOpenGift();
  });
  btnOpenGift.addEventListener("click", triggerOpenGift);

  // ============================================================
  // STAGE 4 · 3D MEMORY TUNNEL
  // ============================================================
  const tunnelCanvas = document.getElementById("tunnel-canvas");
  const tCtx = tunnelCanvas.getContext("2d");
  const btnTunnelPause = document.getElementById("btn-tunnel-pause");
  const btnTunnelSkip = document.getElementById("btn-tunnel-skip");
  const tunnelCaption = document.getElementById("tunnel-caption");
  const tunnelBarFill = document.getElementById("tunnel-bar-fill");

  let tunnelRaf = null;
  let tunnelPaused = false;
  let tunnelTime = 0;
  let tunnelLastTs = 0;
  const TUNNEL_DURATION = 16; // seconds
  const memoryImages = {};

  // Preload optional user photos from config.js
  cfg.memories.forEach((m, i) => {
    if (m.imageUrl) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = m.imageUrl;
      memoryImages[i] = img;
    }
  });

  function resizeTunnel() {
    const rect = tunnelCanvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    tunnelCanvas.width = rect.width * dpr;
    tunnelCanvas.height = rect.height * dpr;
    tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: rect.width, h: rect.height };
  }

  function startTunnel() {
    resizeTunnel();
    tunnelPaused = false;
    tunnelTime = 0;
    tunnelLastTs = performance.now();
    btnTunnelPause.textContent = "Tạm dừng";
    tunnelBarFill.style.width = "0%";

    const loop = (ts) => {
      const dt = Math.min(0.05, (ts - tunnelLastTs) / 1000);
      tunnelLastTs = ts;
      if (!tunnelPaused) {
        tunnelTime += dt;
      }
      drawTunnel(tunnelTime);

      const pct = Math.min(100, (tunnelTime / TUNNEL_DURATION) * 100);
      tunnelBarFill.style.width = `${pct}%`;

      const activeIdx = Math.min(
        cfg.memories.length - 1,
        Math.floor((tunnelTime / TUNNEL_DURATION) * cfg.memories.length)
      );
      tunnelCaption.textContent = cfg.memories[activeIdx].title;

      if (tunnelTime >= TUNNEL_DURATION) {
        goToStage("chibi");
        return;
      }
      tunnelRaf = requestAnimationFrame(loop);
    };
    tunnelRaf = requestAnimationFrame(loop);
  }

  function stopTunnel() {
    if (tunnelRaf) {
      cancelAnimationFrame(tunnelRaf);
      tunnelRaf = null;
    }
  }

  function wrapTextCanvas(ctx, text, x, y, maxW, lineH) {
    const words = text.split(" ");
    let line = "";
    const lines = [];
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    const startY = y - ((lines.length - 1) * lineH) / 2;
    lines.forEach((l, i) => ctx.fillText(l, x, startY + i * lineH));
  }

  function drawPocketWatch(ctx, x, y, r, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = "rgba(246, 201, 103, 0.72)";
    ctx.fillStyle = "rgba(255, 240, 205, 0.14)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hands
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * r * 0.65, Math.sin(angle) * r * 0.65);
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle * 0.25) * r * 0.42, Math.sin(angle * 0.25) * r * 0.42);
    ctx.stroke();
    ctx.restore();
  }

  function drawTunnel(t) {
    const rect = tunnelCanvas.parentElement.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const cx = w / 2;
    const cy = h * 0.48;

    const bg = tCtx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(w, h) * 0.78);
    bg.addColorStop(0, "#2f2448");
    bg.addColorStop(0.55, "#111933");
    bg.addColorStop(1, "#050712");
    tCtx.fillStyle = bg;
    tCtx.fillRect(0, 0, w, h);

    // Glowing perspective rings
    const ringCount = 12;
    for (let i = 0; i < ringCount; i++) {
      const z = ((i / ringCount) + t * 0.24) % 1;
      const scale = Math.pow(z, 2.2);
      const r = 18 + scale * Math.max(w, h) * 0.72;
      tCtx.strokeStyle = `rgba(246, 201, 103, ${(1 - z) * 0.42 + 0.08})`;
      tCtx.lineWidth = 1.2 + scale * 3;
      tCtx.beginPath();
      tCtx.arc(cx, cy, r, 0, Math.PI * 2);
      tCtx.stroke();
    }

    // Tunnel radial guide lines
    tCtx.strokeStyle = "rgba(255, 224, 150, 0.12)";
    tCtx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + t * 0.08;
      tCtx.beginPath();
      tCtx.moveTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16);
      tCtx.lineTo(cx + Math.cos(a) * w, cy + Math.sin(a) * h);
      tCtx.stroke();
    }

    // Floating golden pocket watches
    for (let i = 0; i < 4; i++) {
      const z = ((i * 0.25) + t * 0.18) % 1;
      const ang = i * 1.57 + 0.6 + t * 0.25;
      const dist = 36 + Math.pow(z, 1.9) * (w * 0.62);
      const wx = cx + Math.cos(ang) * dist;
      const wy = cy + Math.sin(ang) * dist * 0.8;
      const wr = 6 + z * 16;
      tCtx.globalAlpha = Math.sin(z * Math.PI);
      drawPocketWatch(tCtx, wx, wy, wr, t * 2 + i);
    }
    tCtx.globalAlpha = 1;

    // Flying memory cards
    const count = cfg.memories.length;
    const cardPeriod = TUNNEL_DURATION / count;
    const iconMap = {
      tree: "🎄",
      gift: "🎁",
      star: "⭐",
      heart: "♥",
      sparkle: "✨",
      bell: "🔔"
    };

    const drawList = [];
    for (let i = 0; i < count; i++) {
      const appearAt = i * cardPeriod - 0.8;
      const age = t - appearAt;
      const life = cardPeriod * 1.75;
      if (age > 0 && age < life) {
        drawList.push({ i, z: age / life });
      }
    }
    drawList.sort((a, b) => a.z - b.z);

    for (const item of drawList) {
      const m = cfg.memories[item.i];
      const z = item.z;
      const eased = Math.pow(z, 1.65);
      const side = item.i % 2 === 0 ? -1 : 1;
      const cardW = 110 + eased * 180;
      const cardH = cardW * 1.18;
      const x = cx + side * (18 + Math.sin(z * Math.PI) * 32) * (1 - z * 0.35);
      const y = cy + (item.i % 3 - 1) * 14 * (1 - z);
      const alpha = z < 0.16 ? z / 0.16 : z > 0.8 ? (1 - z) / 0.2 : 1;

      tCtx.save();
      tCtx.globalAlpha = Math.max(0, Math.min(1, alpha));
      tCtx.translate(x, y);
      tCtx.rotate(side * (0.06 - z * 0.04));

      // Frame
      tCtx.fillStyle = "#fff6e5";
      tCtx.shadowColor = "rgba(0,0,0,0.45)";
      tCtx.shadowBlur = 18;
      tCtx.beginPath();
      tCtx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 14);
      tCtx.fill();
      tCtx.shadowBlur = 0;

      const pad = Math.max(7, cardW * 0.05);
      const imgH = cardH * 0.68;
      const imgObj = memoryImages[item.i];

      tCtx.save();
      tCtx.beginPath();
      tCtx.roundRect(-cardW / 2 + pad, -cardH / 2 + pad, cardW - pad * 2, imgH, 9);
      tCtx.clip();

      if (imgObj && imgObj.complete && imgObj.naturalWidth > 0) {
        tCtx.drawImage(imgObj, -cardW / 2 + pad, -cardH / 2 + pad, cardW - pad * 2, imgH);
      } else {
        const pal = m.palette || ["#7c1d2e", "#2b1322"];
        const pg = tCtx.createLinearGradient(0, -cardH / 2, 0, -cardH / 2 + imgH);
        pg.addColorStop(0, pal[0]);
        pg.addColorStop(1, pal[1]);
        tCtx.fillStyle = pg;
        tCtx.fillRect(-cardW / 2 + pad, -cardH / 2 + pad, cardW - pad * 2, imgH);

        tCtx.font = `${Math.round(cardW * 0.26)}px sans-serif`;
        tCtx.textAlign = "center";
        tCtx.textBaseline = "middle";
        tCtx.fillStyle = "#ffe6a7";
        tCtx.fillText(iconMap[m.icon] || "✨", 0, -cardH / 2 + pad + imgH * 0.5);
      }
      tCtx.restore();

      // Caption area on postcard
      tCtx.fillStyle = "#3c261d";
      tCtx.textAlign = "center";
      tCtx.textBaseline = "middle";
      const textTop = -cardH / 2 + pad + imgH + (cardH - imgH - pad) * 0.36;
      tCtx.font = `700 ${Math.max(10, Math.round(cardW * 0.068))}px "Be Vietnam Pro", sans-serif`;
      tCtx.fillText(m.title, 0, textTop);
      tCtx.fillStyle = "#6a4c3b";
      tCtx.font = `400 ${Math.max(8, Math.round(cardW * 0.048))}px "Be Vietnam Pro", sans-serif`;
      wrapTextCanvas(tCtx, m.caption, 0, textTop + cardW * 0.09, cardW - pad * 3, cardW * 0.06);

      tCtx.restore();
    }
  }

  btnTunnelPause.addEventListener("click", () => {
    tunnelPaused = !tunnelPaused;
    btnTunnelPause.textContent = tunnelPaused ? "Tiếp tục" : "Tạm dừng";
  });

  btnTunnelSkip.addEventListener("click", () => {
    audio.playPageTurn();
    goToStage("chibi");
  });

  // ============================================================
  // STAGE 5 · CHIBI COUPLE & ARCH LIGHTS
  // ============================================================
  const archLights = document.getElementById("arch-lights");
  const chibiScene = document.getElementById("chibi-scene");
  let chibiInitialized = false;

  function initChibiHearts() {
    if (chibiInitialized) return;
    chibiInitialized = true;

    // Warm fairy lights along arch curve
    for (let i = 0; i <= 8; i++) {
      const angle = Math.PI + (i / 8) * Math.PI;
      const r = 117;
      const lx = 122 + Math.cos(angle) * r - 5;
      const ly = 117 + Math.sin(angle) * r - 5;
      const dot = document.createElement("span");
      dot.className = "arch-dot";
      dot.style.left = `${lx}px`;
      dot.style.top = `${ly}px`;
      dot.style.animationDelay = `${(i * 0.22).toFixed(2)}s`;
      if (i % 2 === 1) {
        dot.style.background = "#ff8ba0";
        dot.style.boxShadow = "0 0 12px #ff8ba0";
      }
      archLights.appendChild(dot);
    }

    // Floating hearts
    for (let i = 0; i < 6; i++) {
      const h = document.createElement("span");
      h.className = "floating-heart";
      h.textContent = i % 2 === 0 ? "♥" : "✦";
      h.style.left = `${18 + i * 13}%`;
      h.style.bottom = `${72 + (i % 3) * 18}px`;
      h.style.animationDelay = `${(i * 0.55).toFixed(2)}s`;
      chibiScene.appendChild(h);
    }
  }

  document.getElementById("btn-to-letter").addEventListener("click", () => {
    audio.playPageTurn();
    goToStage("letter");
  });

  // ============================================================
  // LOVE LETTER + DOWNLOADABLE PNG CARD
  // ============================================================
  const letterBody = document.getElementById("letter-body");
  const letterCounter = document.getElementById("letter-counter");
  const btnPrev = document.getElementById("btn-prev-page");
  const btnNext = document.getElementById("btn-next-page");
  let pageIndex = 0;

  function renderLetterPage(animate = false) {
    const total = cfg.letterPages.length;
    const apply = () => {
      letterBody.textContent = cfg.letterPages[pageIndex];
      letterCounter.textContent = `${pageIndex + 1} / ${total}`;
      btnPrev.disabled = pageIndex === 0;
      btnNext.disabled = pageIndex === total - 1;
      letterBody.classList.remove("is-switching");
    };
    if (animate) {
      letterBody.classList.add("is-switching");
      setTimeout(apply, 180);
    } else {
      apply();
    }
  }

  btnPrev.addEventListener("click", () => {
    if (pageIndex <= 0) return;
    pageIndex--;
    audio.playPageTurn();
    renderLetterPage(true);
  });

  btnNext.addEventListener("click", () => {
    if (pageIndex >= cfg.letterPages.length - 1) return;
    pageIndex++;
    audio.playPageTurn();
    renderLetterPage(true);
  });

  document.getElementById("btn-replay").addEventListener("click", () => {
    pageIndex = 0;
    audio.playPop();
    goToStage("intro");
  });

  // Render crisp 1080x1920 Christmas greeting card PNG
  document.getElementById("btn-save-card").addEventListener("click", () => {
    const c = document.createElement("canvas");
    c.width = 1080;
    c.height = 1920;
    const ctx = c.getContext("2d");

    // Deep winter background
    const bg = ctx.createLinearGradient(0, 0, 0, c.height);
    bg.addColorStop(0, "#0b1328");
    bg.addColorStop(0.5, "#192647");
    bg.addColorStop(1, "#2a1627");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);

    // Subtle snowflakes
    for (let i = 0; i < 85; i++) {
      const sx = (i * 197) % c.width;
      const sy = (i * 313) % c.height;
      const sr = 2 + (i % 5) * 1.4;
      ctx.fillStyle = `rgba(255, 248, 232, ${0.18 + (i % 6) * 0.08})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer gold frame
    ctx.strokeStyle = "rgba(246, 201, 103, 0.55)";
    ctx.lineWidth = 4;
    ctx.strokeRect(54, 54, c.width - 108, c.height - 108);

    // Parchment center card
    ctx.fillStyle = "#fbf1da";
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 45;
    ctx.beginPath();
    ctx.roundRect(108, 260, c.width - 216, 1400, 44);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Inner dashed border
    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = "rgba(155, 109, 57, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(136, 288, c.width - 272, 1344, 30);
    ctx.stroke();
    ctx.restore();

    // Header
    ctx.fillStyle = "#a51827";
    ctx.textAlign = "center";
    ctx.font = '700 34px "Be Vietnam Pro", sans-serif';
    ctx.fillText("GIÁNG SINH AN LÀNH · 2026", c.width / 2, 405);

    drawStarShape(ctx, c.width / 2, 495, 5, 42, 18, "#e6a93f");

    ctx.fillStyle = "#3c261d";
    ctx.font = '700 72px "Playfair Display", Georgia, serif';
    ctx.fillText(`Gửi ${cfg.recipientName}`, c.width / 2, 625);

    // Message wrapped nicely
    ctx.font = '500 44px "Playfair Display", Georgia, serif';
    ctx.fillStyle = "#462d22";
    const lines = [];
    const words = cfg.cardSummary.split(" ");
    let line = "";
    const maxW = 730;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);

    const startY = 820;
    const lineH = 78;
    lines.forEach((l, idx) => {
      ctx.fillText(l, c.width / 2, startY + idx * lineH);
    });

    // Signature
    ctx.fillStyle = "#a51827";
    ctx.font = '700 66px "Dancing Script", cursive';
    ctx.fillText(`${cfg.senderName} ♥ ${cfg.recipientName}`, c.width / 2, 1465);

    ctx.fillStyle = "#7a5b48";
    ctx.font = '600 28px "Be Vietnam Pro", sans-serif';
    ctx.fillText("Đêm Noel của em", c.width / 2, 1540);

    // Trigger download
    const a = document.createElement("a");
    a.download = "thiep-noel-bun-bon.png";
    a.href = c.toDataURL("image/png");
    a.click();
    audio.playSuccess();
  });
})();
