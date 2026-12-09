/* =========================================================
   LUTHIER ARCHIMEDES — Core Engine, Renderer & UI Controller
   ========================================================= */

(function (global) {
  "use strict";

  const LEVELS = global.ARCHIMEDES_LEVELS || [];
  const CHAPTERS = global.ARCHIMEDES_CHAPTERS || [];
  const audio = new global.WorkshopAudio();

  const SAVE_KEY = "luthier_archimedes_save_v1";
  const OPP = [2, 3, 0, 1];
  const DX = [0, 1, 0, -1];
  const DY = [-1, 0, 1, 0];

  const SHAPE_PORTS = {
    straight: [0, 2],
    elbow: [0, 1],
    tee: [0, 1, 3],
    cross: [0, 1, 2, 3],
    double_elbow: [0, 1, 2, 3]
  };

  function rotateDirs(dirs, rot) {
    return dirs.map((d) => (d + rot) % 4);
  }

  function getWaterPorts(tile) {
    if (!tile) return [];
    const rot = tile.rot || 0;
    if (tile.kind === "source" || tile.kind === "cistern") return tile.water.slice();
    if (tile.kind === "pipe" || tile.kind === "gate") return rotateDirs(SHAPE_PORTS[tile.shape], rot);
    if (tile.kind === "screw") return rotateDirs([0, 2], rot);
    if (tile.kind === "dual") return rotateDirs(SHAPE_PORTS[tile.waterShape], (rot + (tile.waterOffset || 0)) % 4);
    if (tile.kind === "resonator" && tile.waterShape) return rotateDirs(SHAPE_PORTS[tile.waterShape], rot);
    return [];
  }

  function getWaterExitDirs(tile, inDir) {
    const rot = tile.rot || 0;
    if (tile.kind === "pipe" && tile.shape === "cross") return [OPP[inDir]];
    if (tile.kind === "pipe" && tile.shape === "double_elbow") {
      const pA = [(0 + rot) % 4, (1 + rot) % 4];
      const pB = [(2 + rot) % 4, (3 + rot) % 4];
      if (inDir === pA[0]) return [pA[1]];
      if (inDir === pA[1]) return [pA[0]];
      if (inDir === pB[0]) return [pB[1]];
      if (inDir === pB[1]) return [pB[0]];
      return [];
    }
    const ports = getWaterPorts(tile);
    if (!ports.includes(inDir)) return [];
    return ports.filter((p) => p !== inDir);
  }

  function getGearPorts(tile) {
    if (!tile) return [];
    const rot = tile.rot || 0;
    if (tile.kind === "mainspring") return tile.gear.slice();
    if (tile.kind === "screw") return rotateDirs(tile.gearBase || [1, 3], rot);
    if (tile.kind === "coupler") return rotateDirs(SHAPE_PORTS[tile.shape], rot);
    if (tile.kind === "dual") return rotateDirs(SHAPE_PORTS[tile.gearShape], (rot + (tile.gearOffset || 0)) % 4);
    return [];
  }

  function isTileRotatable(tile) {
    if (!tile || tile.fixed) return false;
    if (tile.kind === "pipe" && tile.shape === "cross") return false;
    return ["pipe", "screw", "coupler", "dual", "resonator", "gate"].includes(tile.kind);
  }

  // =========================================================
  // Persistence & Progress
  // =========================================================
  function loadProgress() {
    const fallback = { unlockedUpTo: 1, unlockAll: false, phases: {} };
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        unlockedUpTo: Math.max(1, Math.min(LEVELS.length, parsed.unlockedUpTo || 1)),
        unlockAll: Boolean(parsed.unlockAll),
        phases: parsed.phases || {}
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveProgress(prog) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(prog));
    } catch (_) {}
  }

  // =========================================================
  // DOM Elements
  // =========================================================
  const el = {
    screens: {
      menu: document.getElementById("screen-menu"),
      levels: document.getElementById("screen-levels"),
      instructions: document.getElementById("screen-instructions"),
      game: document.getElementById("screen-game")
    },
    menuCleared: document.getElementById("menu-cleared-count"),
    menuStars: document.getElementById("menu-stars-count"),
    menuScore: document.getElementById("menu-total-score"),
    btnPlayContinue: document.getElementById("btn-play-continue"),
    btnPlayLabel: document.getElementById("btn-play-label"),
    btnOpenLevels: document.getElementById("btn-open-levels"),
    btnOpenInstructions: document.getElementById("btn-open-instructions"),
    btnMenuAudio: document.getElementById("btn-menu-audio"),
    menuAudioIcon: document.getElementById("menu-audio-icon"),
    menuAudioLabel: document.getElementById("menu-audio-label"),
    btnLevelsBack: document.getElementById("btn-levels-back"),
    btnUnlockAll: document.getElementById("btn-unlock-all"),
    levelsGrid: document.getElementById("levels-grid-container"),
    btnInstructionsBack: document.getElementById("btn-instructions-back"),
    canvas: document.getElementById("game-canvas"),
    toasts: document.getElementById("floating-toasts"),
    hudPhaseNum: document.getElementById("hud-phase-num"),
    hudPhaseTitle: document.getElementById("hud-phase-title"),
    hudTimerBox: document.getElementById("hud-timer-box"),
    hudTimer: document.getElementById("hud-timer"),
    hudCisterns: document.getElementById("hud-cisterns"),
    hudScore: document.getElementById("hud-score"),
    hudStreak: document.getElementById("hud-streak"),
    hudHint: document.getElementById("hud-phase-hint"),
    hudLifts: document.getElementById("hud-lifts-status"),
    hudPath: document.getElementById("hud-path-status"),
    hudParcels: document.getElementById("hud-active-parcels"),
    btnPause: document.getElementById("btn-pause"),
    btnRestart: document.getElementById("btn-restart"),
    btnGameAudio: document.getElementById("btn-game-audio"),
    btnGameHelp: document.getElementById("btn-game-help"),
    btnRelease: document.getElementById("btn-release-parcel"),
    btnRotCW: document.getElementById("btn-rot-cw"),
    btnRotCCW: document.getElementById("btn-rot-ccw"),
    overlayPause: document.getElementById("overlay-pause"),
    overlayComplete: document.getElementById("overlay-complete"),
    overlayGameover: document.getElementById("overlay-gameover"),
    btnResume: document.getElementById("btn-resume"),
    btnPauseRestart: document.getElementById("btn-pause-restart"),
    btnPauseLevels: document.getElementById("btn-pause-levels"),
    btnPauseMenu: document.getElementById("btn-pause-menu"),
    completeTierTag: document.getElementById("complete-tier-tag"),
    completeTitle: document.getElementById("complete-title"),
    completeStars: document.getElementById("complete-stars"),
    resScore: document.getElementById("res-score"),
    resTime: document.getElementById("res-time"),
    resClean: document.getElementById("res-clean"),
    resMoves: document.getElementById("res-moves"),
    completeMsg: document.getElementById("complete-message"),
    btnNextLevel: document.getElementById("btn-next-level"),
    btnCompleteReplay: document.getElementById("btn-complete-replay"),
    btnCompleteLevels: document.getElementById("btn-complete-levels"),
    btnRetryLevel: document.getElementById("btn-retry-level"),
    btnFailLevels: document.getElementById("btn-fail-levels"),
    btnFailMenu: document.getElementById("btn-fail-menu")
  };

  const ctx = el.canvas.getContext("2d");

  // =========================================================
  // Application State
  // =========================================================
  const state = {
    progress: loadProgress(),
    currentScreen: "menu",
    returnScreenFromManual: "menu",
    levelIndex: 0,
    level: null,
    grid: [],
    sources: [],
    cisterns: [],
    screws: [],
    poweredKeys: new Set(),
    openGateKeys: new Set(),
    previewWaterKeys: new Set(),
    previewCleanSources: [],
    parcels: [],
    particles: [],
    cursor: { x: 0, y: 0 },
    hover: { x: -1, y: -1 },
    timeLeft: 0,
    score: 0,
    moves: 0,
    cleanPasses: 0,
    streak: 0,
    paused: false,
    ended: false,
    animTime: 0,
    lastFrame: performance.now(),
    boardMetrics: { x: 0, y: 0, tileSize: 80, cols: 5, rows: 4 }
  };

  // =========================================================
  // Screen Navigation & Audio UI
  // =========================================================
  function showScreen(name) {
    Object.entries(el.screens).forEach(([k, sec]) => {
      sec.classList.toggle("active", k === name);
    });
    state.currentScreen = name;
    if (name === "menu") renderMenuStats();
    if (name === "levels") renderLevelSelect();
    if (name === "game") {
      resizeCanvas();
      el.canvas.focus();
    }
  }

  function updateAudioUI() {
    const muted = audio.muted;
    el.menuAudioIcon.textContent = muted ? "🔇" : "🔊";
    el.menuAudioLabel.textContent = muted ? "Sound: Off" : "Sound: On";
    el.btnMenuAudio.setAttribute("aria-pressed", String(muted));
    el.btnGameAudio.textContent = muted ? "🔇" : "🔊";
  }

  function renderMenuStats() {
    const prog = state.progress;
    let cleared = 0;
    let stars = 0;
    let totalScore = 0;
    for (const lvl of LEVELS) {
      const rec = prog.phases[lvl.id];
      if (rec && rec.completed) {
        cleared += 1;
        stars += rec.stars || 0;
        totalScore += rec.bestScore || 0;
      }
    }
    el.menuCleared.textContent = `${cleared} / ${LEVELS.length}`;
    el.menuStars.textContent = `${stars} / ${LEVELS.length * 3}`;
    el.menuScore.textContent = totalScore.toLocaleString();
    const nextPhase = Math.min(LEVELS.length, prog.unlockedUpTo);
    el.btnPlayLabel.textContent = cleared === 0 ? "Enter Workshop (Phase 1)" : `Continue (Phase ${nextPhase})`;
  }

  function renderLevelSelect() {
    const prog = state.progress;
    el.btnUnlockAll.textContent = prog.unlockAll ? "All Unlocked ✓" : "Unlock All";
    el.levelsGrid.innerHTML = "";

    for (const ch of CHAPTERS) {
      const block = document.createElement("div");
      block.className = "chapter-block";
      const header = document.createElement("div");
      header.className = "chapter-header";
      header.innerHTML = `<h3>${ch.title}</h3><span>Phases ${ch.range[0]}–${ch.range[1]}</span>`;
      block.appendChild(header);

      const row = document.createElement("div");
      row.className = "levels-row";

      for (let id = ch.range[0]; id <= ch.range[1]; id++) {
        const lvl = LEVELS[id - 1];
        if (!lvl) continue;
        const rec = prog.phases[lvl.id];
        const unlocked = prog.unlockAll || lvl.id <= prog.unlockedUpTo;
        const tile = document.createElement("button");
        tile.className = "level-tile" + (rec && rec.completed ? " completed" : "") + (!unlocked ? " locked" : "");
        tile.disabled = !unlocked;

        const starsCount = rec ? rec.stars || 0 : 0;
        const starsText = unlocked
          ? "★".repeat(starsCount) + "☆".repeat(3 - starsCount)
          : "🔒 Locked";

        tile.innerHTML = `
          <div class="level-tile-top">
            <span>PHASE ${String(lvl.id).padStart(2, "0")}</span>
            <span>${rec && rec.bestScore ? rec.bestScore : `${lvl.timeLimit}s`}</span>
          </div>
          <div class="level-tile-name">${lvl.title}</div>
          <div class="level-tile-stars">${starsText}</div>
        `;
        if (unlocked) {
          tile.addEventListener("click", () => startLevel(lvl.id - 1));
        }
        row.appendChild(tile);
      }

      block.appendChild(row);
      el.levelsGrid.appendChild(block);
    }
  }

  // =========================================================
  // Level Initialization & Mechanics Analysis
  // =========================================================
  function startLevel(index) {
    const lvl = LEVELS[index];
    if (!lvl) return;
    state.levelIndex = index;
    state.level = lvl;
    state.grid = Array.from({ length: lvl.rows }, () => Array(lvl.cols).fill(null));
    state.sources = [];
    state.cisterns = [];
    state.screws = [];
    state.parcels = [];
    state.particles = [];
    state.timeLeft = lvl.timeLimit;
    state.score = 0;
    state.moves = 0;
    state.cleanPasses = 0;
    state.streak = 0;
    state.paused = false;
    state.ended = false;

    for (const raw of lvl.tiles) {
      const tile = {
        ...raw,
        rot: raw.rot || 0,
        visualAngle: (raw.rot || 0) * (Math.PI / 2),
        filled: 0,
        pulse: 0
      };
      state.grid[tile.y][tile.x] = tile;
      if (tile.kind === "source") state.sources.push(tile);
      if (tile.kind === "cistern") state.cisterns.push(tile);
      if (tile.kind === "screw") state.screws.push(tile);
    }

    // Place keyboard cursor on first rotatable tile
    state.cursor = { x: 0, y: 0 };
    outer: for (let y = 0; y < lvl.rows; y++) {
      for (let x = 0; x < lvl.cols; x++) {
        if (isTileRotatable(state.grid[y][x])) {
          state.cursor = { x, y };
          break outer;
        }
      }
    }

    hideAllOverlays();
    el.toasts.innerHTML = "";
    el.hudPhaseNum.textContent = `PHASE ${lvl.id} / ${LEVELS.length}`;
    el.hudPhaseTitle.textContent = lvl.title;
    el.hudHint.textContent = lvl.hint;

    recomputeNetworkState();
    updateHUD();
    showScreen("game");
  }

  function hideAllOverlays() {
    el.overlayPause.classList.add("hidden");
    el.overlayComplete.classList.add("hidden");
    el.overlayGameover.classList.add("hidden");
  }

  function showToast(text, tone = "info") {
    const div = document.createElement("div");
    div.className = `toast-pill ${tone}`;
    div.textContent = text;
    el.toasts.appendChild(div);
    setTimeout(() => div.remove(), 2150);
  }

  function computePoweredSet() {
    const powered = new Set();
    const queue = [];
    const { cols, rows } = state.level;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const t = state.grid[y][x];
        if (t && t.kind === "mainspring") {
          const k = `${x},${y}`;
          powered.add(k);
          queue.push(t);
        }
      }
    }
    while (queue.length) {
      const t = queue.shift();
      for (const d of getGearPorts(t)) {
        const nx = t.x + DX[d];
        const ny = t.y + DY[d];
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const nt = state.grid[ny][nx];
        if (!nt) continue;
        if (getGearPorts(nt).includes(OPP[d])) {
          const nk = `${nx},${ny}`;
          if (!powered.has(nk)) {
            powered.add(nk);
            queue.push(nt);
          }
        }
      }
    }
    return powered;
  }

  function computeOpenGates() {
    const open = new Set();
    const { cols, rows } = state.level;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const t = state.grid[y][x];
        if (t && t.kind === "gate") {
          for (let d = 0; d < 4; d++) {
            const nx = x + DX[d];
            const ny = y + DY[d];
            if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
            const nt = state.grid[ny][nx];
            if (nt && nt.kind === "resonator") {
              const pinDir = ((nt.pinBase || 0) + (nt.rot || 0)) % 4;
              if (pinDir === OPP[d]) {
                open.add(`${x},${y}`);
                break;
              }
            }
          }
        }
      }
    }
    return open;
  }

  function traceSourcePath(source) {
    const { cols, rows } = state.level;
    const outDir = source.water[0];
    const visitedTiles = new Set([`${source.x},${source.y}`]);
    const deliveries = [];
    const errors = [];

    const queue = [
      {
        x: source.x + DX[outDir],
        y: source.y + DY[outDir],
        inDir: OPP[outDir],
        elev: 0,
        visited: new Set()
      }
    ];

    while (queue.length) {
      const cur = queue.shift();
      if (cur.x < 0 || cur.y < 0 || cur.x >= cols || cur.y >= rows) {
        errors.push("out_of_bounds");
        continue;
      }
      const t = state.grid[cur.y][cur.x];
      if (!t) {
        errors.push("empty");
        continue;
      }
      if (t.kind === "dissonant") {
        errors.push("dissonant");
        continue;
      }
      if (t.kind === "cistern") {
        if (!t.water.includes(cur.inDir)) {
          errors.push("wrong_cistern_port");
        } else if (cur.elev < (t.reqElev || 1)) {
          errors.push("low_elevation");
        } else {
          visitedTiles.add(`${cur.x},${cur.y}`);
          deliveries.push(t);
        }
        continue;
      }
      const vKey = `${cur.x},${cur.y},${cur.inDir}`;
      if (cur.visited.has(vKey)) {
        errors.push("loop");
        continue;
      }
      const nextVisited = new Set(cur.visited);
      nextVisited.add(vKey);

      if (t.kind === "gate" && !state.openGateKeys.has(`${cur.x},${cur.y}`)) {
        errors.push("gate_locked");
        continue;
      }

      let nextElev = cur.elev;
      if (t.kind === "screw") {
        if (!getWaterPorts(t).includes(cur.inDir)) {
          errors.push("screw_port");
          continue;
        }
        if (!state.poweredKeys.has(`${cur.x},${cur.y}`)) {
          errors.push("screw_unpowered");
          continue;
        }
        nextElev += 1;
      }

      const exits = getWaterExitDirs(t, cur.inDir);
      if (!exits.length) {
        errors.push("mismatched_port");
        continue;
      }
      visitedTiles.add(`${cur.x},${cur.y}`);
      for (const out of exits) {
        queue.push({
          x: cur.x + DX[out],
          y: cur.y + DY[out],
          inDir: OPP[out],
          elev: nextElev,
          visited: nextVisited
        });
      }
    }

    return {
      visitedTiles,
      deliveries,
      errors,
      isClean: errors.length === 0 && deliveries.length > 0
    };
  }

  function recomputeNetworkState() {
    if (!state.level) return;
    const prevPowered = state.poweredKeys ? state.poweredKeys.size : 0;
    state.poweredKeys = computePoweredSet();
    state.openGateKeys = computeOpenGates();
    state.previewWaterKeys = new Set();
    state.previewCleanSources = [];

    for (const s of state.sources) {
      const res = traceSourcePath(s);
      for (const k of res.visitedTiles) state.previewWaterKeys.add(k);
      if (res.isClean) state.previewCleanSources.push({ source: s, deliveries: res.deliveries });
    }

    // Play subtle gear chime if a new screw became powered via player rotation
    const newPoweredScrews = state.screws.filter((sc) => state.poweredKeys.has(`${sc.x},${sc.y}`)).length;
    if (state.moves > 0 && state.poweredKeys.size > prevPowered && newPoweredScrews > 0) {
      audio.playGearEngage();
    }
  }

  // =========================================================
  // Player Interactions: Rotate & Release Parcels
  // =========================================================
  function hasParcelAt(x, y) {
    return state.parcels.some((p) => p.x === x && p.y === y);
  }

  function rotateTileAt(x, y, delta = 1) {
    if (state.paused || state.ended || state.currentScreen !== "game") return;
    const { cols, rows } = state.level;
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    const tile = state.grid[y][x];
    if (!isTileRotatable(tile)) return;
    if (hasParcelAt(x, y)) {
      showToast("Channel locked while water parcel passes!", "info");
      return;
    }
    tile.rot = (tile.rot + delta + 4) % 4;
    state.moves += 1;
    recomputeNetworkState();
    const snapped = state.previewCleanSources.length > 0;
    audio.playRotate(snapped);
    updateHUD();
  }

  function releaseParcelFromSource(source) {
    if (!source || state.paused || state.ended) return;
    const outDir = source.water[0];
    state.parcels.push({
      x: source.x,
      y: source.y,
      inDir: OPP[outDir],
      outDir,
      progress: 0.52, // start exiting source spout cleanly
      elev: 0,
      visited: new Set(),
      splitDone: false
    });
    source.pulse = 1.0;
    audio.playWaterRelease();
    updateHUD();
  }

  function releaseSmartParcels() {
    if (state.paused || state.ended || state.currentScreen !== "game") return;
    // Prefer any source whose current traced path cleanly feeds at least one unfilled cistern
    const readyUnfilled = state.previewCleanSources.filter((entry) =>
      entry.deliveries.some((cis) => cis.filled < cis.need)
    );
    if (readyUnfilled.length > 0) {
      for (const entry of readyUnfilled) {
        releaseParcelFromSource(entry.source);
      }
      return;
    }
    // Fallback: if player has cursor on a source, release from that one; else release from first source
    const cursorTile = state.grid[state.cursor.y]?.[state.cursor.x];
    if (cursorTile && cursorTile.kind === "source") {
      releaseParcelFromSource(cursorTile);
    } else if (state.sources.length > 0) {
      releaseParcelFromSource(state.sources[0]);
    }
  }

  // =========================================================
  // Parcel Simulation, Clean Passes & Penalties
  // =========================================================
  function spawnBurst(gx, gy, color, count = 14) {
    const m = state.boardMetrics;
    const px = m.x + (gx + 0.5) * m.tileSize;
    const py = m.y + (gy + 0.5) * m.tileSize;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 90;
      state.particles.push({
        x: px,
        y: py,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.55 + Math.random() * 0.3,
        maxLife: 0.85,
        radius: 2.5 + Math.random() * 2.5,
        color
      });
    }
  }

  function applyPenalty(x, y, seconds, message, isDissonant = false) {
    state.timeLeft = Math.max(0, state.timeLeft - seconds);
    state.streak = 0;
    audio.playDissonance();
    spawnBurst(x, y, isDissonant ? "#ff5b4f" : "#64d8f7", isDissonant ? 18 : 12);
    showToast(`-${seconds}s ${message}`, "bad");
    if (state.timeLeft <= 0) {
      triggerGameOver();
    }
  }

  function checkVictory() {
    const allFilled = state.cisterns.every((c) => c.filled >= c.need);
    if (!allFilled || state.ended) return;
    state.ended = true;
    audio.playPhaseComplete();

    const timeBonus = Math.round(state.timeLeft * 12);
    const efficiencyBonus = Math.max(0, (state.level.parMoves - state.moves + 6) * 25);
    const finalScore = state.score + timeBonus + efficiencyBonus;
    state.score = finalScore;

    // 1-3 Stars based on clean streak / no-fail / time margin
    let stars = 1;
    if (state.timeLeft >= state.level.timeLimit * 0.35) stars = 2;
    if (state.timeLeft >= state.level.timeLimit * 0.55 && state.moves <= state.level.parMoves + 6) stars = 3;

    // Save progress
    const prev = state.progress.phases[state.level.id] || { stars: 0, bestScore: 0, completed: false };
    state.progress.phases[state.level.id] = {
      completed: true,
      stars: Math.max(prev.stars, stars),
      bestScore: Math.max(prev.bestScore, finalScore)
    };
    if (state.level.id >= state.progress.unlockedUpTo && state.level.id < LEVELS.length) {
      state.progress.unlockedUpTo = state.level.id + 1;
    }
    saveProgress(state.progress);

    // Populate Victory Modal
    const isFinalPhase = state.level.id === LEVELS.length;
    el.completeTierTag.textContent = isFinalPhase ? "GRAND MASTER LUTHIER" : "RESONANCE ACHIEVED";
    el.completeTitle.textContent = isFinalPhase ? "All 20 Phases Mastered!" : `Phase ${state.level.id} Complete!`;
    el.completeStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    el.resScore.textContent = finalScore.toLocaleString();
    el.resTime.textContent = `${Math.ceil(state.timeLeft)}s`;
    el.resClean.textContent = String(state.cleanPasses);
    el.resMoves.textContent = String(state.moves);
    el.completeMsg.textContent = isFinalPhase
      ? "Every Archimedes screw, soundboard fret, and upper cistern across the workshop sings in harmony!"
      : `Time Bonus +${timeBonus} • Efficiency Bonus +${efficiencyBonus}`;
    el.btnNextLevel.style.display = isFinalPhase ? "none" : "inline-flex";
    el.overlayComplete.classList.remove("hidden");
  }

  function triggerGameOver() {
    if (state.ended) return;
    state.ended = true;
    audio.playTimerExpire();
    el.overlayGameover.classList.remove("hidden");
  }

  function stepParcels(dt) {
    const { cols, rows } = state.level;
    const speed = 3.2; // tiles per second
    const survivors = [];

    for (let i = 0; i < state.parcels.length; i++) {
      const p = state.parcels[i];
      p.progress += dt * speed;

      // Handle Tee-splitter midpoint split
      const currTile = state.grid[p.y]?.[p.x];
      if (currTile && currTile.kind === "pipe" && currTile.shape === "tee" && !p.splitDone && p.progress >= 0.5) {
        p.splitDone = true;
        const exits = getWaterExitDirs(currTile, p.inDir);
        if (exits.length > 0) {
          p.outDir = exits[0];
          for (let eIdx = 1; eIdx < exits.length; eIdx++) {
            survivors.push({
              x: p.x,
              y: p.y,
              inDir: p.inDir,
              outDir: exits[eIdx],
              progress: p.progress,
              elev: p.elev,
              visited: new Set(p.visited),
              splitDone: true
            });
          }
        }
      }

      if (p.progress < 1.0) {
        survivors.push(p);
        continue;
      }

      // Advance into next tile along p.outDir
      const nx = p.x + DX[p.outDir];
      const ny = p.y + DY[p.outDir];
      const inDir = OPP[p.outDir];

      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) {
        applyPenalty(p.x, p.y, 4, "Channel Spilled Off Bench!");
        continue;
      }

      const nt = state.grid[ny][nx];
      if (!nt) {
        applyPenalty(nx, ny, 4, "Open Channel Leak!");
        continue;
      }

      if (nt.kind === "dissonant") {
        nt.pulse = 1.0;
        applyPenalty(nx, ny, 5, "Dissonant String Snapped!", true);
        continue;
      }

      if (nt.kind === "cistern") {
        if (!nt.water.includes(inDir)) {
          applyPenalty(nx, ny, 4, "Wrong Cistern Intake!");
          continue;
        }
        const reqElev = nt.reqElev || 1;
        if (p.elev < reqElev) {
          applyPenalty(nx, ny, 4, `Needs Elevation ${reqElev} (Use Lift!)`);
          continue;
        }
        if (nt.filled >= nt.need) {
          applyPenalty(nx, ny, 2, "Cistern Already Full!");
          continue;
        }

        // CLEAN PASS!
        nt.filled += 1;
        nt.pulse = 1.0;
        state.cleanPasses += 1;
        state.streak += 1;
        const gainPts = 250 + state.streak * 50;
        state.score += gainPts;
        state.timeLeft += state.level.cleanBonus;
        audio.playCleanPass(state.streak);
        spawnBurst(nx, ny, "#64d8f7", 16);
        spawnBurst(nx, ny, "#f2cf7e", 8);
        showToast(`+${state.level.cleanBonus}s CLEAN PASS! (+${gainPts})`, "good");
        checkVictory();
        if (state.ended) break;
        continue;
      }

      const vKey = `${nx},${ny},${inDir}`;
      if (p.visited.has(vKey)) {
        applyPenalty(nx, ny, 4, "Hydraulic Loop Spill!");
        continue;
      }
      p.visited.add(vKey);

      if (nt.kind === "gate" && !state.openGateKeys.has(`${nx},${ny}`)) {
        applyPenalty(nx, ny, 4, "Harmonic Gate Locked!");
        continue;
      }

      let nextElev = p.elev;
      if (nt.kind === "screw") {
        if (!getWaterPorts(nt).includes(inDir)) {
          applyPenalty(nx, ny, 4, "Screw Intake Mismatched!");
          continue;
        }
        if (!state.poweredKeys.has(`${nx},${ny}`)) {
          applyPenalty(nx, ny, 4, "Archimedes Screw Unpowered!");
          continue;
        }
        nextElev += 1;
        nt.pulse = 1.0;
        audio.playLiftRise();
        spawnBurst(nx, ny, "#f2cf7e", 8);
      }

      const exits = getWaterExitDirs(nt, inDir);
      if (!exits.length) {
        applyPenalty(nx, ny, 4, "Blocked Channel Connection!");
        continue;
      }

      p.x = nx;
      p.y = ny;
      p.inDir = inDir;
      p.outDir = exits[0];
      p.progress -= 1.0;
      p.elev = nextElev;
      p.splitDone = false;
      survivors.push(p);
    }

    state.parcels = survivors;
  }

  // =========================================================
  // HUD Updates
  // =========================================================
  function updateHUD() {
    if (!state.level) return;
    const secs = Math.max(0, Math.ceil(state.timeLeft));
    const mm = String(Math.floor(secs / 60)).padStart(2, "0");
    const ss = String(secs % 60).padStart(2, "0");
    el.hudTimer.textContent = `${mm}:${ss}`;
    el.hudTimerBox.classList.toggle("urgent", secs <= 15);

    const totalNeed = state.cisterns.reduce((acc, c) => acc + c.need, 0);
    const totalFilled = state.cisterns.reduce((acc, c) => acc + c.filled, 0);
    el.hudCisterns.textContent = `${totalFilled} / ${totalNeed}`;
    el.hudScore.textContent = state.score.toLocaleString();
    el.hudStreak.textContent = `${state.cleanPasses} (${state.streak}x)`;

    const poweredScrews = state.screws.filter((s) => state.poweredKeys.has(`${s.x},${s.y}`)).length;
    el.hudLifts.textContent = `${poweredScrews} / ${state.screws.length}`;
    el.hudLifts.className = "status-val " + (poweredScrews === state.screws.length ? "ok" : "warn");

    const cleanReady = state.previewCleanSources.some((e) => e.deliveries.some((c) => c.filled < c.need));
    el.hudPath.textContent = cleanReady ? "Aligned ✓" : "Incomplete";
    el.hudPath.className = "status-val " + (cleanReady ? "ok" : "warn");

    el.hudParcels.textContent = String(state.parcels.length);
  }

  // =========================================================
  // Canvas Geometry & Acoustic Workshop Rendering
  // =========================================================
  function resizeCanvas() {
    const wrapper = el.canvas.parentElement;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(360, Math.floor(rect.width - 20));
    const h = Math.max(260, Math.floor(rect.height - 20));
    el.canvas.width = Math.floor(w * dpr);
    el.canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    el.canvas._logicalW = w;
    el.canvas._logicalH = h;
  }

  function computeBoardMetrics() {
    const w = el.canvas._logicalW || 900;
    const h = el.canvas._logicalH || 580;
    const cols = state.level.cols;
    const rows = state.level.rows;
    const padX = 28;
    const padTop = 22;
    const padBottom = 42;
    const tileSize = Math.floor(Math.min((w - padX * 2) / cols, (h - padTop - padBottom) / rows));
    const boardW = tileSize * cols;
    const boardH = tileSize * rows;
    state.boardMetrics = {
      x: Math.floor((w - boardW) / 2),
      y: Math.floor(padTop + (h - padTop - padBottom - boardH) / 2),
      tileSize,
      cols,
      rows,
      w,
      h
    };
    return state.boardMetrics;
  }

  function describeTile(tile, gx, gy) {
    if (!tile) return `Empty Bench Slot (${gx + 1}, ${gy + 1})`;
    const key = `${tile.x},${tile.y}`;
    if (tile.kind === "source") return "Lower Spring Well • Click or press SPACE to release a water parcel";
    if (tile.kind === "cistern") return `Upper Copper Cistern (${tile.filled}/${tile.need}) • Requires Elevation ${tile.reqElev || 1}`;
    if (tile.kind === "screw") {
      const pwr = state.poweredKeys.has(key) ? "Powered ✓" : "Unpowered (Couple Mainspring Gear)";
      return `Archimedes Screw Lift • ${pwr} • Click / E to rotate`;
    }
    if (tile.kind === "mainspring") return "Brass Mainspring Drive • Supplies rotational torque to adjacent gear shafts";
    if (tile.kind === "coupler") return `Brass Gear Coupler • ${state.poweredKeys.has(key) ? "Engaged ✓" : "Idle"} • Click / E to rotate`;
    if (tile.kind === "dual") return `Dual-Function Soundboard Cam (Water + Gear) • Click / E to rotate`;
    if (tile.kind === "gate") return `Harmonic Bridge Gate • ${state.openGateKeys.has(key) ? "Unlocked ✓" : "Locked (Aim Fret Resonator Pin)"}`;
    if (tile.kind === "resonator") return "Harmonic Fret Resonator • Aim pearl pin at Bridge Gate • Click / E to rotate";
    if (tile.kind === "dissonant") return "Dissonant String Tension Block • Hazard! Keep water channels away";
    if (tile.kind === "pipe") {
      if (tile.shape === "cross") return "Over/Under Soundboard Bridge (Fixed) • Crosses streams without mixing";
      if (tile.shape === "double_elbow") return "Double-Elbow Soundboard Block • Two separate curves • Click / E to rotate";
      if (tile.shape === "tee") return "Cascade T-Splitter • Splits each parcel into two branches • Click / E to rotate";
      return "Soundboard-Fret Channel • Click / E to rotate clockwise (Q counter-clockwise)";
    }
    return "Acoustic Component";
  }

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawGearWheel(cx, cy, radius, teeth, angle, isPowered) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = isPowered ? "#f2cf7e" : "#8b6935";
    ctx.strokeStyle = "#3b2310";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    const outer = radius;
    const inner = radius * 0.76;
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const r = i % 2 === 0 ? outer : inner;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = "#2b180d";
    ctx.fill();
    ctx.strokeStyle = isPowered ? "#ffe7a3" : "#745424";
    ctx.stroke();
    ctx.restore();
  }

  function drawChannelPath(ports, half, isLiveWater, width = 14) {
    if (!ports || ports.length === 0) return;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const drawLines = (strokeStyle, lw) => {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lw;
      if (ports.length === 2 && (ports[0] + 2) % 4 !== ports[1]) {
        // Curved elbow
        const d1 = ports[0];
        const d2 = ports[1];
        ctx.beginPath();
        ctx.moveTo(DX[d1] * half, DY[d1] * half);
        ctx.quadraticCurveTo(0, 0, DX[d2] * half, DY[d2] * half);
        ctx.stroke();
      } else {
        for (const d of ports) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(DX[d] * half, DY[d] * half);
          ctx.stroke();
        }
      }
    };

    // Brass groove border
    drawLines("#b98d44", width + 5);
    // Carved dark acoustic trough
    drawLines("#1a1009", width);
    // Live water shimmer if connected
    if (isLiveWater) {
      drawLines("rgba(72, 206, 245, 0.85)", width - 5);
    }
    ctx.restore();
  }

  function drawGearShafts(ports, half, isPowered) {
    if (!ports || !ports.length) return;
    ctx.save();
    ctx.lineCap = "butt";
    for (const d of ports) {
      ctx.strokeStyle = "#3a2210";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(DX[d] * half, DY[d] * half);
      ctx.stroke();

      ctx.strokeStyle = isPowered ? "#f2cf7e" : "#9c7436";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(DX[d] * half, DY[d] * half);
      ctx.stroke();

      // Coupling flange near tile edge
      const fx = DX[d] * (half - 5);
      const fy = DY[d] * (half - 5);
      ctx.fillStyle = isPowered ? "#ffe49e" : "#7e5b24";
      ctx.beginPath();
      ctx.arc(fx, fy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function renderTile(tile, px, py, size) {
    const cx = px + size / 2;
    const cy = py + size / 2;
    const half = size / 2 - 3;
    const key = `${tile.x},${tile.y}`;
    const isPowered = state.poweredKeys.has(key);
    const isLiveWater = state.previewWaterKeys.has(key);
    const rotAngle = tile.visualAngle;

    // Base soundboard wood block
    const blockPad = 3;
    const bx = px + blockPad;
    const by = py + blockPad;
    const bw = size - blockPad * 2;
    const bh = size - blockPad * 2;

    drawRoundedRect(bx, by, bw, bh, 9);
    if (tile.kind === "dissonant") {
      ctx.fillStyle = "#2b1210";
    } else if (tile.kind === "cistern") {
      ctx.fillStyle = "#382516";
    } else if (tile.kind === "source") {
      ctx.fillStyle = "#22292d";
    } else if (tile.fixed || !isTileRotatable(tile)) {
      ctx.fillStyle = "#4b301d";
    } else {
      const grad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
      grad.addColorStop(0, "#9e6f3f");
      grad.addColorStop(0.5, "#875a30");
      grad.addColorStop(1, "#6f4722");
      ctx.fillStyle = grad;
    }
    ctx.fill();

    ctx.lineWidth = isTileRotatable(tile) ? 1.8 : 1.4;
    ctx.strokeStyle = tile.kind === "dissonant" ? "#c94338" : isTileRotatable(tile) ? "#dfba72" : "#7b5a2d";
    ctx.stroke();

    // Subtle spruce fret inlay lines on rotatable wooden blocks
    if (isTileRotatable(tile)) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotAngle);
      ctx.strokeStyle = "rgba(255, 224, 165, 0.18)";
      ctx.lineWidth = 1.2;
      for (let f = -1; f <= 1; f += 2) {
        ctx.beginPath();
        ctx.moveTo(-bw * 0.36, f * bw * 0.28);
        ctx.lineTo(bw * 0.36, f * bw * 0.28);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Specific Tile Kind Rendering
    ctx.save();
    ctx.translate(cx, cy);

    if (tile.kind === "pipe") {
      if (tile.shape === "cross") {
        // Under channel N-S
        drawChannelPath([0, 2], half, isLiveWater, 13);
        // Arch bridge shadow + Over channel E-W
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(-half * 0.45, -13, half * 0.9, 26);
        drawChannelPath([1, 3], half, isLiveWater, 13);
      } else if (tile.shape === "double_elbow") {
        ctx.rotate(rotAngle);
        drawChannelPath([0, 1], half, isLiveWater, 12);
        drawChannelPath([2, 3], half, isLiveWater, 12);
        // Spruce bridge divider
        ctx.strokeStyle = "#f2cf7e";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-half * 0.42, half * 0.42);
        ctx.lineTo(half * 0.42, -half * 0.42);
        ctx.stroke();
      } else {
        ctx.rotate(rotAngle);
        drawChannelPath(SHAPE_PORTS[tile.shape], half, isLiveWater, 14);
        if (tile.shape === "tee") {
          ctx.beginPath();
          ctx.arc(0, 0, 9, 0, Math.PI * 2);
          ctx.fillStyle = isLiveWater ? "#64d8f7" : "#c89b4b";
          ctx.fill();
          ctx.strokeStyle = "#2b180d";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    } else if (tile.kind === "coupler") {
      ctx.rotate(rotAngle);
      drawGearShafts(SHAPE_PORTS[tile.shape], half, isPowered);
      drawGearWheel(0, 0, size * 0.21, 8, isPowered ? state.animTime * 2.4 : 0, isPowered);
    } else if (tile.kind === "dual") {
      ctx.rotate(rotAngle);
      // Draw gear layer first, then water channel on top
      const gPorts = rotateDirs(SHAPE_PORTS[tile.gearShape], tile.gearOffset || 0);
      const wPorts = rotateDirs(SHAPE_PORTS[tile.waterShape], tile.waterOffset || 0);
      drawGearShafts(gPorts, half, isPowered);
      drawChannelPath(wPorts, half, isLiveWater, 13);
      drawGearWheel(0, 0, size * 0.16, 8, isPowered ? state.animTime * 2.4 : 0, isPowered);
    } else if (tile.kind === "screw") {
      ctx.rotate(rotAngle);
      drawGearShafts(tile.gearBase || [1, 3], half, isPowered);
      drawChannelPath([0, 2], half, isLiveWater, 15);
      // Archimedes Screw Copper & Brass Helical Barrel
      const barrelW = 24;
      const barrelH = size * 0.62;
      drawRoundedRect(-barrelW / 2, -barrelH / 2, barrelW, barrelH, 7);
      ctx.fillStyle = isPowered ? "#325866" : "#3b2c20";
      ctx.fill();
      ctx.strokeStyle = isPowered ? "#f2cf7e" : "#8e6a32";
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Animated spiral threads
      ctx.save();
      ctx.beginPath();
      ctx.rect(-barrelW / 2 + 2, -barrelH / 2 + 2, barrelW - 4, barrelH - 4);
      ctx.clip();
      const scroll = isPowered ? (state.animTime * 26) % 12 : 0;
      ctx.strokeStyle = isPowered ? "#ffe59c" : "#9c783f";
      ctx.lineWidth = 3;
      for (let sy = -barrelH; sy <= barrelH; sy += 12) {
        ctx.beginPath();
        ctx.moveTo(-barrelW / 2, sy - scroll);
        ctx.lineTo(barrelW / 2, sy + 8 - scroll);
        ctx.stroke();
      }
      ctx.restore();

      // Power status LED dot
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isPowered ? "#5bc986" : "#e04f44";
      ctx.fill();
    } else if (tile.kind === "mainspring") {
      drawGearShafts(tile.gear, half, true);
      drawGearWheel(0, 0, size * 0.34, 12, state.animTime * 1.8, true);
      // Coiled clockwork spiral
      ctx.strokeStyle = "#f2cf7e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4.5; a += 0.25) {
        const r = (a / (Math.PI * 4.5)) * (size * 0.16);
        const px2 = Math.cos(a + state.animTime * 2) * r;
        const py2 = Math.sin(a + state.animTime * 2) * r;
        if (a === 0) ctx.moveTo(px2, py2);
        else ctx.lineTo(px2, py2);
      }
      ctx.stroke();
    } else if (tile.kind === "gate") {
      const open = state.openGateKeys.has(key);
      ctx.rotate(rotAngle);
      drawChannelPath(SHAPE_PORTS[tile.shape], half, open && isLiveWater, 14);
      // Harmonic bridge gate bar
      if (!open) {
        ctx.fillStyle = "#9aa7b2";
        ctx.strokeStyle = "#1d252b";
        ctx.lineWidth = 2;
        drawRoundedRect(-15, -6, 30, 12, 4);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.strokeStyle = "#f2cf7e";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (tile.kind === "resonator") {
      // Soundhole rosette + rotating pearl fret pin
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = "#1f120b";
      ctx.fill();
      ctx.strokeStyle = "#f2cf7e";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.rotate(rotAngle);
      const pinD = tile.pinBase || 0;
      ctx.strokeStyle = "#f2cf7e";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(DX[pinD] * (half - 4), DY[pinD] * (half - 4));
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(DX[pinD] * (half - 7), DY[pinD] * (half - 7), 6, 0, Math.PI * 2);
      ctx.fillStyle = "#fff1c2";
      ctx.fill();
      ctx.strokeStyle = "#c89b4b";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (tile.kind === "source") {
      drawChannelPath(tile.water, half, true, 15);
      // Stone & brass acoustic spring well
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.31, 0, Math.PI * 2);
      ctx.fillStyle = "#173c4d";
      ctx.fill();
      ctx.strokeStyle = "#dfba72";
      ctx.lineWidth = 3;
      ctx.stroke();

      const pulseR = size * 0.18 + Math.sin(state.animTime * 4) * 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
      ctx.fillStyle = "#64d8f7";
      ctx.fill();
    } else if (tile.kind === "cistern") {
      drawChannelPath(tile.water, half, isLiveWater, 15);
      // Raised copper cistern basin
      const r = size * 0.35;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = tile.filled >= tile.need ? "#285848" : "#5a321a";
      ctx.fill();
      ctx.strokeStyle = tile.filled >= tile.need ? "#79e3a4" : "#f2cf7e";
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Inner water fill ring
      const fillRatio = Math.min(1, tile.filled / tile.need);
      if (fillRatio > 0) {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.78 * Math.sqrt(fillRatio), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(84, 212, 247, 0.85)";
        ctx.fill();
      }

      // Quota & Elevation Tier badge
      ctx.fillStyle = "#fff3d6";
      ctx.font = `bold ${Math.max(11, Math.floor(size * 0.19))}px Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${tile.filled}/${tile.need}`, 0, (tile.reqElev || 1) > 1 ? -5 : 1);
      if ((tile.reqElev || 1) > 1) {
        ctx.fillStyle = "#f2cf7e";
        ctx.font = `bold ${Math.max(9, Math.floor(size * 0.13))}px sans-serif`;
        ctx.fillText(`ELEV ${tile.reqElev}`, 0, 11);
      }
    } else if (tile.kind === "dissonant") {
      // Crossed crimson over-tensioned vibrating strings
      const vib = Math.sin(state.animTime * 28 + tile.x * 3) * 1.4;
      ctx.strokeStyle = "#ff6154";
      ctx.lineWidth = 2.4;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(-half * 0.72, i * 8 - half * 0.35);
        ctx.quadraticCurveTo(0, i * 8 + vib, half * 0.72, i * 8 + half * 0.35);
        ctx.stroke();
      }
      // Warning peg center
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#e04f44";
      ctx.fill();
      ctx.strokeStyle = "#ffd1cc";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.restore();
  }

  function render() {
    if (!state.level) return;
    const m = computeBoardMetrics();
    const { x: bx, y: by, tileSize, cols, rows, w, h } = m;

    ctx.clearRect(0, 0, w, h);

    // Outer acoustic workbench frame
    drawRoundedRect(bx - 14, by - 14, cols * tileSize + 28, rows * tileSize + 28, 14);
    ctx.fillStyle = "#26160d";
    ctx.fill();
    ctx.strokeStyle = "#c89b4b";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Recessed empty bench slots
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = bx + x * tileSize;
        const py = by + y * tileSize;
        drawRoundedRect(px + 3, py + 3, tileSize - 6, tileSize - 6, 8);
        ctx.fillStyle = "rgba(18, 10, 6, 0.55)";
        ctx.fill();
        ctx.strokeStyle = "rgba(200, 155, 75, 0.14)";
        ctx.lineWidth = 1;
        ctx.stroke();

        const tile = state.grid[y][x];
        if (tile) {
          renderTile(tile, px, py, tileSize);
        }
      }
    }

    // Cursor & Hover Highlights
    const drawHighlight = (gx, gy, color, lw) => {
      if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) return;
      const px = bx + gx * tileSize + 2;
      const py = by + gy * tileSize + 2;
      drawRoundedRect(px, py, tileSize - 4, tileSize - 4, 10);
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    drawHighlight(state.hover.x, state.hover.y, "rgba(242, 207, 126, 0.55)", 2);
    drawHighlight(state.cursor.x, state.cursor.y, "#ffe7a3", 2.8);

    // Moving Water Parcels
    for (const p of state.parcels) {
      let lx = 0;
      let ly = 0;
      if (p.progress < 0.5) {
        const t = p.progress * 2;
        lx = DX[p.inDir] * (1 - t) * 0.5;
        ly = DY[p.inDir] * (1 - t) * 0.5;
      } else {
        const t = (p.progress - 0.5) * 2;
        lx = DX[p.outDir] * t * 0.5;
        ly = DY[p.outDir] * t * 0.5;
      }
      const px = bx + (p.x + 0.5 + lx) * tileSize;
      const py = by + (p.y + 0.5 + ly) * tileSize;

      // Glowing droplet
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, tileSize * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = p.elev > 0 ? "#8cf0ff" : "#4cc4eb";
      ctx.shadowColor = p.elev > 0 ? "#f2cf7e" : "#4cc4eb";
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.strokeStyle = p.elev > 0 ? "#ffe59c" : "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Particle Effects
    for (const pt of state.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Bottom Bench Inspector Line
    const inspX = state.hover.x >= 0 ? state.hover.x : state.cursor.x;
    const inspY = state.hover.y >= 0 ? state.hover.y : state.cursor.y;
    const inspTile = state.grid[inspY]?.[inspX] || null;
    const inspText = describeTile(inspTile, inspX, inspY);
    ctx.save();
    ctx.fillStyle = "rgba(24, 14, 9, 0.78)";
    drawRoundedRect(bx - 14, h - 28, cols * tileSize + 28, 22, 6);
    ctx.fill();
    ctx.strokeStyle = "rgba(200, 155, 75, 0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#e6d2ad";
    ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(inspText, w / 2, h - 17);
    ctx.restore();
  }

  // =========================================================
  // Main Loop
  // =========================================================
  function tick(now) {
    const dt = Math.min(0.05, (now - state.lastFrame) / 1000);
    state.lastFrame = now;
    state.animTime += dt;

    if (state.currentScreen === "game" && state.level && !state.paused && !state.ended) {
      // Smoothly animate tile rotation angles
      for (let y = 0; y < state.level.rows; y++) {
        for (let x = 0; x < state.level.cols; x++) {
          const t = state.grid[y][x];
          if (!t) continue;
          const target = t.rot * (Math.PI / 2);
          let diff = target - t.visualAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          t.visualAngle += diff * Math.min(1, dt * 18);
        }
      }

      // Countdown Timer
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        updateHUD();
        triggerGameOver();
      } else {
        stepParcels(dt);
        updateHUD();
      }

      // Particles
      state.particles = state.particles.filter((pt) => {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        return pt.life > 0;
      });
    }

    if (state.currentScreen === "game" && state.level) {
      render();
    }

    requestAnimationFrame(tick);
  }

  // =========================================================
  // Input Listeners (Mouse + Keyboard)
  // =========================================================
  function canvasEventToGrid(ev) {
    const rect = el.canvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const m = state.boardMetrics;
    const gx = Math.floor((x - m.x) / m.tileSize);
    const gy = Math.floor((y - m.y) / m.tileSize);
    if (gx < 0 || gy < 0 || gx >= m.cols || gy >= m.rows) return null;
    return { x: gx, y: gy };
  }

  el.canvas.addEventListener("mousemove", (ev) => {
    const cell = canvasEventToGrid(ev);
    state.hover = cell || { x: -1, y: -1 };
  });

  el.canvas.addEventListener("mouseleave", () => {
    state.hover = { x: -1, y: -1 };
  });

  el.canvas.addEventListener("click", (ev) => {
    audio.ensureContext();
    const cell = canvasEventToGrid(ev);
    if (!cell) return;
    state.cursor = { ...cell };
    const tile = state.grid[cell.y][cell.x];
    if (tile && tile.kind === "source") {
      releaseParcelFromSource(tile);
    } else if (isTileRotatable(tile)) {
      rotateTileAt(cell.x, cell.y, ev.shiftKey ? -1 : 1);
    }
  });

  el.canvas.addEventListener("contextmenu", (ev) => {
    ev.preventDefault();
    audio.ensureContext();
    const cell = canvasEventToGrid(ev);
    if (!cell) return;
    state.cursor = { ...cell };
    rotateTileAt(cell.x, cell.y, -1);
  });

  window.addEventListener("keydown", (ev) => {
    if (state.currentScreen !== "game" || !state.level) return;

    if (ev.key === "Escape" || ev.key.toLowerCase() === "p") {
      if (!state.ended) {
        state.paused = !state.paused;
        el.overlayPause.classList.toggle("hidden", !state.paused);
      }
      return;
    }

    if (state.paused || state.ended) return;

    const k = ev.key.toLowerCase();
    if (ev.key === "ArrowUp" || k === "w") {
      ev.preventDefault();
      state.cursor.y = (state.cursor.y - 1 + state.level.rows) % state.level.rows;
    } else if (ev.key === "ArrowDown" || k === "s") {
      ev.preventDefault();
      state.cursor.y = (state.cursor.y + 1) % state.level.rows;
    } else if (ev.key === "ArrowLeft" || k === "a") {
      ev.preventDefault();
      state.cursor.x = (state.cursor.x - 1 + state.level.cols) % state.level.cols;
    } else if (ev.key === "ArrowRight" || k === "d") {
      ev.preventDefault();
      state.cursor.x = (state.cursor.x + 1) % state.level.cols;
    } else if (k === "e" || k === "r" || ev.key === "Enter") {
      ev.preventDefault();
      rotateTileAt(state.cursor.x, state.cursor.y, ev.shiftKey ? -1 : 1);
    } else if (k === "q") {
      ev.preventDefault();
      rotateTileAt(state.cursor.x, state.cursor.y, -1);
    } else if (ev.code === "Space") {
      ev.preventDefault();
      releaseSmartParcels();
    } else if (k === "t") {
      ev.preventDefault();
      startLevel(state.levelIndex);
    }
  });

  window.addEventListener("resize", () => {
    if (state.currentScreen === "game") resizeCanvas();
  });

  // =========================================================
  // Button Wiring
  // =========================================================
  el.btnPlayContinue.addEventListener("click", () => {
    audio.ensureContext();
    const targetIdx = Math.min(LEVELS.length - 1, state.progress.unlockedUpTo - 1);
    startLevel(targetIdx);
  });

  el.btnOpenLevels.addEventListener("click", () => showScreen("levels"));
  el.btnOpenInstructions.addEventListener("click", () => {
    state.returnScreenFromManual = "menu";
    showScreen("instructions");
  });
  el.btnLevelsBack.addEventListener("click", () => showScreen("menu"));
  el.btnInstructionsBack.addEventListener("click", () => {
    const dest = state.returnScreenFromManual;
    if (dest === "game") state.paused = false;
    showScreen(dest);
  });

  el.btnUnlockAll.addEventListener("click", () => {
    state.progress.unlockAll = !state.progress.unlockAll;
    saveProgress(state.progress);
    renderLevelSelect();
  });

  const handleAudioToggle = () => {
    audio.toggleMute();
    updateAudioUI();
  };
  el.btnMenuAudio.addEventListener("click", handleAudioToggle);
  el.btnGameAudio.addEventListener("click", handleAudioToggle);

  el.btnGameHelp.addEventListener("click", () => {
    state.paused = true;
    state.returnScreenFromManual = "game";
    showScreen("instructions");
  });

  el.btnPause.addEventListener("click", () => {
    if (state.ended) return;
    state.paused = true;
    el.overlayPause.classList.remove("hidden");
  });

  el.btnResume.addEventListener("click", () => {
    state.paused = false;
    el.overlayPause.classList.add("hidden");
    el.canvas.focus();
  });

  el.btnRestart.addEventListener("click", () => startLevel(state.levelIndex));
  el.btnPauseRestart.addEventListener("click", () => startLevel(state.levelIndex));
  el.btnPauseLevels.addEventListener("click", () => showScreen("levels"));
  el.btnPauseMenu.addEventListener("click", () => showScreen("menu"));

  el.btnRelease.addEventListener("click", () => {
    audio.ensureContext();
    releaseSmartParcels();
    el.canvas.focus();
  });
  el.btnRotCW.addEventListener("click", () => rotateTileAt(state.cursor.x, state.cursor.y, 1));
  el.btnRotCCW.addEventListener("click", () => rotateTileAt(state.cursor.x, state.cursor.y, -1));

  el.btnNextLevel.addEventListener("click", () => {
    if (state.levelIndex + 1 < LEVELS.length) startLevel(state.levelIndex + 1);
  });
  el.btnCompleteReplay.addEventListener("click", () => startLevel(state.levelIndex));
  el.btnCompleteLevels.addEventListener("click", () => showScreen("levels"));
  el.btnRetryLevel.addEventListener("click", () => startLevel(state.levelIndex));
  el.btnFailLevels.addEventListener("click", () => showScreen("levels"));
  el.btnFailMenu.addEventListener("click", () => showScreen("menu"));

  // Boot
  updateAudioUI();
  renderMenuStats();
  requestAnimationFrame(tick);
})(window);
