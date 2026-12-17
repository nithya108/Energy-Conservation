"use strict";

/**
 * G0662: Energy Conservation — 5-Level Bunker Survival Strategy
 * Remaining Energy = Total Energy - Sum of Active System Costs
 */

const CONFIG = {
  WIDTH: 960,
  HEIGHT: 560,
  STORAGE_KEY: "energy_conservation_progress_v1",
};

const GAME_STATES = {
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  WON: "WON",
  LOST: "LOST",
};

const LEVELS = [
  {
    id: 1,
    name: "Basic Energy Training",
    difficulty: "Easy",
    description: "Keep Life Support running and survive until the timer reaches zero.",
    initialEnergy: 100,
    timeLimit: 30,
    envChallenge: false,
    fluctuations: false,
    failures: false,
    hasBattery: false,
    systems: [
      { id: "life", name: "Life Support", cost: 40, weight: 10, critical: true, active: true, x: 180, y: 150 },
      { id: "light", name: "Lighting", cost: 20, weight: 2, critical: false, active: true, x: 180, y: 390 },
      { id: "sec", name: "Security", cost: 30, weight: 4, critical: false, active: false, x: 780, y: 270 },
    ],
  },
  {
    id: 2,
    name: "Environmental Challenges",
    difficulty: "Easy-Medium",
    description: "Maintain safe oxygen and temperature levels until the countdown finishes.",
    initialEnergy: 90,
    timeLimit: 40,
    envChallenge: true,
    fluctuations: false,
    failures: false,
    hasBattery: false,
    systems: [
      { id: "life", name: "Life Support", cost: 25, weight: 10, critical: true, active: true, x: 170, y: 130 },
      { id: "oxy", name: "Oxygen Generator", cost: 20, weight: 9, critical: true, active: true, x: 170, y: 280 },
      { id: "temp", name: "Temperature Control", cost: 20, weight: 7, critical: true, active: true, x: 170, y: 430 },
      { id: "light", name: "Lighting", cost: 10, weight: 2, critical: false, active: false, x: 790, y: 180 },
      { id: "sec", name: "Security", cost: 15, weight: 4, critical: false, active: false, x: 790, y: 360 },
    ],
  },
  {
    id: 3,
    name: "Strategic Energy Allocation",
    difficulty: "Medium",
    description: "Weighted energy allocation with 75 units and occasional energy fluctuations.",
    initialEnergy: 75,
    timeLimit: 45,
    envChallenge: true,
    fluctuations: true,
    failures: false,
    hasBattery: false,
    systems: [
      { id: "life", name: "Life Support", cost: 25, weight: 10, critical: true, active: true, x: 170, y: 130 },
      { id: "oxy", name: "Oxygen Generator", cost: 20, weight: 9, critical: true, active: true, x: 170, y: 280 },
      { id: "temp", name: "Temperature Control", cost: 15, weight: 7, critical: false, active: true, x: 170, y: 430 },
      { id: "sec", name: "Security System", cost: 10, weight: 4, critical: false, active: false, x: 790, y: 180 },
      { id: "light", name: "Lighting System", cost: 5, weight: 2, critical: false, active: false, x: 790, y: 360 },
    ],
  },
  {
    id: 4,
    name: "Emergency Power Failure",
    difficulty: "Hard",
    description: "Survive random power failures with 60 energy and a backup battery.",
    initialEnergy: 60,
    timeLimit: 50,
    envChallenge: true,
    fluctuations: true,
    failures: true,
    hasBattery: true,
    systems: [
      { id: "life", name: "Life Support", cost: 25, weight: 10, critical: true, active: true, x: 170, y: 115 },
      { id: "oxy", name: "Oxygen Generator", cost: 15, weight: 9, critical: true, active: true, x: 170, y: 265 },
      { id: "temp", name: "Temperature Control", cost: 15, weight: 7, critical: false, active: true, x: 170, y: 415 },
      { id: "sec", name: "Security System", cost: 10, weight: 4, critical: false, active: false, x: 790, y: 115 },
      { id: "light", name: "Emergency Lighting", cost: 5, weight: 2, critical: false, active: false, x: 790, y: 265 },
      { id: "backup", name: "Backup Generator", cost: 20, weight: 6, critical: false, active: false, x: 790, y: 415 },
    ],
  },
  {
    id: 5,
    name: "Ultimate Survival",
    difficulty: "Very Hard",
    description: "50 energy, multiple threats, power failures, and rescue countdown.",
    initialEnergy: 50,
    timeLimit: 55,
    envChallenge: true,
    fluctuations: true,
    failures: true,
    hasBattery: true,
    systems: [
      { id: "life", name: "Life Support", cost: 20, weight: 10, critical: true, active: true, x: 165, y: 105 },
      { id: "oxy", name: "Oxygen Generator", cost: 15, weight: 9, critical: true, active: true, x: 165, y: 225 },
      { id: "temp", name: "Temperature Control", cost: 15, weight: 7, critical: true, active: false, x: 165, y: 345 },
      { id: "water", name: "Water Purification", cost: 10, weight: 5, critical: false, active: false, x: 165, y: 465 },
      { id: "sec", name: "Security System", cost: 10, weight: 4, critical: false, active: false, x: 795, y: 145 },
      { id: "light", name: "Emergency Lighting", cost: 5, weight: 2, critical: false, active: false, x: 795, y: 280 },
      { id: "backup", name: "Backup Generator", cost: 15, weight: 6, critical: false, active: false, x: 795, y: 415 },
    ],
  },
];

