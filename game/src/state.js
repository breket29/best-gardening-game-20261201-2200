// state.js — the garden's state: coins, energy, plots, inventory, and the day cycle.
// One state object holds a whole game; newGame() starts it, endDay() advances it.

function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, grub: false };
}

function newGame() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(emptyPlot());
  return {
    day: 1,
    coins: 20,
    energy: ENERGY_PER_DAY,
    water: CAN_CAPACITY,
    seeds: { sunpetal: 3, emberpepper: 1, frostberry: 0, moonmelon: 0 },
    basket: { sunpetal: 0, emberpepper: 0, frostberry: 0, moonmelon: 0 },
    plots,
    tool: 'water',
    selectedSeed: 'sunpetal',
    harvestedTotal: 0,
    earnedTotal: 0,
    plantedTotal: 0,
    wateredTotal: 0,
    grubsSquashed: 0,
    raining: false,
    over: false,
    message: 'Welcome to Sunpatch Garden! Plant a seed, water it, and harvest when ripe.',
    log: ['Day 1 — Spring begins. The soil is ready.'],
  };
}

function season(state) {
  return seasonOfDay(state.day);
}

function plotCrop(plot) {
  return plot.crop ? cropById(plot.crop) : null;
}

function isMature(plot) {
  return plot.crop !== null && plot.growth >= 1;
}

function growthStage(plot) {
  // 0 seed, 1 sprout, 2 growing, 3 mature.
  if (!plot.crop) return -1;
  if (plot.growth >= 1) return 3;
  if (plot.growth >= 0.66) return 2;
  if (plot.growth >= 0.33) return 1;
  return 0;
}

function setMessage(state, text) {
  state.message = text;
  state.log.push(`Day ${state.day} — ${text}`);
  if (state.log.length > 40) state.log.shift();
}

function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (state.coins < crop.seedCost) {
    setMessage(state, `Not enough coins for a ${crop.name} seed (costs ${crop.seedCost}).`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  setMessage(state, `Bought a ${crop.name} seed for ${crop.seedCost} coins.`);
  return true;
}

function plantSeed(state, index) {
  const plot = state.plots[index];
  const crop = cropById(state.selectedSeed);
  if (!crop) return false;
  if (plot.crop) {
    setMessage(state, 'That plot is already planted. Shovel it clear first.');
    return false;
  }
  if (state.seeds[crop.id] <= 0) {
    if (state.coins >= crop.seedCost) {
      state.coins -= crop.seedCost;
      state.seeds[crop.id] += 1;
      setMessage(state, `Bought a ${crop.name} seed for ${crop.seedCost} coins.`);
    } else {
      setMessage(state, `No ${crop.name} seeds left — buy one first (costs ${crop.seedCost}).`);
      return false;
    }
  }
  if (state.energy <= 0) {
    setMessage(state, 'Out of energy! End the day to rest and refill.');
    return false;
  }
  state.seeds[crop.id] -= 1;
  state.energy -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.moisture = Math.max(plot.moisture, 0.25);
  state.plantedTotal += 1;
  setMessage(state, `Planted a ${crop.name} seed. Water it so it grows!`);
  return true;
}

function waterPlot(state, index) {
  const plot = state.plots[index];
  if (state.water <= 0) {
    setMessage(state, 'The watering can is empty — it refills every morning.');
    return false;
  }
  if (state.energy <= 0) {
    setMessage(state, 'Out of energy! End the day to rest and refill.');
    return false;
  }
  if (plot.moisture >= 1) {
    setMessage(state, 'That soil is already soaked.');
    return false;
  }
  state.water -= 1;
  state.energy -= 1;
  plot.moisture = 1;
  state.wateredTotal += 1;
  setMessage(state, plot.crop ? `Watered the ${cropById(plot.crop).name}.` : 'Watered the bare soil.');
  return true;
}

function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop) {
    setMessage(state, 'Nothing to harvest here.');
    return false;
  }
  if (!isMature(plot)) {
    setMessage(state, `The ${cropById(plot.crop).name} is not ripe yet — keep watering it.`);
    return false;
  }
  if (state.energy <= 0) {
    setMessage(state, 'Out of energy! End the day to rest and refill.');
    return false;
  }
  const crop = cropById(plot.crop);
  const price = sellPriceOf(crop, state.day);
  state.energy -= 1;
  state.coins += price;
  state.earnedTotal += price;
  state.basket[crop.id] += 1;
  state.harvestedTotal += 1;
  state.plots[index] = emptyPlot();
  const bonus = seasonOfDay(state.day) === crop.season ? ' (season bonus — double!)' : '';
  setMessage(state, `Harvested a ${crop.name} for ${price} coins${bonus}.`);
  return true;
}

function shovelPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop && plot.moisture <= 0) {
    setMessage(state, 'Nothing to clear here.');
    return false;
  }
  if (state.energy <= 0) {
    setMessage(state, 'Out of energy! End the day to rest and refill.');
    return false;
  }
  state.energy -= 1;
  state.plots[index] = emptyPlot();
  setMessage(state, 'Cleared the plot. Fresh soil, ready to plant.');
  return true;
}

function squashGrub(state, index) {
  const plot = state.plots[index];
  if (!plot.grub) return false;
  plot.grub = false;
  state.coins += 1;
  state.earnedTotal += 1;
  state.grubsSquashed += 1;
  setMessage(state, 'Squashed a grub! +1 coin for saving the crop.');
  return true;
}

function applyTool(state, index) {
  if (state.over) return false;
  const plot = state.plots[index];
  if (plot.grub) return squashGrub(state, index);
  if (state.tool === 'water') return waterPlot(state, index);
  if (state.tool === 'seed') return plantSeed(state, index);
  if (state.tool === 'harvest') return harvestPlot(state, index);
  if (state.tool === 'shovel') return shovelPlot(state, index);
  return false;
}

function rollRain() {
  // About one day in five brings rain, which waters every plot for free.
  return Math.random() < 0.2;
}

function spawnGrubs(state) {
  const planted = state.plots
    .map((p, i) => ({ p, i }))
    .filter((e) => e.p.crop && !e.p.grub);
  if (planted.length === 0) return;
  const count = Math.random() < 0.5 ? 1 : 2;
  for (let n = 0; n < count && planted.length > 0; n++) {
    const pick = planted.splice(Math.floor(Math.random() * planted.length), 1)[0];
    pick.p.grub = true;
  }
  if (count > 0) setMessage(state, 'Grubs! Click them to squash them before the day ends.');
}

function endDay(state) {
  if (state.over) return;
  // Grubs left overnight eat their crop.
  let eaten = 0;
  for (const plot of state.plots) {
    if (plot.grub && plot.crop) {
      plot.crop = null;
      plot.growth = 0;
      plot.grub = false;
      eaten += 1;
    }
  }
  // Crops grow only in soil that was watered.
  for (const plot of state.plots) {
    if (plot.crop) {
      const crop = cropById(plot.crop);
      if (plot.moisture > 0.3) plot.growth = Math.min(1, plot.growth + 1 / crop.daysToGrow);
      plot.moisture = Math.max(0, plot.moisture - 0.5);
    } else {
      plot.moisture = Math.max(0, plot.moisture - 0.5);
    }
  }
  if (state.day >= TOTAL_DAYS) {
    state.over = true;
    setMessage(state, `The season is over! Final score: ${state.coins} coins.`);
    return;
  }
  state.day += 1;
  state.energy = ENERGY_PER_DAY;
  state.water = CAN_CAPACITY;
  state.raining = rollRain();
  if (state.raining) {
    for (const plot of state.plots) plot.moisture = 1;
  }
  spawnGrubs(state);
  const s = SEASONS[season(state)];
  let msg = `Day ${state.day} — ${s.name}, day ${dayInSeason(state.day)} of 7.`;
  if (state.raining) msg += ' Rain! Every plot is watered for free.';
  if (eaten > 0) msg += ` Grubs ate ${eaten} crop${eaten > 1 ? 's' : ''} overnight.`;
  setMessage(state, msg);
}
