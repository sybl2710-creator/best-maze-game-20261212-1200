import { CONFIG } from './config.js';
import { Random } from './random.js';
import { InputHandler } from './input.js';
import { Maze } from './maze.js';
import { Keeper } from './keeper.js';
import { RunState } from './run.js';
import { Renderer } from './render.js';
import { SoundManager } from './sound.js';
import { setupDeterministicShot } from './shots.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const loadingMsg = document.getElementById('loadingMsg');
  if (loadingMsg) loadingMsg.remove();

  const input = new InputHandler(canvas);
  const sound = new SoundManager();
  const runState = new RunState();
  const renderer = new Renderer(ctx);

  let rng = new Random(runState.seed);
  let diff = CONFIG.difficulties[runState.difficulty];
  let maze = new Maze(diff.cols, diff.rows, rng);

  let cellWidth = CONFIG.mazeArea.width / diff.cols;
  let cellHeight = CONFIG.mazeArea.height / diff.rows;
  let startX = CONFIG.mazeArea.x;
  let startY = CONFIG.mazeArea.y;

  let keeper = new Keeper(startX + cellWidth / 2, startY + (diff.rows - 0.5) * cellHeight);

  function initLevel(seed = Math.floor(Math.random() * 100000)) {
    runState.seed = seed;
    rng = new Random(seed);
    diff = CONFIG.difficulties[runState.difficulty];
    maze = new Maze(diff.cols, diff.rows, rng);

    cellWidth = CONFIG.mazeArea.width / diff.cols;
    cellHeight = CONFIG.mazeArea.height / diff.rows;
    startX = CONFIG.mazeArea.x;
    startY = CONFIG.mazeArea.y;

    keeper.reset(startX + cellWidth / 2, startY + (diff.rows - 0.5) * cellHeight);

    runState.timer = 0;
    runState.steps = 0;
    runState.firefliesCollected = 0;

    // Place 5 fireflies in dead ends
    runState.fireflies = [];
    const deadEndPool = [...maze.deadEnds];
    for (let i = 0; i < Math.min(CONFIG.fireflyCount, deadEndPool.length); i++) {
      const cell = deadEndPool[i];
      runState.fireflies.push({
        r: cell.r,
        c: cell.c,
        collected: false
      });
    }
  }

  initLevel(42);

  // Check URL query parameters for deterministic shots
  const urlParams = new URLSearchParams(window.location.search);
  const shotParam = urlParams.get('shot');
  const seedParam = urlParams.get('seed');
  if (seedParam) {
    runState.seed = parseInt(seedParam, 10) || 7;
  }
  if (shotParam) {
    initLevel(runState.seed);
    setupDeterministicShot(shotParam, runState.seed, runState, maze, keeper, cellWidth, cellHeight, startX, startY);
  }

  // Click handling for UI / Pathfinding
  input.onClick((mx, my) => {
    sound.init();
    if (runState.state === 'title') {
      runState.state = 'playing';
      initLevel(runState.seed);
      return;
    }
    if (runState.state === 'win') {
      runState.state = 'playing';
      initLevel(Math.floor(Math.random() * 100000));
      return;
    }

    // Check if click is inside maze area
    if (
      mx >= CONFIG.mazeArea.x &&
      mx <= CONFIG.mazeArea.x + CONFIG.mazeArea.width &&
      my >= CONFIG.mazeArea.y &&
      my <= CONFIG.mazeArea.y + CONFIG.mazeArea.height
    ) {
      const targetC = Math.floor((mx - startX) / cellWidth);
      const targetR = Math.floor((my - startY) / cellHeight);
      const keeperC = Math.floor((keeper.x - startX) / cellWidth);
      const keeperR = Math.floor((keeper.y - startY) / cellHeight);

      if (targetR >= 0 && targetR < maze.rows && targetC >= 0 && targetC < maze.cols) {
        const path = maze.bfs(keeperR, keeperC, targetR, targetC);
        if (path.length > 0) {
          keeper.setRouteFromPath(path, cellWidth, cellHeight, startX, startY);
        }
      }
    }
  });

  let lastTime = performance.now();

  function gameLoop(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    // Handle global inputs
    if (input.isPressed('m')) {
      sound.toggleMute();
    }
    if (input.isPressed('1')) {
      runState.difficulty = 1;
      if (runState.state === 'title') initLevel(runState.seed);
    }
    if (input.isPressed('2')) {
      runState.difficulty = 2;
      if (runState.state === 'title') initLevel(runState.seed);
    }
    if (input.isPressed('3')) {
      runState.difficulty = 3;
      if (runState.state === 'title') initLevel(runState.seed);
    }
    if (input.isPressed('r')) {
      initLevel(runState.seed);
      runState.state = 'playing';
    }
    if (input.isPressed('p')) {
      if (runState.state === 'playing') runState.state = 'paused';
      else if (runState.state === 'paused') runState.state = 'playing';
    }
    if (input.isPressed('enter') || input.isPressed(' ')) {
      if (runState.state === 'title') {
        sound.init();
        runState.state = 'playing';
      } else if (runState.state === 'win') {
        initLevel(Math.floor(Math.random() * 100000));
        runState.state = 'playing';
      }
    }

    // Update game logic if playing
    if (runState.state === 'playing' && !shotParam) {
      runState.timer += dt;
      const isDashing = input.isDashPressed();
      keeper.update(dt, input, maze, cellWidth, cellHeight, startX, startY, isDashing);

      // Check step sounds
      if (keeper.steps !== keeper.lastStepCount) {
        sound.playStep();
        keeper.lastStepCount = keeper.steps;
      }

      // Check firefly collection
      const keeperC = Math.floor((keeper.x - startX) / cellWidth);
      const keeperR = Math.floor((keeper.y - startY) / cellHeight);

      for (const f of runState.fireflies) {
        if (!f.collected && f.r === keeperR && f.c === keeperC) {
          f.collected = true;
          runState.firefliesCollected++;
          sound.playFireflyChime();
        }
      }

      // Check win condition (reaching top-right Moon Gate: r=0, c=cols-1)
      const exitR = 0;
      const exitC = maze.cols - 1;
      if (keeperR === exitR && keeperC === exitC) {
        runState.state = 'win';
        runState.recordWin();
        sound.playFanfare();
      }
    }

    // Render
    renderer.clear();
    renderer.drawMaze(maze, cellWidth, cellHeight, startX, startY);
    renderer.drawMoonGate(maze, cellWidth, cellHeight, startX, startY);
    renderer.drawFireflies(runState.fireflies, cellWidth, cellHeight, startX, startY);

    const lanternRadius = CONFIG.lanternRadiusBase + (runState.firefliesCollected * 15);
    renderer.drawFogAndLantern(maze, keeper, cellWidth, cellHeight, startX, startY, lanternRadius);
    renderer.drawKeeper(keeper);
    renderer.drawCompass(keeper, maze, cellWidth, cellHeight, startX, startY);

    renderer.drawHUD(runState, diff);
    renderer.drawPanel(runState, diff, keeper);
    renderer.drawMinimapContents(maze, keeper, cellWidth, cellHeight, startX, startY);

    if (runState.state === 'title') {
      renderer.drawTitleScreen(runState);
    } else if (runState.state === 'win') {
      renderer.drawWinScreen(runState, diff);
    } else if (runState.state === 'paused') {
      renderer.drawPauseScreen();
    }

    input.clearFrame();
    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
});
