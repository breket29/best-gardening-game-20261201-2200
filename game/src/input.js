// input.js — mouse and keyboard play: click plots and buttons, or drive the cursor with keys.
// Every action goes through the state functions in state.js and chirps through audio.js.

function pointInRect(px, py, r) {
  return r && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (CANVAS_W / rect.width),
    y: (event.clientY - rect.top) * (CANVAS_H / rect.height),
  };
}

function playActionSound(state, before, action) {
  // Chirp for what actually happened, not for a rejected click.
  if (action === 'water') AudioGarden.water();
  else if (action === 'seed') AudioGarden.plant();
  else if (action === 'harvest') {
    AudioGarden.harvest();
    AudioGarden.coin();
  } else if (action === 'grub') AudioGarden.grub();
  else AudioGarden.error();
}

function handleCanvasClick(state, canvas, event) {
  const p = canvasPoint(canvas, event);
  AudioGarden.ensure();
  AudioGarden.startMusic();

  if (state.over) {
    if (pointInRect(p.x, p.y, GardenLayout.restart)) {
      restartGame(state);
      return;
    }
    return;
  }

  // Sound toggle.
  if (pointInRect(p.x, p.y, GardenLayout.sound)) {
    AudioGarden.toggle();
    return;
  }
  // End Day.
  if (pointInRect(p.x, p.y, GardenLayout.endDay)) {
    endDay(state);
    AudioGarden.dayChime();
    return;
  }
  // Buy a seed.
  for (const b of GardenLayout.buyButtons) {
    if (pointInRect(p.x, p.y, b)) {
      if (buySeed(state, b.seed)) AudioGarden.coin();
      else AudioGarden.error();
      return;
    }
  }
  // Pick a tool or a seed.
  for (const t of GardenLayout.tools) {
    if (pointInRect(p.x, p.y, t)) {
      state.tool = t.tool;
      if (t.seed) state.selectedSeed = t.seed;
      AudioGarden.tone(440, 0.08, 'triangle', 0.08);
      return;
    }
  }
  // Act on a plot.
  for (const plot of GardenLayout.plots) {
    if (pointInRect(p.x, p.y, plot)) {
      const before = state.plots[plot.index];
      const hadGrub = before.grub;
      const ok = applyTool(state, plot.index);
      if (ok) {
        if (hadGrub) playActionSound(state, before, 'grub');
        else if (state.tool === 'water') {
          GardenLayout.splashUntil = performance.now() + 450;
          playActionSound(state, before, 'water');
        } else playActionSound(state, before, state.tool);
      } else {
        AudioGarden.error();
      }
      return;
    }
  }
}

function handleCanvasMove(canvas, event) {
  const p = canvasPoint(canvas, event);
  GardenLayout.mouse.x = p.x;
  GardenLayout.mouse.y = p.y;
  GardenLayout.mouse.inside = true;
  GardenLayout.hoverPlot = -1;
  for (const plot of GardenLayout.plots) {
    if (pointInRect(p.x, p.y, plot)) {
      GardenLayout.hoverPlot = plot.index;
      break;
    }
  }
}

function handleKey(state, event) {
  const key = event.key.toLowerCase();
  if (key === 'r' && state.over) {
    restartGame(state);
    return;
  }
  if (state.over) return;
  AudioGarden.ensure();
  if (key === 'w') {
    state.tool = 'water';
  } else if (key === 'h') {
    state.tool = 'harvest';
  } else if (key === 'x') {
    state.tool = 'shovel';
  } else if (key >= '1' && key <= '4') {
    state.tool = 'seed';
    state.selectedSeed = CROPS[Number(key) - 1].id;
  } else if (key === 'b') {
    if (buySeed(state, state.selectedSeed)) AudioGarden.coin();
    else AudioGarden.error();
  } else if (key === 'e') {
    endDay(state);
    AudioGarden.dayChime();
  } else if (key === 'm') {
    AudioGarden.toggle();
  } else if (key === ' ' || key === 'enter') {
    event.preventDefault();
    if (GardenLayout.hoverPlot >= 0) {
      const before = state.plots[GardenLayout.hoverPlot];
      const hadGrub = before.grub;
      const ok = applyTool(state, GardenLayout.hoverPlot);
      if (ok) {
        if (hadGrub) AudioGarden.grub();
        else if (state.tool === 'water') {
          GardenLayout.splashUntil = performance.now() + 450;
          AudioGarden.water();
        } else if (state.tool === 'seed') AudioGarden.plant();
        else if (state.tool === 'harvest') {
          AudioGarden.harvest();
          AudioGarden.coin();
        }
      } else AudioGarden.error();
    }
  } else if (key.startsWith('arrow')) {
    event.preventDefault();
    moveCursorWithKeys(event.key);
  }
}

function moveCursorWithKeys(key) {
  // Step the hovered plot across the beds with the arrow keys.
  let current = GardenLayout.hoverPlot;
  if (current < 0) current = 0;
  const col = current % PLOTS_PER_BED;
  const row = Math.floor(current / PLOTS_PER_BED);
  if (key === 'ArrowRight' && col < PLOTS_PER_BED - 1) current += 1;
  if (key === 'ArrowLeft' && col > 0) current -= 1;
  if (key === 'ArrowDown' && row < BED_COUNT - 1) current += PLOTS_PER_BED;
  if (key === 'ArrowUp' && row > 0) current -= PLOTS_PER_BED;
  GardenLayout.hoverPlot = current;
  const plot = GardenLayout.plots[current];
  if (plot) {
    GardenLayout.mouse.x = plot.x + plot.w / 2;
    GardenLayout.mouse.y = plot.y + plot.h / 2;
    GardenLayout.mouse.inside = true;
  }
}
