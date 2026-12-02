// render.js — draws the whole garden on one canvas: sky, beds, crops, HUD and overlays.
// All art is drawn in code; the game loads no images. Hit-test rectangles are kept in
// GardenLayout so input.js can tell what the mouse is over.

const CANVAS_W = 1280;
const CANVAS_H = 800;

// Layout rectangles, refreshed every frame for hit-testing.
const GardenLayout = {
  plots: [], // {x, y, w, h, index}
  tools: [], // {x, y, w, h, tool, seed}
  buyButtons: [], // {x, y, w, h, seed}
  endDay: null,
  sound: null,
  restart: null,
  help: null,
  hoverPlot: -1,
  mouse: { x: 0, y: 0, inside: false },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-8, -3, -4, -10, 0, -5);
  ctx.bezierCurveTo(4, -10, 8, -3, 0, 5);
  ctx.fill();
  ctx.restore();
}

function drawCoinIcon(ctx, x, y, r) {
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8901a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#c8901a';
  ctx.font = `bold ${Math.round(r * 1.1)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('C', x, y + 1);
}

function drawWaterCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || 0);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#4a90d9';
  ctx.strokeStyle = '#2f6db3';
  ctx.lineWidth = 2;
  // Body.
  roundRect(ctx, -16, -8, 30, 20, 6);
  ctx.fill();
  ctx.stroke();
  // Spout.
  ctx.beginPath();
  ctx.moveTo(12, -2);
  ctx.lineTo(26, -12);
  ctx.lineTo(30, -8);
  ctx.lineTo(16, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Rose (sprinkler head).
  ctx.fillStyle = '#2f6db3';
  ctx.beginPath();
  ctx.arc(29, -11, 5, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.beginPath();
  ctx.arc(-4, -8, 9, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

function drawGrub(ctx, x, y, t) {
  const wobble = Math.sin(t / 180 + x) * 2;
  ctx.save();
  ctx.translate(x + wobble, y);
  ctx.fillStyle = '#8d6e63';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d4c41';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.arc(i * 7, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3e2723';
  ctx.beginPath();
  ctx.arc(11, -2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSeedling(ctx, cx, baseY, size, crop, stage) {
  // stage 0: seeds in the soil. 1: sprout. 2: growing plant. 3: mature, fruiting.
  if (stage === 0) {
    ctx.fillStyle = crop.seedColour;
    for (const [dx, dy] of [[-10, -2], [8, 2], [0, -6]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const h = size * (stage === 1 ? 0.45 : stage === 2 ? 0.8 : 1.1);
  const topY = baseY - h;
  // Stem.
  ctx.strokeStyle = crop.sproutColour;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + 4, baseY - h / 2, cx, topY);
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = crop.sproutColour;
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(cx, baseY - h * 0.55);
    ctx.rotate(dir * 0.7);
    ctx.beginPath();
    ctx.ellipse(dir * 10, 0, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (stage === 2) {
    // A bud: the promise of a flower.
    ctx.fillStyle = crop.bloomColour;
    ctx.beginPath();
    ctx.arc(cx, topY - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Mature: each crop fruits in its own shape.
  if (crop.id === 'sunpetal') {
    ctx.fillStyle = crop.bloomColour;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 12, topY - 6 + Math.sin(a) * 12, 7, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruitColour;
    ctx.beginPath();
    ctx.arc(cx, topY - 6, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'emberpepper') {
    ctx.fillStyle = crop.fruitColour;
    for (const [dx, dy] of [[-10, -14], [10, -10], [0, -20]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, topY + dy, 5, 9, dx * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'frostberry') {
    ctx.fillStyle = crop.fruitColour;
    for (const [dx, dy] of [[-11, -12], [9, -16], [0, -8], [12, -4]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, topY + dy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dbeafe';
      ctx.beginPath();
      ctx.arc(cx + dx - 1.5, topY + dy - 1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruitColour;
    }
  } else {
    // Moonmelon: a pale melon resting on the vine.
    ctx.fillStyle = crop.fruitColour;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 12, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5da85d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 12, 16, 12, 0, Math.PI * 0.6, Math.PI * 1.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 12, 16, 12, 0, Math.PI * 1.6, Math.PI * 0.1);
    ctx.stroke();
  }
}

function drawDroplets(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(90, 160, 255, 0.85)';
  for (let i = 0; i < 6; i++) {
    const dy = ((t / 14 + i * 9) % 26);
    const dx = (i - 2.5) * 6;
    ctx.beginPath();
    ctx.ellipse(x + dx, y + dy, 2.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function renderGame(ctx, state, now) {
  const s = SEASONS[season(state)];
  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, s.sky);
  sky.addColorStop(0.45, '#cdeec2');
  sky.addColorStop(1, '#9ed68a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  drawTopBar(ctx, state);
  drawToolPanel(ctx, state, now);
  drawGarden(ctx, state, now);
  drawSidePanel(ctx, state, now);
  drawBottomBar(ctx, state);
  drawCursorTool(ctx, state, now);
  if (state.over) drawGameOver(ctx, state);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(46, 80, 40, 0.92)';
  ctx.fillRect(0, 0, CANVAS_W, 64);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌻 Sunpatch Garden', 18, 32);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Grow it. Water it. Sell it.', 336, 34);

  const s = SEASONS[season(state)];
  // Score: coins.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 560, 12, 150, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('SCORE', 574, 21);
  drawCoinIcon(ctx, 582, 37, 11);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins} coins`, 600, 38);

  // Day and season.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 724, 12, 210, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`Day ${state.day} / ${TOTAL_DAYS}`, 740, 28);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = s.colour;
  ctx.fillText(`${s.name} · day ${dayInSeason(state.day)} of 7`, 740, 46);

  // Energy hearts (lives).
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 948, 12, 160, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = '13px sans-serif';
  ctx.fillText('Energy', 960, 22);
  for (let i = 0; i < ENERGY_PER_DAY; i++) {
    const hx = 960 + (i % 6) * 17 + 8;
    const hy = 36 + Math.floor(i / 6) * 9;
    drawHeart(ctx, hx, hy, 13, i < state.energy ? '#ff5d8f' : 'rgba(255,255,255,0.25)');
  }

  // Water in the can.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 1122, 12, 140, 40, 10);
  ctx.fill();
  drawWaterCan(ctx, 1144, 34, 0.85, -0.3);
  ctx.fillStyle = '#bcd9ff';
  ctx.fillRect(1168, 40, 76, 8);
  ctx.fillStyle = '#4a90d9';
  ctx.fillRect(1168, 40, Math.round(76 * (state.water / CAN_CAPACITY)), 8);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '13px sans-serif';
  ctx.fillText(`${state.water}/${CAN_CAPACITY} water`, 1168, 26);
}

