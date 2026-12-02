// main.js — boots Sunpatch Garden: builds the canvas, wires input, runs the frame loop.
// Open with ?garden=1..4 to load one of the showcase gardens from shots.js.

let gameState = newGame();

function restartGame(state) {
  const fresh = newGame();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  state.message = 'A fresh season begins! Plant a seed, water it, and harvest when ripe.';
  AudioGarden.dayChime();
}

function bootGame() {
  const canvas = document.getElementById('garden-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const params = new URLSearchParams(window.location.search);
  const garden = Number(params.get('garden') || '0');
  if (garden >= 1 && garden <= 4) {
    gameState = showcaseGarden(garden);
  }

  canvas.addEventListener('click', (event) => handleCanvasClick(gameState, canvas, event));
  canvas.addEventListener('mousemove', (event) => handleCanvasMove(canvas, event));
  canvas.addEventListener('mouseleave', () => {
    GardenLayout.mouse.inside = false;
    GardenLayout.hoverPlot = -1;
  });
  window.addEventListener('keydown', (event) => handleKey(gameState, event));
  window.addEventListener('resize', fitCanvas);

  // Expose the live state for play-testing and debugging in the console.
  window.Sunpatch = { state: gameState, newGame, endDay, CROPS, SEASONS };

  fitCanvas();
  requestAnimationFrame(frame);

  function frame(now) {
    renderGame(ctx, gameState, now);
    requestAnimationFrame(frame);
  }
}

function fitCanvas() {
  const canvas = document.getElementById('garden-canvas');
  if (!canvas) return;
  const scale = Math.min(window.innerWidth / CANVAS_W, window.innerHeight / CANVAS_H);
  canvas.style.width = `${Math.floor(CANVAS_W * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_H * scale)}px`;
}

document.addEventListener('DOMContentLoaded', bootGame);
