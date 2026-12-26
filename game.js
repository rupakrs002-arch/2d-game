const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;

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
 * Renders the initial placeholder scene.
 */
function render() {
  const { ctx, width, height } = state;
  if (!ctx) return;

  // Background
  ctx.fillStyle = "#101622";
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative planisphere ring
  const centerX = width / 2;
  const centerY = height / 2;

  ctx.save();
  ctx.strokeStyle = "rgba(212, 175, 106, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 240, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(212, 175, 106, 0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 190, 0, Math.PI * 2);
  ctx.stroke();

  // Title text
  ctx.fillStyle = "#e6d5b8";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = 'bold 42px Georgia, "Times New Roman", serif';
  ctx.fillText("Horology Planisphere", centerX, centerY - 12);

  ctx.fillStyle = "rgba(230, 213, 184, 0.7)";
  ctx.font = '18px Georgia, "Times New Roman", serif';
  ctx.fillText("1280 × 720 — Canvas Initialized", centerX, centerY + 34);
  ctx.restore();
}

/**
 * Initializes the canvas, 2D context, responsive sizing, and initial frame.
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

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  render();
}

window.addEventListener("DOMContentLoaded", initGame);
