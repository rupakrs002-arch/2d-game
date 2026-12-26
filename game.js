const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;
const CENTER_X = GAME_WIDTH / 2;
const CENTER_Y = GAME_HEIGHT / 2;

/**
 * Shared game state for Horology Planisphere.
 */
const state = {
  canvas: null,
  ctx: null,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  scale: 1,
  initialized: false,
  mode: "menu",
  soundEnabled: true,
  selectedLevel: 1,
  lastTime: 0,
  elapsed: 0,
  gears: [],
  motes: [],
  bgStars: [],
};

/**
 * Keeps the canvas responsive while preserving the 1280x720 internal resolution.
 */
function resizeCanvas() {
  if (!state.canvas) return;

  const viewportWidth = window.innerWidth - 24;
  const viewportHeight = window.innerHeight - 24;
  const scale = Math.min(
    viewportWidth / GAME_WIDTH,
    viewportHeight / GAME_HEIGHT
  );

  state.scale = Math.max(scale, 0.1);
  state.canvas.style.width = `${Math.floor(GAME_WIDTH * state.scale)}px`;
  state.canvas.style.height = `${Math.floor(GAME_HEIGHT * state.scale)}px`;
}

/**
 * Creates the mechanical gears, background stars, and glowing magical motes.
 * All positions and radii are kept strictly inside 1280x720.
 */
function buildSceneData() {
  // Large & medium interlocking mechanical gears inside the pocketwatch interior
  state.gears = [
    // Main background centerpiece gear
    {
      x: CENTER_X,
      y: CENTER_Y,
      outerRadius: 215,
      innerRadius: 185,
      teeth: 28,
      toothDepth: 14,
      spokes: 6,
      speed: 0.08,
      angle: 0,
      color: "#3f2e1f",
      rimColor: "#8c6538",
      hubRadius: 34,
    },
    // Upper-left large bronze gear
    {
      x: CENTER_X - 185,
      y: CENTER_Y - 115,
      outerRadius: 108,
      innerRadius: 88,
      teeth: 16,
      toothDepth: 11,
      spokes: 5,
      speed: -0.18,
      angle: 0.25,
      color: "#4a331d",
      rimColor: "#a8793e",
      hubRadius: 20,
    },
    // Lower-right large bronze gear
    {
      x: CENTER_X + 185,
      y: CENTER_Y + 115,
      outerRadius: 112,
      innerRadius: 92,
      teeth: 16,
      toothDepth: 11,
      spokes: 5,
      speed: -0.16,
      angle: 0.6,
      color: "#46301b",
      rimColor: "#9e7139",
      hubRadius: 22,
    },
    // Upper-right golden accent gear
    {
      x: CENTER_X + 150,
      y: CENTER_Y - 125,
      outerRadius: 72,
      innerRadius: 58,
      teeth: 12,
      toothDepth: 9,
      spokes: 4,
      speed: 0.28,
      angle: 0.1,
      color: "#5f4321",
      rimColor: "#d6ad5c",
      hubRadius: 14,
    },
    // Lower-left golden accent gear
    {
      x: CENTER_X - 155,
      y: CENTER_Y + 120,
      outerRadius: 76,
      innerRadius: 62,
      teeth: 12,
      toothDepth: 9,
      spokes: 4,
      speed: 0.26,
      angle: 0.4,
      color: "#5a3f20",
      rimColor: "#cfa453",
      hubRadius: 15,
    },
    // Left corner flank gear (outside inner bezel, inside screen)
    {
      x: 165,
      y: 360,
      outerRadius: 118,
      innerRadius: 96,
      teeth: 18,
      toothDepth: 12,
      spokes: 6,
      speed: 0.12,
      angle: 0,
      color: "#2b211a",
      rimColor: "#6e5130",
      hubRadius: 20,
    },
    // Right corner flank gear (outside inner bezel, inside screen)
    {
      x: 1115,
      y: 360,
      outerRadius: 118,
      innerRadius: 96,
      teeth: 18,
      toothDepth: 12,
      spokes: 6,
      speed: -0.12,
      angle: 0.15,
      color: "#2b211a",
      rimColor: "#6e5130",
      hubRadius: 20,
    },
  ];

  // Subtle atmospheric stars inside the canvas bounds
  state.bgStars = [];
  for (let i = 0; i < 65; i++) {
    const angle = (i * 137.5 * Math.PI) / 180;
    const dist = 350 + (i % 7) * 42;
    const x = CENTER_X + Math.cos(angle) * dist;
    const y = CENTER_Y + Math.sin(angle) * (dist * 0.58);
    if (x > 24 && x < GAME_WIDTH - 24 && y > 24 && y < GAME_HEIGHT - 24) {
      state.bgStars.push({
        x,
        y,
        r: (i % 3) * 0.7 + 0.8,
        phase: i * 0.9,
        speed: 0.8 + (i % 4) * 0.35,
      });
    }
  }

  // Glowing magical motes drifting inside the pocketwatch interior
  state.motes = [];
  for (let i = 0; i < 24; i++) {
    const baseAngle = (i / 24) * Math.PI * 2;
    const radius = 95 + (i % 5) * 42;
    state.motes.push({
      baseAngle,
      radius,
      orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.08 + (i % 3) * 0.04),
      size: 1.8 + (i % 3) * 1.1,
      phase: i * 1.3,
      hue: i % 3 === 0 ? "gold" : "cyan",
    });
  }
}