const hasDOM = typeof document !== "undefined";
const canvas = hasDOM ? document.getElementById("gameCanvas") : null;
const ctx = canvas ? canvas.getContext("2d") : null;

const ui = hasDOM
  ? {
      levelBadge: document.getElementById("levelBadge"),
      levelSubtitle: document.getElementById("levelSubtitle"),
      energyFill: document.getElementById("energyFill"),
      hudEnergy: document.getElementById("hudEnergy"),
      survivalFill: document.getElementById("survivalFill"),
      hudSurvival: document.getElementById("hudSurvival"),
      hudOxygen: document.getElementById("hudOxygen"),
      hudTemp: document.getElementById("hudTemp"),
      hudTimer: document.getElementById("hudTimer"),
      hudScore: document.getElementById("hudScore"),
      batteryBadge: document.getElementById("batteryBadge"),
      systemsList: document.getElementById("systemsList"),
      eventBanner: document.getElementById("eventBanner"),
      soundBtn: document.getElementById("soundBtn"),
      pauseBtn: document.getElementById("pauseBtn"),
      levelsBtn: document.getElementById("levelsBtn"),
      restartBtn: document.getElementById("restartBtn"),
      menuOverlay: document.getElementById("menuOverlay"),
      playBtn: document.getElementById("playBtn"),
      menuLevelsBtn: document.getElementById("menuLevelsBtn"),
      levelSelectOverlay: document.getElementById("levelSelectOverlay"),
      closeLevelsBtn: document.getElementById("closeLevelsBtn"),
      levelCardsGrid: document.getElementById("levelCardsGrid"),
      pauseOverlay: document.getElementById("pauseOverlay"),
      resumeBtn: document.getElementById("resumeBtn"),
      pauseRestartBtn: document.getElementById("pauseRestartBtn"),
      pauseMenuBtn: document.getElementById("pauseMenuBtn"),
      resultOverlay: document.getElementById("resultOverlay"),
      resultCard: document.getElementById("resultCard"),
      resultTitle: document.getElementById("resultTitle"),
      resultBody: document.getElementById("resultBody"),
      nextLevelBtn: document.getElementById("nextLevelBtn"),
      retryBtn: document.getElementById("retryBtn"),
      resultMenuBtn: document.getElementById("resultMenuBtn"),
    }
  : null;

