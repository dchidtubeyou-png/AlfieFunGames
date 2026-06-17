const creditsDisplay = document.getElementById('credits');
const oreDisplay = document.getElementById('ore');
const robotsDisplay = document.getElementById('robots');
const productionDisplay = document.getElementById('production');
const gameDayDisplay = document.getElementById('gameDay');
const logBox = document.getElementById('logBox');
const mineOreBtn = document.getElementById('mineOreBtn');
const buildRobotBtn = document.getElementById('buildRobotBtn');
const upgradeDrillBtn = document.getElementById('upgradeDrillBtn');
const sellOreBtn = document.getElementById('sellOreBtn');
const buyMineMultBtn = document.getElementById('buyMineMultBtn');
const buySellMultBtn = document.getElementById('buySellMultBtn');
const buyAutoMultBtn = document.getElementById('buyAutoMultBtn');
const drillLevelDisplay = document.getElementById('drillLevel');
const drillProgress = document.getElementById('drillProgress');
const mineMultiplierDisplay = document.getElementById('mineMultiplier');
const sellMultiplierDisplay = document.getElementById('sellMultiplier');
const autoMultiplierDisplay = document.getElementById('autoMultiplier');

const STORAGE_KEY = 'factorySimulatorSave';

const defaultState = {
  credits: 50,
  ore: 0,
  oreBuffer: 0,
  robots: 0,
  drillLevel: 1,
  drillXp: 0,
  day: 1,
  mineMultiplier: 1.0,
  sellMultiplier: 1.0,
  autoMultiplier: 1.0,
  mineMultCost: 80,
  sellMultCost: 120,
  autoMultCost: 150,
  drillNextLevelXp: 10,
};

const state = loadState();

const drillData = {
  baseRate: 1,
  xpPerAction: 1,
};

const costs = {
  robot: 50,
  drillUpgrade: 100,
  oreSell: 10,
};

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Could not save state:', error);
  }
}

function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return { ...defaultState };
    const parsed = JSON.parse(stored);
    return { ...defaultState, ...parsed };
  } catch (error) {
    console.warn('Could not load saved state:', error);
    return { ...defaultState };
  }
}