/**
 * Draws the deep dark-blue atmospheric background and vignette.
 */
function drawBackground(ctx) {
  const bg = ctx.createRadialGradient(
    CENTER_X,
    CENTER_Y,
    60,
    CENTER_X,
    CENTER_Y,
    760
  );
  bg.addColorStop(0, "#142642");
  bg.addColorStop(0.45, "#0d182d");
  bg.addColorStop(1, "#060b14");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle corner nebula glow in dark sapphire blue
  const leftGlow = ctx.createRadialGradient(200, 180, 10, 200, 180, 320);
  leftGlow.addColorStop(0, "rgba(44, 98, 168, 0.16)");
  leftGlow.addColorStop(1, "rgba(44, 98, 168, 0)");
  ctx.fillStyle = leftGlow;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  const rightGlow = ctx.createRadialGradient(1080, 540, 10, 1080, 540, 320);
  rightGlow.addColorStop(0, "rgba(184, 128, 56, 0.12)");
  rightGlow.addColorStop(1, "rgba(184, 128, 56, 0)");
  ctx.fillStyle = rightGlow;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Twinkling background stars
  for (const star of state.bgStars) {
    const twinkle =
      0.35 + 0.45 * Math.sin(state.elapsed * star.speed + star.phase);
    ctx.fillStyle = `rgba(218, 232, 255, ${twinkle.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draws a single mechanical gear with teeth, rim, spokes, and hub.
 */
function drawGear(ctx, gear) {
  ctx.save();
  ctx.translate(gear.x, gear.y);
  ctx.rotate(gear.angle);

  const { outerRadius, innerRadius, teeth, toothDepth, spokes, hubRadius } =
    gear;
  const step = (Math.PI * 2) / teeth;

  // Gear tooth silhouette
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.2;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.68;
    const a4 = a0 + step * 0.8;

    const rBase = outerRadius - toothDepth;
    const rTip = outerRadius;

    if (i === 0) {
      ctx.moveTo(Math.cos(a0) * rBase, Math.sin(a0) * rBase);
    } else {
      ctx.lineTo(Math.cos(a0) * rBase, Math.sin(a0) * rBase);
    }
    ctx.lineTo(Math.cos(a1) * rBase, Math.sin(a1) * rBase);
    ctx.lineTo(Math.cos(a2) * rTip, Math.sin(a2) * rTip);
    ctx.lineTo(Math.cos(a3) * rTip, Math.sin(a3) * rTip);
    ctx.lineTo(Math.cos(a4) * rBase, Math.sin(a4) * rBase);
  }
  ctx.closePath();

  // Metallic gear fill
  const fillGrad = ctx.createLinearGradient(
    -outerRadius,
    -outerRadius,
    outerRadius,
    outerRadius
  );
  fillGrad.addColorStop(0, gear.rimColor);
  fillGrad.addColorStop(0.5, gear.color);
  fillGrad.addColorStop(1, "#1e1610");

  ctx.fillStyle = fillGrad;
  ctx.fill();

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(235, 198, 120, 0.45)";
  ctx.stroke();

  // Cut out inner ring to form spokes
  ctx.fillStyle = "#0b1426";
  ctx.beginPath();
  ctx.arc(0, 0, innerRadius - 8, 0, Math.PI * 2);
  ctx.fill();

  // Spokes
  ctx.strokeStyle = fillGrad;
  ctx.lineWidth = Math.max(8, outerRadius * 0.09);
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(
      Math.cos(a) * (innerRadius - 6),
      Math.sin(a) * (innerRadius - 6)
    );
    ctx.stroke();
  }

  // Inner metallic ring outline
  ctx.strokeStyle = gear.rimColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, innerRadius - 8, 0, Math.PI * 2);
  ctx.stroke();

  // Center hub
  const hubGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, hubRadius);
  hubGrad.addColorStop(0, "#f0ce84");
  hubGrad.addColorStop(0.5, gear.rimColor);
  hubGrad.addColorStop(1, "#2a1d12");

  ctx.fillStyle = hubGrad;
  ctx.beginPath();
  ctx.arc(0, 0, hubRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#0d1729";
  ctx.beginPath();
  ctx.arc(0, 0, hubRadius * 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the metallic circular pocketwatch casing and interior frames.
 */
function drawWatchFrames(ctx) {
  ctx.save();
  ctx.translate(CENTER_X, CENTER_Y);

  // Outer pocketwatch bezel shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
  ctx.beginPath();
  ctx.arc(0, 6, 336, 0, Math.PI * 2);
  ctx.fill();

  // Outer bronze/gold metallic rim
  const outerRim = ctx.createLinearGradient(-330, -330, 330, 330);
  outerRim.addColorStop(0, "#e5be73");
  outerRim.addColorStop(0.28, "#8c6130");
  outerRim.addColorStop(0.55, "#422c18");
  outerRim.addColorStop(0.8, "#c29248");
  outerRim.addColorStop(1, "#6b4722");

  ctx.fillStyle = outerRim;
  ctx.beginPath();
  ctx.arc(0, 0, 330, 0, Math.PI * 2);
  ctx.fill();

  // Dark recess inside the outer bezel
  const innerFace = ctx.createRadialGradient(0, 0, 40, 0, 0, 304);
  innerFace.addColorStop(0, "#172b4d");
  innerFace.addColorStop(0.65, "#0d182b");
  innerFace.addColorStop(1, "#070c16");

  ctx.fillStyle = innerFace;
  ctx.beginPath();
  ctx.arc(0, 0, 302, 0, Math.PI * 2);
  ctx.fill();

  // Rivets around the outer bezel
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rx = Math.cos(a) * 316;
    const ry = Math.sin(a) * 316;
    const rivet = ctx.createRadialGradient(rx - 1.5, ry - 1.5, 0.5, rx, ry, 5);
    rivet.addColorStop(0, "#f5dc9f");
    rivet.addColorStop(0.6, "#9c7036");
    rivet.addColorStop(1, "#332211");
    ctx.fillStyle = rivet;
    ctx.beginPath();
    ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Secondary inner metallic ring
  ctx.strokeStyle = "rgba(218, 175, 96, 0.65)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 294, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(138, 98, 48, 0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 250, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws the golden clock decorations, ticks, Roman numerals, and ornate hands.
 */
function drawClockDecorations(ctx) {
  ctx.save();
  ctx.translate(CENTER_X, CENTER_Y);

  // Minute tick marks
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const isHour = i % 5 === 0;
    const rOuter = 290;
    const rInner = isHour ? 274 : 282;

    ctx.strokeStyle = isHour
      ? "rgba(235, 196, 112, 0.85)"
      : "rgba(196, 152, 82, 0.45)";
    ctx.lineWidth = isHour ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * rInner, Math.sin(a) * rInner);
    ctx.lineTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
    ctx.stroke();
  }

  // Roman numerals around the dial
  const numerals = [
    "XII",
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
  ];
  ctx.fillStyle = "#ebd08e";
  ctx.font = 'bold 20px Georgia, "Times New Roman", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < numerals.length; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const rx = Math.cos(a) * 262;
    const ry = Math.sin(a) * 262;
    ctx.fillText(numerals[i], rx, ry);
  }

  // Cardinal golden diamond ornaments
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = "#d9b05d";
    ctx.beginPath();
    ctx.moveTo(0, -242);
    ctx.lineTo(7, -230);
    ctx.lineTo(0, -218);
    ctx.lineTo(-7, -230);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Decorative ornate clock hands
  const minuteAngle = state.elapsed * 0.04 - Math.PI / 3;
  const hourAngle = state.elapsed * 0.008 + Math.PI / 4;

  // Hour hand
  ctx.save();
  ctx.rotate(hourAngle);
  ctx.fillStyle = "#c99a49";
  ctx.strokeStyle = "#f2d692";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-6, 22);
  ctx.lineTo(-4, -125);
  ctx.lineTo(0, -155);
  ctx.lineTo(4, -125);
  ctx.lineTo(6, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Minute hand
  ctx.save();
  ctx.rotate(minuteAngle);
  ctx.fillStyle = "#e3ba68";
  ctx.strokeStyle = "#fff0c2";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-4, 28);
  ctx.lineTo(-2.5, -195);
  ctx.lineTo(0, -225);
  ctx.lineTo(2.5, -195);
  ctx.lineTo(4, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Draws glowing magical rings, drifting arcane motes, and the center core gem.
 */
function drawMagicalDetails(ctx) {
  const pulse = 0.72 + 0.28 * Math.sin(state.elapsed * 2.1);

  ctx.save();
  ctx.translate(CENTER_X, CENTER_Y);

  // Faint glowing cyan arcane ring
  ctx.save();
  ctx.rotate(-state.elapsed * 0.05);
  ctx.strokeStyle = `rgba(92, 206, 255, ${(0.22 * pulse).toFixed(3)})`;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([12, 10, 4, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, 165, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Outer golden shimmer ring
  ctx.strokeStyle = `rgba(245, 206, 118, ${(0.26 * pulse).toFixed(3)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 294, 0, Math.PI * 2);
  ctx.stroke();

  // Drifting glowing motes inside the watch face
  for (const mote of state.motes) {
    const angle = mote.baseAngle + state.elapsed * mote.orbitSpeed;
    const x = Math.cos(angle) * mote.radius;
    const y = Math.sin(angle) * mote.radius;
    const alpha = 0.35 + 0.55 * Math.sin(state.elapsed * 2.4 + mote.phase);

    const glow = ctx.createRadialGradient(x, y, 0.5, x, y, mote.size * 4.5);
    if (mote.hue === "gold") {
      glow.addColorStop(0, `rgba(255, 224, 140, ${alpha.toFixed(3)})`);
      glow.addColorStop(1, "rgba(255, 196, 84, 0)");
    } else {
      glow.addColorStop(0, `rgba(128, 232, 255, ${alpha.toFixed(3)})`);
      glow.addColorStop(1, "rgba(64, 180, 255, 0)");
    }

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, mote.size * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Center magical core halo
  const coreHalo = ctx.createRadialGradient(0, 0, 4, 0, 0, 44);
  coreHalo.addColorStop(0, `rgba(130, 235, 255, ${(0.75 * pulse).toFixed(3)})`);
  coreHalo.addColorStop(
    0.45,
    `rgba(56, 152, 235, ${(0.28 * pulse).toFixed(3)})`
  );
  coreHalo.addColorStop(1, "rgba(56, 152, 235, 0)");
  ctx.fillStyle = coreHalo;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();

  // Center brass bezel + glowing jewel
  ctx.fillStyle = "#c99a49";
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();

  const gem = ctx.createRadialGradient(-3, -3, 1, 0, 0, 11);
  gem.addColorStop(0, "#ffffff");
  gem.addColorStop(0.35, "#7be6ff");
  gem.addColorStop(1, "#155a9e");
  ctx.fillStyle = gem;
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Advances gear rotations and elapsed time.
 */
function update(dt) {
  state.elapsed += dt;
  for (const gear of state.gears) {
    gear.angle += gear.speed * dt;
  }
}

/**
 * Renders the full Horology Planisphere environment.
 */
function render() {
  const { ctx } = state;
  if (!ctx) return;

  drawBackground(ctx);

  // Flank gears outside the main watch bezel
  drawGear(ctx, state.gears[5]);
  drawGear(ctx, state.gears[6]);

  // Pocketwatch casing & inner face
  drawWatchFrames(ctx);

  // Clip interior gears and details inside the circular watch face
  ctx.save();
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, 294, 0, Math.PI * 2);
  ctx.clip();

  for (let i = 0; i < 5; i++) {
    drawGear(ctx, state.gears[i]);
  }
  ctx.restore();

  drawClockDecorations(ctx);
  drawMagicalDetails(ctx);
}

/**
 * Main animation loop.
 */
function loop(timestamp) {
  if (!state.lastTime) state.lastTime = timestamp;
  const dt = Math.min((timestamp - state.lastTime) / 1000, 0.05);
  state.lastTime = timestamp;

  update(dt);
  render();
  requestAnimationFrame(loop);
}

/**
 * Initializes interactive Main Menu buttons and modal panels.
 */
function setupMenu() {
  const mainMenu = document.getElementById("mainMenu");
  const menuModal = document.getElementById("menuModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const btnPlay = document.getElementById("btnPlay");
  const btnLevels = document.getElementById("btnLevels");
  const btnHowToPlay = document.getElementById("btnHowToPlay");
  const btnSound = document.getElementById("btnSound");
  const btnCredits = document.getElementById("btnCredits");
  const btnModalBack = document.getElementById("btnModalBack");
  const btnBackToMenu = document.getElementById("btnBackToMenu");

  const startLevel = (level) => {
    state.selectedLevel = level;
    state.mode = "playing";
    mainMenu.classList.add("is-hidden");
    menuModal.classList.add("is-hidden");
    btnBackToMenu.classList.remove("is-hidden");
  };

  const openModal = (title, htmlContent) => {
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
    menuModal.classList.remove("is-hidden");
  };

  const closeModal = () => {
    menuModal.classList.add("is-hidden");
  };

  btnPlay?.addEventListener("click", () => startLevel(state.selectedLevel));

  btnLevels?.addEventListener("click", () => {
    openModal(
      "Level Selection",
      `<div class="level-grid">
        <button type="button" class="level-btn" data-level="1">Level I — Brass Dial</button>
        <button type="button" class="level-btn" data-level="2">Level II — Twin Gears</button>
        <button type="button" class="level-btn" data-level="3">Level III — Arcane Ring</button>
        <button type="button" class="level-btn" data-level="4">Level IV — Grand Orrery</button>
      </div>`
    );
    modalBody.querySelectorAll(".level-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        startLevel(Number(btn.dataset.level));
      });
    });
  });

  btnHowToPlay?.addEventListener("click", () => {
    openModal(
      "How to Play",
      "<p>Rotate and align the pocketwatch gears to restore the flow of time. Match the golden clock markings with the glowing arcane rings to unlock each level.</p>"
    );
  });

  btnSound?.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    btnSound.textContent = state.soundEnabled ? "Sound: ON" : "Sound: OFF";
    btnSound.setAttribute("aria-pressed", String(state.soundEnabled));
  });

  btnCredits?.addEventListener("click", () => {
    openModal(
      "Credits",
      "<p><strong>Horology Planisphere</strong></p><p>Designed &amp; built with HTML5 Canvas, CSS3, and JavaScript.</p>"
    );
  });

  btnModalBack?.addEventListener("click", closeModal);

  btnBackToMenu?.addEventListener("click", () => {
    state.mode = "menu";
    mainMenu.classList.remove("is-hidden");
    btnBackToMenu.classList.add("is-hidden");
  });
}

/**
 * Initializes the canvas, 2D context, scene data, menu, responsive sizing, and loop.
 */
function initGame() {
  const canvas = document.getElementById("gameCanvas");
  if (!canvas) {
    console.error("Could not find #gameCanvas element.");
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    console.error("Could not initialize 2D rendering context.");
    return;
  }

  canvas.width = GAME_WIDTH;
  canvas.height = GAME_HEIGHT;

  state.canvas = canvas;
  state.ctx = ctx;
  state.initialized = true;

  buildSceneData();
  setupMenu();
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  requestAnimationFrame(loop);
}

window.addEventListener("DOMContentLoaded", initGame);