const audio = {
  ctx: null,
  enabled: true,
  ensure() {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  },
  play(freq, dur, type = "triangle", gainVal = 0.06) {
    const ac = this.ensure();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur);
  },
  sfx(kind) {
    if (!this.enabled) return;
    if (kind === "toggle") this.play(540, 0.06, "triangle", 0.06);
    else if (kind === "deny") this.play(190, 0.12, "square", 0.07);
    else if (kind === "warn") this.play(680, 0.12, "sine", 0.06);
    else if (kind === "lose") this.play(140, 0.3, "sawtooth", 0.1);
    else if (kind === "win") [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.play(f, 0.14, "triangle", 0.07), i * 80));
  },
  toggle() {
    this.enabled = !this.enabled;
    if (hasDOM && ui.soundBtn) ui.soundBtn.textContent = this.enabled ? "Sound: ON" : "Sound: OFF";
  },
};

let progress = loadProgress();
let state = null;
let lastTime = 0;

function loadProgress() {
  const fallback = { unlockedLevel: 1, completed: {} };
  try {
    if (typeof localStorage === "undefined") return fallback;
    const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      unlockedLevel: Math.max(1, Math.min(LEVELS.length, Number(parsed.unlockedLevel) || 1)),
      completed: parsed.completed && typeof parsed.completed === "object" ? parsed.completed : {},
    };
  } catch {
    return fallback;
  }
}

function saveProgress() {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
}

function getActiveEnergyCost(systems) {
  return systems.reduce((sum, s) => sum + (s.active ? s.cost : 0), 0);
}

function getRemainingEnergy(st = state) {
  if (!st) return 0;
  return st.totalEnergy - getActiveEnergyCost(st.systems);
}

function createLevelState(levelIndex, gameState = GAME_STATES.PLAYING) {
  const idx = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
  const spec = LEVELS[idx];
  return {
    gameState,
    levelIndex: idx,
    levelId: spec.id,
    levelName: spec.name,
    difficulty: spec.difficulty,
    totalEnergy: spec.initialEnergy,
    baseEnergy: spec.initialEnergy,
    timeLeft: spec.timeLimit,
    survival: 100,
    oxygen: 96,
    temperature: 22,
    battery: spec.hasBattery ? 100 : null,
    score: 0,
    elapsed: 0,
    eventTimer: 7.5,
    eventMessage: "All systems nominal.",
    systems: spec.systems.map((s) => ({ ...s, failed: false })),
  };
}

function hideAllOverlays() {
  if (!hasDOM) return;
  ui.menuOverlay.classList.add("hidden");
  ui.levelSelectOverlay.classList.add("hidden");
  ui.pauseOverlay.classList.add("hidden");
  ui.resultOverlay.classList.add("hidden");
}

function startLevel(levelIndex) {
  const targetId = (LEVELS[levelIndex] && LEVELS[levelIndex].id) || 1;
  if (targetId > progress.unlockedLevel) return false;
  state = createLevelState(levelIndex, GAME_STATES.PLAYING);
  hideAllOverlays();
  renderSystemsPanel();
  updateHUD();
  return true;
}

function restartLevel() {
  startLevel(state ? state.levelIndex : 0);
}

function toggleSystem(sysId) {
  if (!state || state.gameState !== GAME_STATES.PLAYING) return false;
  const sys = state.systems.find((s) => s.id === sysId);
  if (!sys) return false;

  if (sys.failed) {
    sys.failed = false;
  }

  if (!sys.active) {
    if (getRemainingEnergy(state) < sys.cost) {
      state.eventMessage = `Insufficient energy for ${sys.name} (needs ${sys.cost}).`;
      audio.sfx("deny");
      updateHUD();
      return false;
    }
    sys.active = true;
  } else {
    sys.active = false;
  }

  audio.sfx("toggle");
  renderSystemsPanel();
  updateHUD();
  return true;
}