function formatValue(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function logMessage(message) {
  const item = document.createElement('div');
  item.className = 'log-item';
  item.innerHTML = message;
  logBox.prepend(item);
}

function getProductionRate() {
  return state.robots * state.drillLevel * state.autoMultiplier;
}

function getMineAmount() {
  return Math.max(1, Math.ceil((drillData.baseRate + state.drillLevel) * state.mineMultiplier));
}

function getSellPrice() {
  return Math.max(1, Math.ceil(costs.oreSell * state.sellMultiplier));
}

function updateDisplay() {
  creditsDisplay.textContent = state.credits.toLocaleString();
  oreDisplay.textContent = state.ore.toLocaleString();
  robotsDisplay.textContent = state.robots.toLocaleString();
  productionDisplay.textContent = `${formatValue(getProductionRate())}/s`;
  gameDayDisplay.textContent = state.day;
  drillLevelDisplay.textContent = state.drillLevel;
  drillProgress.style.width = `${Math.min(100, (state.drillXp / state.drillNextLevelXp) * 100)}%`;
  mineMultiplierDisplay.textContent = state.mineMultiplier.toFixed(1);
  sellMultiplierDisplay.textContent = state.sellMultiplier.toFixed(1);
  autoMultiplierDisplay.textContent = state.autoMultiplier.toFixed(1);

  buildRobotBtn.disabled = state.credits < costs.robot;
  upgradeDrillBtn.disabled = state.credits < costs.drillUpgrade;
  sellOreBtn.disabled = state.ore === 0;
  buyMineMultBtn.disabled = state.credits < state.mineMultCost;
  buySellMultBtn.disabled = state.credits < state.sellMultCost;
  buyAutoMultBtn.disabled = state.credits < state.autoMultCost;

  buyMineMultBtn.textContent = `Buy Mine x${(state.mineMultiplier + 0.1).toFixed(1)} (-${state.mineMultCost} credits)`;
  buySellMultBtn.textContent = `Buy Sell x${(state.sellMultiplier + 0.1).toFixed(1)} (-${state.sellMultCost} credits)`;
  buyAutoMultBtn.textContent = `Buy Auto x${(state.autoMultiplier + 0.1).toFixed(1)} (-${state.autoMultCost} credits)`;
}

function mineOre() {
  const amount = getMineAmount();
  state.ore += amount;
  state.drillXp += drillData.xpPerAction;
  logMessage(`<strong>Mine</strong>: +${amount} ore (x${state.mineMultiplier.toFixed(1)})`);
  checkDrillUpgradeProgress();
  saveState();
  updateDisplay();
}

function sellOre() {
  if (state.ore === 0) return;
  const income = state.ore * getSellPrice();
  state.credits += income;
  logMessage(`<strong>Sell</strong>: ${state.ore} ore for ${income} credits (x${state.sellMultiplier.toFixed(1)})`);
  state.ore = 0;
  saveState();
  updateDisplay();
}

function buildRobot() {
  if (state.credits < costs.robot) return;
  state.credits -= costs.robot;
  state.robots += 1;
  logMessage(`<strong>Build</strong>: Robot assembled (+1 robot)`);
  saveState();
  updateDisplay();
}

function upgradeDrill() {
  if (state.credits < costs.drillUpgrade) return;
  state.credits -= costs.drillUpgrade;
  state.drillLevel += 1;
  state.drillXp = 0;
  state.drillNextLevelXp += 15;
  logMessage(`<strong>Upgrade</strong>: Drill upgraded to level ${state.drillLevel}`);
  saveState();
  updateDisplay();
}

function buyMineMultiplier() {
  if (state.credits < state.mineMultCost) return;
  state.credits -= state.mineMultCost;
  state.mineMultiplier = +(state.mineMultiplier + 0.1).toFixed(1);
  state.mineMultCost = Math.ceil(state.mineMultCost * 1.35);
  logMessage(`<strong>Upgrade</strong>: Mine multiplier increased to x${state.mineMultiplier.toFixed(1)}`);
  saveState();
  updateDisplay();
}

function buySellMultiplier() {
  if (state.credits < state.sellMultCost) return;
  state.credits -= state.sellMultCost;
  state.sellMultiplier = +(state.sellMultiplier + 0.1).toFixed(1);
  state.sellMultCost = Math.ceil(state.sellMultCost * 1.35);
  logMessage(`<strong>Upgrade</strong>: Sell multiplier increased to x${state.sellMultiplier.toFixed(1)}`);
  saveState();
  updateDisplay();
}

function buyAutoMultiplier() {
  if (state.credits < state.autoMultCost) return;
  state.credits -= state.autoMultCost;
  state.autoMultiplier = +(state.autoMultiplier + 0.1).toFixed(1);
  state.autoMultCost = Math.ceil(state.autoMultCost * 1.35);
  logMessage(`<strong>Upgrade</strong>: Auto multiplier increased to x${state.autoMultiplier.toFixed(1)}`);
  saveState();
  updateDisplay();
}

function checkDrillUpgradeProgress() {
  if (state.drillXp >= state.drillNextLevelXp) {
    state.drillXp -= state.drillNextLevelXp;
    state.drillLevel += 1;
    state.drillNextLevelXp += 15;
    logMessage(`<strong>Breakthrough</strong>: Drill reached level ${state.drillLevel}`);
    saveState();
  }
}

function passTime() {
  const production = getProductionRate();
  if (production > 0) {
    state.oreBuffer += production;
    const gained = Math.floor(state.oreBuffer);
    if (gained > 0) {
      state.ore += gained;
      state.oreBuffer -= gained;
      logMessage(`<strong>Auto</strong>: +${gained} ore produced by robots`);
    }
  }
  state.day += 1;
  saveState();
  updateDisplay();
}

mineOreBtn.addEventListener('click', mineOre);
buildRobotBtn.addEventListener('click', buildRobot);
upgradeDrillBtn.addEventListener('click', upgradeDrill);
sellOreBtn.addEventListener('click', sellOre);
buyMineMultBtn.addEventListener('click', buyMineMultiplier);
buySellMultBtn.addEventListener('click', buySellMultiplier);
buyAutoMultBtn.addEventListener('click', buyAutoMultiplier);

updateDisplay();
setInterval(passTime, 5000);
