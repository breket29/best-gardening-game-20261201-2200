// crops.js — the four crops of Sunpatch Garden: their schedules, prices and seasons.
// Every crop is an original invention of this game: names, colours and shapes are our own.

const CROPS = [
  {
    id: 'sunpetal',
    name: 'Sunpetal',
    short: 'Sunpetal',
    daysToGrow: 2,
    seedCost: 2,
    sellPrice: 6,
    season: 0, // Spring is its favourite season: sells double there.
    seedColour: '#f7c948',
    sproutColour: '#7ec850',
    bloomColour: '#ffd93d',
    fruitColour: '#ff9f1c',
    blurb: 'Quick and cheerful. Blooms in 2 days.',
  },
  {
    id: 'emberpepper',
    name: 'Ember Pepper',
    short: 'Ember Pepper',
    daysToGrow: 3,
    seedCost: 4,
    sellPrice: 12,
    season: 1, // Summer favourite.
    seedColour: '#e4572e',
    sproutColour: '#5da85d',
    bloomColour: '#ff6b35',
    fruitColour: '#d7263d',
    blurb: 'Spicy and steady. Ripe in 3 days.',
  },
  {
    id: 'frostberry',
    name: 'Frostberry',
    short: 'Frostberry',
    daysToGrow: 4,
    seedCost: 6,
    sellPrice: 18,
    season: 2, // Autumn favourite.
    seedColour: '#7fb3e8',
    sproutColour: '#6a994e',
    bloomColour: '#b8c7ff',
    fruitColour: '#4361ee',
    blurb: 'Cool blue berries. Ripe in 4 days.',
  },
  {
    id: 'moonmelon',
    name: 'Moonmelon',
    short: 'Moonmelon',
    daysToGrow: 5,
    seedCost: 8,
    sellPrice: 25,
    season: 3, // Winter favourite.
    seedColour: '#b8e986',
    sproutColour: '#4d9e57',
    bloomColour: '#e0fbfc',
    fruitColour: '#90e0a0',
    blurb: 'Slow and precious. Ripe in 5 days.',
  },
];

const SEASONS = [
  { name: 'Spring', colour: '#8fd694', sky: '#bfe8c9', bonus: 'Sunpetal pays double' },
  { name: 'Summer', colour: '#ffd166', sky: '#ffe9a8', bonus: 'Ember Pepper pays double' },
  { name: 'Autumn', colour: '#f4a259', sky: '#ffd9b0', bonus: 'Frostberry pays double' },
  { name: 'Winter', colour: '#a8d8ea', sky: '#d6ecf5', bonus: 'Moonmelon pays double' },
];

const DAYS_PER_SEASON = 7;
const TOTAL_DAYS = 28;
const PLOTS_PER_BED = 6;
const BED_COUNT = 4;
const PLOT_COUNT = BED_COUNT * PLOTS_PER_BED;
const ENERGY_PER_DAY = 12;
const CAN_CAPACITY = 12;

function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

function seasonOfDay(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

function sellPriceOf(crop, day) {
  return seasonOfDay(day) === crop.season ? crop.sellPrice * 2 : crop.sellPrice;
}