function triggerEnd(won, reason) {
  if (!state) return;
  state.gameState = won ? GAME_STATES.WON : GAME_STATES.LOST;
  if (won) {
    const effBonus = Math.round(Math.max(0, getRemainingEnergy(state)) * 4);
    state.score += 500 + effBonus;
    progress.completed[state.levelId] = true;
    if (state.levelId >= progress.unlockedLevel && state.levelId < LEVELS.length) {
      progress.unlockedLevel = state.levelId + 1;
    }
    saveProgress();
    audio.sfx("win");
  } else {
    audio.sfx("lose");
  }
  if (!hasDOM) return;
  ui.resultOverlay.classList.remove("hidden");
  ui.resultCard.classList.toggle("lose", !won);
  if (won) {
    const hasNext = state.levelIndex < LEVELS.length - 1;
    ui.resultTitle.textContent = hasNext ? `LEVEL ${state.levelId} COMPLETE!` : "FACILITY SAVED!";
    ui.resultBody.textContent = `${reason} Score: ${state.score} | Remaining Energy: ${getRemainingEnergy(state)}`;
    ui.nextLevelBtn.classList.toggle("hidden", !hasNext);
  } else {
    ui.resultTitle.textContent = "FACILITY FAILURE";
    ui.resultBody.textContent = `${reason} Final Score: ${state.score}`;
    ui.nextLevelBtn.classList.add("hidden");
  }
  updateHUD();
}

function update(dt) {
  if (!state || state.gameState !== GAME_STATES.PLAYING) return;
  const spec = LEVELS[state.levelIndex];
  state.elapsed += dt;
  state.timeLeft = Math.max(0, state.timeLeft - dt);

  if (state.timeLeft <= 0) {
    triggerEnd(true, "Bunker survived until rescue countdown reached zero!");
    return;
  }

  // Environmental updates
  const lifeOn = state.systems.some((s) => s.id === "life" && s.active);
  const oxySys = state.systems.find((s) => s.id === "oxy");
  const tempSys = state.systems.find((s) => s.id === "temp");

  if (spec.envChallenge) {
    const oxyDelta = oxySys && oxySys.active ? 2.5 : -4.8;
    state.oxygen = Math.max(0, Math.min(100, state.oxygen + oxyDelta * dt));

    const tempDelta = tempSys && tempSys.active ? (22 - state.temperature) * 0.45 : -1.1;
    state.temperature = Math.max(0, Math.min(45, state.temperature + tempDelta * dt));

    if (state.oxygen <= 15) {
      triggerEnd(false, "Oxygen levels dropped to lethal levels!");
      return;
    }
    if (state.temperature <= 5 || state.temperature >= 40) {
      triggerEnd(false, "Bunker temperature reached critical extremes!");
      return;
    }
  }

  // Survival meter & weighted score
  const activeWeight = state.systems.reduce((sum, s) => sum + (s.active ? s.weight : 0), 0);
  if (!lifeOn) {
    state.survival = Math.max(0, state.survival - 14 * dt);
    state.eventMessage = "WARNING: Life Support is OFFLINE!";
  } else {
    state.survival = Math.min(100, state.survival + 3 * dt);
  }

  if (state.survival <= 0) {
    triggerEnd(false, "Facility survival integrity collapsed!");
    return;
  }

  state.score += Math.round((activeWeight * 2 + getRemainingEnergy(state) * 0.2) * dt);

  // Fluctuations & power failures
  if (spec.fluctuations || spec.failures) {
    state.eventTimer -= dt;
    if (state.eventTimer <= 0) {
      state.eventTimer = 8.0;
      if (spec.failures && Math.random() < 0.55) {
        const activeNonLife = state.systems.filter((s) => s.active && s.id !== "life");
        if (activeNonLife.length > 0) {
          const target = activeNonLife[Math.floor(Math.random() * activeNonLife.length)];
          target.active = false;
          target.failed = true;
          state.eventMessage = `ALERT: ${target.name} tripped offline!`;
          audio.sfx("warn");
          renderSystemsPanel();
        }
      } else if (spec.fluctuations) {
        const shift = Math.random() < 0.5 ? -5 : 5;
        state.totalEnergy = Math.max(35, Math.min(spec.initialEnergy + 10, state.totalEnergy + shift));
        state.eventMessage = `Power fluctuation: Total Energy is now ${state.totalEnergy}.`;
        audio.sfx("warn");
      }
    }
  }

  if (state.battery !== null) {
    const backup = state.systems.find((s) => s.id === "backup" && s.active);
    state.battery = Math.max(0, Math.min(100, state.battery + (backup ? 6 : -1.5) * dt));
  }
}

