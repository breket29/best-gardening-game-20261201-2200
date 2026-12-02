// shots.js — showcase gardens: four real states of the game, built through the same
// state code the player uses, so the screenshots are true renders of the game itself.
// Open the game with ?garden=1..4 to see one. The game itself never needs this file
// to play; it only presets a state for the maker's screenshots.

function plantAt(state, index, cropId, growth, moisture) {
  const plot = state.plots[index];
  plot.crop = cropId;
  plot.growth = growth;
  plot.moisture = moisture;
}

function showcaseGarden(n) {
  const state = newGame();
  if (n === 1) {
    // Morning Rush — Spring, day 6: beds at every growth stage, can in hand.
    state.day = 6;
    state.coins = 34;
    state.energy = 9;
    state.water = 8;
    state.seeds = { sunpetal: 4, emberpepper: 2, frostberry: 1, moonmelon: 0 };
    state.basket = { sunpetal: 2, emberpepper: 0, frostberry: 0, moonmelon: 0 };
    state.harvestedTotal = 2;
    state.earnedTotal = 12;
    state.plantedTotal = 9;
    state.wateredTotal = 14;
    state.tool = 'water';
    state.selectedSeed = 'sunpetal';
    plantAt(state, 0, 'sunpetal', 1, 0.8);
    plantAt(state, 1, 'sunpetal', 0.5, 0.9);
    plantAt(state, 2, 'sunpetal', 0.05, 0.4);
    plantAt(state, 3, 'emberpepper', 0.7, 0.7);
    plantAt(state, 4, 'emberpepper', 0.3, 0.5);
    plantAt(state, 6, 'frostberry', 0.45, 0.9);
    plantAt(state, 7, 'frostberry', 0.9, 0.6);
    plantAt(state, 8, 'moonmelon', 0.25, 0.8);
    plantAt(state, 9, 'sunpetal', 1, 0.5);
    plantAt(state, 12, 'emberpepper', 1, 0.4);
    plantAt(state, 13, 'sunpetal', 0.2, 0.7);
    plantAt(state, 15, 'moonmelon', 0.6, 0.9);
    state.plots[5].grub = true;
    state.plots[5].crop = 'sunpetal';
    state.plots[5].growth = 0.6;
    state.plots[5].moisture = 0.8;
    state.message = 'Day 6 — Spring. The beds are filling in — water the dry ones and squash that grub!';
    GardenLayout.hoverPlot = 2;
    GardenLayout.mouse = { x: 380, y: 200, inside: true };
    GardenLayout.splashUntil = performance.now() + 600;
    return state;
  }
  if (n === 2) {
    // Full Bloom — Summer, day 14: a rich garden, glove in hand, basket filling up.
    state.day = 14;
    state.coins = 87;
    state.energy = 7;
    state.water = 5;
    state.seeds = { sunpetal: 6, emberpepper: 3, frostberry: 2, moonmelon: 1 };
    state.basket = { sunpetal: 9, emberpepper: 5, frostberry: 2, moonmelon: 0 };
    state.harvestedTotal = 16;
    state.earnedTotal = 148;
    state.plantedTotal = 31;
    state.wateredTotal = 52;
    state.grubsSquashed = 4;
    state.tool = 'harvest';
    state.selectedSeed = 'emberpepper';
    const layout = [
      [0, 'emberpepper', 1], [1, 'emberpepper', 1], [2, 'sunpetal', 1],
      [3, 'frostberry', 0.8], [4, 'moonmelon', 0.7], [5, 'sunpetal', 0.4],
      [6, 'emberpepper', 1], [7, 'sunpetal', 1], [8, 'frostberry', 1],
      [9, 'moonmelon', 0.9], [10, 'emberpepper', 0.5], [11, 'sunpetal', 0.2],
      [12, 'frostberry', 1], [13, 'moonmelon', 0.4], [14, 'sunpetal', 1],
      [15, 'emberpepper', 0.75], [16, 'frostberry', 0.3], [17, 'moonmelon', 1],
      [18, 'sunpetal', 0.6], [19, 'emberpepper', 1], [20, 'frostberry', 0.55],
      [21, 'moonmelon', 0.2], [22, 'sunpetal', 1], [23, 'emberpepper', 0.35],
    ];
    for (const [i, crop, growth] of layout) plantAt(state, i, crop, growth, 0.7);
    state.message = 'Day 14 — Summer. Ember Peppers pay double this season — harvest the ripe ones!';
    GardenLayout.hoverPlot = 1;
    GardenLayout.mouse = { x: 480, y: 190, inside: true };
    return state;
  }
  if (n === 3) {
    // Autumn Bounty — day 20, rain, a nearly full season behind the gardener.
    state.day = 20;
    state.coins = 142;
    state.energy = 11;
    state.water = 12;
    state.raining = true;
    state.seeds = { sunpetal: 2, emberpepper: 4, frostberry: 5, moonmelon: 2 };
    state.basket = { sunpetal: 14, emberpepper: 11, frostberry: 7, moonmelon: 3 };
    state.harvestedTotal = 35;
    state.earnedTotal = 312;
    state.plantedTotal = 58;
    state.wateredTotal = 96;
    state.grubsSquashed = 7;
    state.tool = 'seed';
    state.selectedSeed = 'frostberry';
    const layout = [
      [0, 'frostberry', 1], [1, 'frostberry', 0.5], [2, 'moonmelon', 0.8],
      [3, 'sunpetal', 1], [4, 'emberpepper', 0.6], [6, 'frostberry', 1],
      [7, 'moonmelon', 0.3], [8, 'sunpetal', 0.75], [9, 'emberpepper', 1],
      [12, 'moonmelon', 1], [13, 'frostberry', 0.25], [14, 'sunpetal', 0.5],
      [15, 'emberpepper', 0.9], [18, 'frostberry', 0.7], [19, 'moonmelon', 0.55],
      [20, 'sunpetal', 1], [22, 'emberpepper', 0.4],
    ];
    for (const [i, crop, growth] of layout) plantAt(state, i, crop, growth, 1);
    state.message = 'Day 20 — Autumn. Rain today — every plot is watered! Frostberries pay double.';
    GardenLayout.hoverPlot = 1;
    GardenLayout.mouse = { x: 480, y: 300, inside: true };
    return state;
  }
  // 4 — Season's End: the game-over screen with a full season of results.
  state.day = 28;
  state.coins = 218;
  state.energy = 3;
  state.water = 2;
  state.seeds = { sunpetal: 1, emberpepper: 0, frostberry: 2, moonmelon: 1 };
  state.basket = { sunpetal: 18, emberpepper: 15, frostberry: 12, moonmelon: 8 };
  state.harvestedTotal = 53;
  state.earnedTotal = 486;
  state.plantedTotal = 84;
  state.wateredTotal = 141;
  state.grubsSquashed = 11;
  state.over = true;
  state.message = 'The season is over! Final score: 218 coins.';
  const layout = [
    [0, 'moonmelon', 1], [1, 'frostberry', 1], [2, 'sunpetal', 0.6],
    [6, 'emberpepper', 1], [7, 'moonmelon', 0.4], [12, 'frostberry', 0.8],
    [13, 'sunpetal', 1], [18, 'emberpepper', 0.5], [19, 'moonmelon', 1],
  ];
  for (const [i, crop, growth] of layout) plantAt(state, i, crop, growth, 0.4);
  GardenLayout.mouse = { x: 640, y: 540, inside: true };
  return state;
}