function drawToolPanel(ctx, state, now) {
  ctx.fillStyle = 'rgba(255, 250, 235, 0.94)';
  roundRect(ctx, 12, 76, 196, 676, 14);
  ctx.fill();
  ctx.strokeStyle = '#d9c9a3';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#4a3f2a';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Tools', 26, 98);

  GardenLayout.tools = [];
  GardenLayout.buyButtons = [];
  const tools = [
    { tool: 'water', label: 'Watering Can', key: 'W', desc: 'Water a plot' },
    { tool: 'seed', label: 'Plant Seeds', key: '1-4', desc: 'Pick a seed below' },
    { tool: 'harvest', label: 'Harvest Glove', key: 'H', desc: 'Pick ripe crops' },
    { tool: 'shovel', label: 'Shovel', key: 'X', desc: 'Clear a plot' },
  ];
  let y = 118;
  for (const t of tools) {
    const selected = state.tool === t.tool;
    ctx.fillStyle = selected ? '#ffe9a8' : '#fff';
    roundRect(ctx, 24, y, 172, 44, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8a100' : '#d9c9a3';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    if (t.tool === 'water') drawWaterCan(ctx, 46, y + 22, 0.8, -0.3);
    else if (t.tool === 'seed') {
      ctx.font = '20px sans-serif';
      ctx.fillText('🌱', 34, y + 23);
    } else if (t.tool === 'harvest') {
      ctx.font = '20px sans-serif';
      ctx.fillText('🧤', 34, y + 23);
    } else {
      ctx.font = '20px sans-serif';
      ctx.fillText('⛏️', 34, y + 23);
    }
    ctx.fillStyle = '#4a3f2a';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(t.label, 66, y + 16);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${t.desc}  [${t.key}]`, 66, y + 33);
    GardenLayout.tools.push({ x: 24, y, w: 172, h: 44, tool: t.tool });
    y += 52;
  }

  // Seed inventory.
  ctx.fillStyle = '#4a3f2a';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Seed Inventory', 26, y + 8);
  y += 30;
  for (const crop of CROPS) {
    const owned = state.seeds[crop.id];
    const selected = state.tool === 'seed' && state.selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#fff';
    roundRect(ctx, 24, y, 172, 56, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8a100' : '#d9c9a3';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    // Seed packet swatch.
    ctx.fillStyle = crop.seedColour;
    roundRect(ctx, 34, y + 10, 26, 36, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(34, y + 30, 26, 4);
    ctx.fillStyle = '#4a3f2a';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(crop.name, 68, y + 16);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${crop.daysToGrow}d · sells ${crop.sellPrice}`, 68, y + 33);
    ctx.fillText(`Own: ${owned}`, 68, y + 48);
    // Buy button.
    ctx.fillStyle = '#5da85d';
    roundRect(ctx, 152, y + 30, 36, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+${crop.seedCost}c`, 170, y + 41);
    ctx.textAlign = 'left';
    GardenLayout.buyButtons.push({ x: 152, y: y + 30, w: 36, h: 20, seed: crop.id });
    GardenLayout.tools.push({ x: 24, y, w: 172, h: 56, tool: 'seed', seed: crop.id });
    y += 64;
  }

  ctx.fillStyle = '#8a7a5a';
  ctx.font = '12px sans-serif';
  ctx.fillText('Click a seed to plant it.', 26, y + 6);
  ctx.fillText('Click + to buy one.', 26, y + 22);
  ctx.fillText('Planting auto-buys a seed', 26, y + 38);
  ctx.fillText('when your pouch is empty.', 26, y + 54);
}

function drawGarden(ctx, state, now) {
  // Wooden bed frames on a grass patch.
  ctx.fillStyle = 'rgba(120, 170, 90, 0.55)';
  roundRect(ctx, 222, 76, 762, 676, 16);
  ctx.fill();
  ctx.fillStyle = '#4a3f2a';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Your Garden — 4 beds, 24 plots', 242, 100);

  const plotW = 108;
  const plotH = 104;
  const gapX = 12;
  const gapY = 14;
  const startX = 242;
  const startY = 116;
  GardenLayout.plots = [];
  for (let bed = 0; bed < BED_COUNT; bed++) {
    const bedY = startY + bed * (plotH + gapY);
    // Bed frame.
    ctx.fillStyle = '#8a5a2b';
    roundRect(ctx, startX - 8, bedY - 8, PLOT_COUNT / BED_COUNT * (plotW + gapX) - gapX + 16, plotH + 16, 10);
    ctx.fill();
    ctx.fillStyle = '#a9743f';
    roundRect(ctx, startX - 8, bedY - 8, PLOT_COUNT / BED_COUNT * (plotW + gapX) - gapX + 16, 8, 4);
    ctx.fill();
    for (let col = 0; col < PLOTS_PER_BED; col++) {
      const index = bed * PLOTS_PER_BED + col;
      const x = startX + col * (plotW + gapX);
      const y = bedY;
      const plot = state.plots[index];
      const hovered = GardenLayout.hoverPlot === index;
      // Soil: darker when wet.
      const wet = plot.moisture;
      const soilR = Math.round(122 - wet * 40);
      const soilG = Math.round(84 - wet * 22);
      const soilB = Math.round(52 - wet * 12);
      ctx.fillStyle = `rgb(${soilR},${soilG},${soilB})`;
      roundRect(ctx, x, y, plotW, plotH, 8);
      ctx.fill();
      if (hovered) {
        ctx.strokeStyle = '#ffd93d';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      // Moisture dots.
      if (wet > 0.1) {
        ctx.fillStyle = 'rgba(120, 180, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(x + plotW - 14, y + 14, 4, 0, Math.PI * 2);
        ctx.fill();
        if (wet > 0.6) {
          ctx.beginPath();
          ctx.arc(x + plotW - 26, y + 14, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Crop.
      if (plot.crop) {
        const crop = cropById(plot.crop);
        drawSeedling(ctx, x + plotW / 2, y + plotH - 18, 34, crop, growthStage(plot));
        if (isMature(plot)) {
          // Ripe glow.
          ctx.strokeStyle = 'rgba(255, 217, 61, 0.9)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x + plotW / 2, y + 34, 30 + Math.sin(now / 300) * 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#fff8e7';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('RIPE!', x + plotW / 2, y + plotH - 4);
          ctx.textAlign = 'left';
        } else {
          // Growth bar.
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.fillRect(x + 10, y + plotH - 10, plotW - 20, 5);
          ctx.fillStyle = '#8fd694';
          ctx.fillRect(x + 10, y + plotH - 10, (plotW - 20) * plot.growth, 5);
        }
      }
      if (plot.grub) drawGrub(ctx, x + plotW / 2, y + plotH - 16, now);
      GardenLayout.plots.push({ x, y, w: plotW, h: plotH, index });
    }
  }

  // Rain overlay.
  if (state.raining && !state.over) {
    ctx.fillStyle = 'rgba(120, 170, 255, 0.10)';
    ctx.fillRect(222, 76, 762, 676);
    ctx.fillStyle = '#2f6db3';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☔ Rain today — every plot is watered!', 603, 736);
    ctx.textAlign = 'left';
  }
}

function drawSidePanel(ctx, state, now) {
  ctx.fillStyle = 'rgba(255, 250, 235, 0.94)';
  roundRect(ctx, 996, 76, 272, 676, 14);
  ctx.fill();
  ctx.strokeStyle = '#d9c9a3';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Season calendar.
  ctx.fillStyle = '#4a3f2a';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Season Calendar', 1012, 100);
  const cell = 30;
  const calX = 1012;
  let calY = 112;
  for (let sIdx = 0; sIdx < SEASONS.length; sIdx++) {
    const s = SEASONS[sIdx];
    ctx.fillStyle = s.colour;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(s.name, calX, calY + 11);
    for (let d = 1; d <= DAYS_PER_SEASON; d++) {
      const dayNum = sIdx * DAYS_PER_SEASON + d;
      const cx = calX + 62 + (d - 1) * (cell + 4);
      const cy = calY;
      const isCurrent = dayNum === state.day && !state.over;
      const isPast = dayNum < state.day;
      ctx.fillStyle = isCurrent ? '#ffd93d' : isPast ? '#c9e7b8' : '#fff';
      roundRect(ctx, cx, cy, cell, 22, 5);
      ctx.fill();
      ctx.strokeStyle = isCurrent ? '#e8a100' : '#d9c9a3';
      ctx.lineWidth = isCurrent ? 2.5 : 1;
      ctx.stroke();
      ctx.fillStyle = isCurrent ? '#4a3f2a' : '#8a7a5a';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(d), cx + cell / 2, cy + 15);
      ctx.textAlign = 'left';
    }
    calY += 30;
  }
  const fav = CROPS[season(state)];
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '12px sans-serif';
  ctx.fillText(`This season: ${fav.name} pays double!`, 1012, calY + 4);

  // Harvest basket.
  let y = calY + 34;
  ctx.fillStyle = '#4a3f2a';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🧺 Harvest Basket', 1012, y);
  y += 10;
  for (const crop of CROPS) {
    y += 24;
    ctx.fillStyle = crop.fruitColour;
    ctx.beginPath();
    ctx.arc(1024, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a3f2a';
    ctx.font = '14px sans-serif';
    ctx.fillText(`${crop.name}: ${state.basket[crop.id]}`, 1038, y + 5);
    const price = sellPriceOf(crop, state.day);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '12px sans-serif';
    ctx.fillText(price === crop.sellPrice * 2 ? `${price}c ★` : `${price}c`, 1200, y + 5);
  }
  y += 30;
  ctx.fillStyle = '#4a3f2a';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`Total harvested: ${state.harvestedTotal}`, 1012, y);
  y += 20;
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '12px sans-serif';
  ctx.fillText(`Total earned: ${state.earnedTotal} coins`, 1012, y);
  ctx.fillText(`Grubs squashed: ${state.grubsSquashed}`, 1012, y + 16);

  // End Day button.
  y += 48;
  ctx.fillStyle = state.over ? '#b0a58a' : '#e8a100';
  roundRect(ctx, 1012, y, 240, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.over ? 'Season Over' : '🌙 End Day  [E]', 1132, y + 30);
  ctx.textAlign = 'left';
  GardenLayout.endDay = { x: 1012, y, w: 240, h: 48 };

  // Sound toggle.
  y += 62;
  ctx.fillStyle = '#fff';
  roundRect(ctx, 1012, y, 116, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#d9c9a3';
  ctx.stroke();
  ctx.fillStyle = '#4a3f2a';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(AudioGarden.enabled ? '🔊 Sound on' : '🔇 Muted', 1070, y + 22);
  ctx.textAlign = 'left';
  GardenLayout.sound = { x: 1012, y, w: 116, h: 34 };

  // Help hint.
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '12px sans-serif';
  ctx.fillText('Keys: 1-4 seeds · W can', 1012, y + 54);
  ctx.fillText('H glove · X shovel · E day', 1012, y + 70);
  ctx.fillText('Arrows move · Space acts', 1012, y + 86);
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = 'rgba(46, 80, 40, 0.92)';
  ctx.fillRect(0, 760, CANVAS_W, 40);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const msg = state.message.length > 150 ? state.message.slice(0, 147) + '…' : state.message;
  ctx.fillText(msg, 18, 780);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Sunpatch Garden — an original game', 1262, 780);
  ctx.textAlign = 'left';
}

function drawCursorTool(ctx, state, now) {
  const m = GardenLayout.mouse;
  if (!m.inside || state.over) return;
  if (state.tool === 'water') {
    drawWaterCan(ctx, m.x, m.y - 6, 1, -0.35);
    if (GardenLayout.splashUntil && now < GardenLayout.splashUntil) {
      drawDroplets(ctx, m.x + 22, m.y + 2, now);
    }
  } else if (state.tool === 'seed') {
    const crop = cropById(state.selectedSeed);
    ctx.fillStyle = crop.seedColour;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(crop.name, m.x + 10, m.y - 8);
  } else if (state.tool === 'harvest') {
    ctx.font = '22px sans-serif';
    ctx.fillText('🧤', m.x - 11, m.y + 8);
  } else if (state.tool === 'shovel') {
    ctx.font = '22px sans-serif';
    ctx.fillText('⛏️', m.x - 11, m.y + 8);
  }
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(20, 40, 18, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 340, 150, 600, 460, 18);
  ctx.fill();
  ctx.strokeStyle = '#e8a100';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#4a3f2a';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌻 Season Complete!', 640, 215);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#8a7a5a';
  ctx.fillText('28 days of sun, rain and hard work.', 640, 250);

  ctx.fillStyle = '#4a3f2a';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`Final Score: ${state.coins} coins`, 640, 305);
  ctx.font = '16px sans-serif';
  ctx.fillText(`Crops harvested: ${state.harvestedTotal}`, 640, 340);
  ctx.fillText(`Seeds planted: ${state.plantedTotal}`, 640, 368);
  ctx.fillText(`Plots watered: ${state.wateredTotal}`, 640, 396);
  ctx.fillText(`Grubs squashed: ${state.grubsSquashed}`, 640, 424);
  ctx.fillText(`Coins earned all season: ${state.earnedTotal}`, 640, 452);

  // Best crop line.
  let best = null;
  let bestCount = 0;
  for (const crop of CROPS) {
    if (state.basket[crop.id] > bestCount) {
      bestCount = state.basket[crop.id];
      best = crop;
    }
  }
  ctx.fillStyle = '#5da85d';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(best && bestCount > 0 ? `Your best crop: ${best.name} × ${bestCount}` : 'Plant more next season!', 640, 492);

  ctx.fillStyle = '#e8a100';
  roundRect(ctx, 520, 520, 240, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('↻ Play Again  [R]', 640, 553);
  GardenLayout.restart = { x: 520, y: 520, w: 240, h: 52 };
  ctx.textAlign = 'left';
}
