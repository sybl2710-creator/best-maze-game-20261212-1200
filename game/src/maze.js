export class Maze {
  constructor(cols, rows, rng) {
    this.cols = cols;
    this.rows = rows;
    this.rng = rng;
    this.grid = [];
    this.explored = []; // 2D boolean array
    this.deadEnds = [];
    this.generate();
  }

  generate() {
    // Initialize grid with all walls intact (top, right, bottom, left: 1 = wall, 0 = open)
    this.grid = [];
    this.explored = [];

    for (let r = 0; r < this.rows; r++) {
      const row = [];
      const expRow = [];
      for (let c = 0; c < this.cols; c++) {
        row.push({ r, c, walls: { top: true, right: true, bottom: true, left: true }, visited: false });
        expRow.push(false);
      }
      this.grid.push(row);
      this.explored.push(expRow);
    }

    // Recursive backtracker
    const startCell = this.grid[this.rows - 1][0];
    startCell.visited = true;
    const stack = [startCell];

    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const neighbors = this.getUnvisitedNeighbors(current.r, current.c);

      if (neighbors.length > 0) {
        const next = this.rng.choice(neighbors);
        this.removeWalls(current, next.cell, next.dir);
        next.cell.visited = true;
        stack.push(next.cell);
      } else {
        stack.pop();
      }
    }

    // Find dead ends (cells with 3 walls)
    this.deadEnds = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.grid[r][c];
        let wallCount = 0;
        if (cell.walls.top) wallCount++;
        if (cell.walls.right) wallCount++;
        if (cell.walls.bottom) wallCount++;
        if (cell.walls.left) wallCount++;

        if (wallCount === 3 && !(r === this.rows - 1 && c === 0) && !(r === 0 && c === this.cols - 1)) {
          this.deadEnds.push(cell);
        }
      }
    }
    // If few dead ends, include other cells
    if (this.deadEnds.length < 5) {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const cell = this.grid[r][c];
          if (!this.deadEnds.includes(cell) && !(r === this.rows - 1 && c === 0) && !(r === 0 && c === this.cols - 1)) {
            this.deadEnds.push(cell);
          }
        }
      }
    }
    this.rng.shuffle(this.deadEnds);
  }

  getUnvisitedNeighbors(r, c) {
    const list = [];
    const dirs = [
      { dr: -1, dc: 0, dir: 'top', opp: 'bottom' },
      { dr: 0, dc: 1, dir: 'right', opp: 'left' },
      { dr: 1, dc: 0, dir: 'bottom', opp: 'top' },
      { dr: 0, dc: -1, dir: 'left', opp: 'right' }
    ];

    for (const d of dirs) {
      const nr = r + d.dr;
      const nc = c + d.dc;
      if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
        const neighbor = this.grid[nr][nc];
        if (!neighbor.visited) {
          list.push({ cell: neighbor, dir: d.dir });
        }
      }
    }
    return list;
  }

  removeWalls(a, b, dir) {
    if (dir === 'top') {
      a.walls.top = false;
      b.walls.bottom = false;
    } else if (dir === 'right') {
      a.walls.right = false;
      b.walls.left = false;
    } else if (dir === 'bottom') {
      a.walls.bottom = false;
      b.walls.top = false;
    } else if (dir === 'left') {
      a.walls.left = false;
      b.walls.right = false;
    }
  }

  markExplored(cellR, cellC, radiusCells = 2) {
    for (let r = Math.max(0, cellR - radiusCells); r <= Math.min(this.rows - 1, cellR + radiusCells); r++) {
      for (let c = Math.max(0, cellC - radiusCells); c <= Math.min(this.cols - 1, cellC + radiusCells); c++) {
        const dist = Math.hypot(r - cellR, c - cellC);
        if (dist <= radiusCells + 0.5) {
          this.explored[r][c] = true;
        }
      }
    }
  }

  markAllExplored() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        this.explored[r][c] = true;
      }
    }
  }

  bfs(startR, startC, targetR, targetC) {
    const queue = [[startR, startC]];
    const visited = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));
    const parent = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
    visited[startR][startC] = true;

    let found = false;
    while (queue.length > 0) {
      const [r, c] = queue.shift();
      if (r === targetR && c === targetC) {
        found = true;
        break;
      }
      const cell = this.grid[r][c];
      const neighbors = [];
      if (!cell.walls.top && r > 0) neighbors.push([r - 1, c]);
      if (!cell.walls.right && c < this.cols - 1) neighbors.push([r, c + 1]);
      if (!cell.walls.bottom && r < this.rows - 1) neighbors.push([r + 1, c]);
      if (!cell.walls.left && c > 0) neighbors.push([r, c - 1]);

      for (const [nr, nc] of neighbors) {
        if (!visited[nr][nc]) {
          visited[nr][nc] = true;
          parent[nr][nc] = [r, c];
          queue.push([nr, nc]);
        }
      }
    }

    if (!found) return [];
    const path = [];
    let curr = [targetR, targetC];
    while (curr) {
      path.unshift(curr);
      curr = parent[curr[0]][curr[1]];
    }
    return path;
  }
}
