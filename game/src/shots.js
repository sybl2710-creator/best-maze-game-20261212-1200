export function setupDeterministicShot(shotName, seedVal, runState, maze, keeper, cellWidth, cellHeight, startX, startY) {
  runState.seed = seedVal;
  const startR = maze.rows - 1;
  const startC = 0;
  const exitR = 0;
  const exitC = maze.cols - 1;

  if (shotName === 'start') {
    runState.state = 'title';
    runState.timer = 0;
    runState.steps = 0;
    runState.firefliesCollected = 0;
    // Mark a tiny start area at bottom-left
    maze.markExplored(startR, startC, 1);
    keeper.x = startX + startC * cellWidth + cellWidth / 2;
    keeper.y = startY + startR * cellHeight + cellHeight / 2;
  } else if (shotName === 'play') {
    runState.state = 'playing';
    runState.timer = 83.4; // ~01:23.4
    runState.steps = 214;
    runState.firefliesCollected = 2;
    // Mark path explored from bottom-left towards middle
    const midR = Math.floor(maze.rows / 2);
    const midC = Math.floor(maze.cols / 2);
    const path = maze.bfs(startR, startC, midR, midC);
    for (const [r, c] of path) {
      maze.markExplored(r, c, 2);
    }
    if (path.length > 0) {
      const [tr, tc] = path[Math.floor(path.length / 2)];
      keeper.x = startX + tc * cellWidth + cellWidth / 2;
      keeper.y = startY + tr * cellHeight + cellHeight / 2;
    }
    // Collect 2 fireflies
    for (let i = 0; i < Math.min(2, runState.fireflies.length); i++) {
      runState.fireflies[i].collected = true;
    }
  } else if (shotName === 'explore') {
    runState.state = 'playing';
    runState.timer = 167.9; // ~02:47.9
    runState.steps = 386;
    runState.firefliesCollected = 4;
    // Mark most of the maze explored (winding route towards top-right)
    for (let r = 0; r < maze.rows; r++) {
      for (let c = 0; c < maze.cols; c++) {
        if ((r + c) % 2 === 0 || r > 1 || c < maze.cols - 2) {
          maze.explored[r][c] = true;
        }
      }
    }
    // Place keeper near top-right gate
    keeper.x = startX + (maze.cols - 1.5) * cellWidth;
    keeper.y = startY + 1.5 * cellHeight;
    for (let i = 0; i < Math.min(4, runState.fireflies.length); i++) {
      runState.fireflies[i].collected = true;
    }
  } else if (shotName === 'win') {
    runState.state = 'win';
    runState.timer = 205.2;
    runState.steps = 442;
    runState.firefliesCollected = 5;
    maze.markAllExplored();
    runState.starRating = 3;
    keeper.x = startX + exitC * cellWidth + cellWidth / 2;
    keeper.y = startY + exitR * cellHeight + cellHeight / 2;
    for (const f of runState.fireflies) {
      f.collected = true;
    }
  }
}