function renderSystemsPanel() {
  if (!hasDOM || !state) return;
  ui.systemsList.innerHTML = "";
  state.systems.forEach((s) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `sys-btn${s.active ? " active" : ""}${s.failed ? " failed" : ""}`;
    btn.innerHTML = `
      <div class="sys-top">
        <span>${s.name}</span>
        <span>${s.active ? "ON" : "OFF"}</span>
      </div>
      <div class="sys-meta">
        <span>Cost: ${s.cost} | Wt: ${s.weight}</span>
        <span>${s.critical ? "CRITICAL" : "OPTIONAL"}</span>
      </div>
    `;
    btn.addEventListener("click", () => toggleSystem(s.id));
    ui.systemsList.appendChild(btn);
  });
}

function updateHUD() {
  if (!hasDOM || !state) return;
  const rem = getRemainingEnergy(state);
  ui.levelBadge.textContent = `LVL ${state.levelId} / ${LEVELS.length}`;
  ui.levelSubtitle.textContent = `${state.levelName} (${state.difficulty})`;
  ui.energyFill.style.width = `${Math.max(0, Math.min(100, (rem / state.totalEnergy) * 100))}%`;
  ui.hudEnergy.textContent = `${rem} / ${state.totalEnergy}`;
  ui.survivalFill.style.width = `${Math.round(state.survival)}%`;
  ui.hudSurvival.textContent = `${Math.round(state.survival)}%`;
  ui.hudOxygen.textContent = `${Math.round(state.oxygen)}%`;
  ui.hudTemp.textContent = `${Math.round(state.temperature)}°C`;
  ui.hudTimer.textContent = `${Math.ceil(state.timeLeft)}s`;
  ui.hudScore.textContent = `${state.score}`;
  ui.eventBanner.textContent = state.eventMessage;
  ui.pauseBtn.textContent = state.gameState === GAME_STATES.PAUSED ? "Resume" : "Pause";
  if (state.battery === null) {
    ui.batteryBadge.classList.add("hidden");
  } else {
    ui.batteryBadge.classList.remove("hidden");
    ui.batteryBadge.textContent = `BAT: ${Math.round(state.battery)}%`;
  }
}

function openLevelSelect() {
  if (!hasDOM) return;
  ui.levelCardsGrid.innerHTML = "";
  LEVELS.forEach((lvl, idx) => {
    const unlocked = lvl.id <= progress.unlockedLevel;
    const completed = Boolean(progress.completed[lvl.id]);
    const card = document.createElement("button");
    card.type = "button";
    card.className = `level-card${unlocked ? "" : " locked"}${completed ? " completed" : ""}`;
    card.innerHTML = `<strong>Level ${lvl.id}: ${lvl.name}</strong><span>${lvl.description}</span><small>${completed ? "COMPLETED" : unlocked ? "UNLOCKED" : "LOCKED"}</small>`;
    if (unlocked) card.addEventListener("click", () => startLevel(idx));
    ui.levelCardsGrid.appendChild(card);
  });
  hideAllOverlays();
  ui.levelSelectOverlay.classList.remove("hidden");
}

function render() {
  if (!ctx || !state) return;
  ctx.clearRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
  ctx.fillStyle = "#070d18";
  ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

  // Bunker grid
  ctx.strokeStyle = "rgba(34, 211, 238, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 40; x < CONFIG.WIDTH; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CONFIG.HEIGHT);
    ctx.stroke();
  }

  // Central Power Generator
  const cx = CONFIG.WIDTH / 2;
  const cy = CONFIG.HEIGHT / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.elapsed * 1.2);
  ctx.strokeStyle = "#22d3ee";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(54, 0);
    ctx.stroke();
  }
  ctx.restore();

  // Power lines & system nodes
  state.systems.forEach((s) => {
    ctx.strokeStyle = s.active ? "#22c55e" : s.failed ? "#ef4444" : "#334155";
    ctx.lineWidth = s.active ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();

    ctx.fillStyle = s.active ? "#064e3b" : s.failed ? "#7f1d1d" : "#0f172a";
    ctx.strokeStyle = s.active ? "#22c55e" : s.failed ? "#ef4444" : "#64748b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(s.x - 68, s.y - 26, 136, 52, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(s.name, s.x, s.y - 4);
    ctx.fillStyle = s.active ? "#86efac" : "#94a3b8";
    ctx.fillText(`${s.cost}E | ${s.active ? "ON" : "OFF"}`, s.x, s.y + 14);
    ctx.textAlign = "left";
  });
}

function gameLoop(ts) {
  if (!lastTime) lastTime = ts;
  const dt = Math.min(0.05, (ts - lastTime) / 1000);
  lastTime = ts;
  update(dt);
  updateHUD();
  render();
  if (typeof requestAnimationFrame !== "undefined") requestAnimationFrame(gameLoop);
}

if (hasDOM) {
  canvas.addEventListener("click", (evt) => {
    if (!state) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((evt.clientX - rect.left) / rect.width) * CONFIG.WIDTH;
    const y = ((evt.clientY - rect.top) / rect.height) * CONFIG.HEIGHT;
    const hit = state.systems.find((s) => Math.abs(s.x - x) <= 70 && Math.abs(s.y - y) <= 28);
    if (hit) toggleSystem(hit.id);
  });

  ui.playBtn.addEventListener("click", () => startLevel(0));
  ui.menuLevelsBtn.addEventListener("click", openLevelSelect);
  ui.levelsBtn.addEventListener("click", openLevelSelect);
  ui.closeLevelsBtn.addEventListener("click", () => {
    ui.levelSelectOverlay.classList.add("hidden");
    if (state && state.gameState === GAME_STATES.MENU) ui.menuOverlay.classList.remove("hidden");
  });
  ui.soundBtn.addEventListener("click", () => audio.toggle());
  ui.pauseBtn.addEventListener("click", () => {
    if (!state) return;
    if (state.gameState === GAME_STATES.PLAYING) {
      state.gameState = GAME_STATES.PAUSED;
      ui.pauseOverlay.classList.remove("hidden");
    } else if (state.gameState === GAME_STATES.PAUSED) {
      state.gameState = GAME_STATES.PLAYING;
      ui.pauseOverlay.classList.add("hidden");
    }
    updateHUD();
  });
  ui.resumeBtn.addEventListener("click", () => {
    if (state) state.gameState = GAME_STATES.PLAYING;
    ui.pauseOverlay.classList.add("hidden");
    updateHUD();
  });
  ui.pauseRestartBtn.addEventListener("click", restartLevel);
  ui.pauseMenuBtn.addEventListener("click", () => {
    if (state) state.gameState = GAME_STATES.MENU;
    hideAllOverlays();
    ui.menuOverlay.classList.remove("hidden");
  });
  ui.restartBtn.addEventListener("click", restartLevel);
  ui.retryBtn.addEventListener("click", restartLevel);
  ui.resultMenuBtn.addEventListener("click", () => {
    if (state) state.gameState = GAME_STATES.MENU;
    hideAllOverlays();
    ui.menuOverlay.classList.remove("hidden");
  });
  ui.nextLevelBtn.addEventListener("click", () => {
    if (state && state.levelIndex < LEVELS.length - 1) startLevel(state.levelIndex + 1);
  });

  state = createLevelState(0, GAME_STATES.MENU);
  renderSystemsPanel();
  updateHUD();
  requestAnimationFrame(gameLoop);
} else {
  startLevel(0);
}

const EnergyAPI = {
  CONFIG,
  GAME_STATES,
  LEVELS,
  startLevel,
  restartLevel,
  toggleSystem,
  getRemainingEnergy,
  step: update,
  getProgress: () => ({ ...progress, completed: { ...progress.completed } }),
  getState: () => state,
};

if (typeof window !== "undefined") window.EnergyConservation = EnergyAPI;
if (typeof module !== "undefined" && module.exports) module.exports = EnergyAPI;
