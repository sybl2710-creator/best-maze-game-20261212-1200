import { CONFIG } from './config.js';

export class Keeper {
  constructor(startX, startY) {
    this.x = startX;
    this.y = startY;
    this.radius = 14;
    this.stamina = CONFIG.dashStaminaMax;
    this.steps = 0;
    this.stepDistAccum = 0;
    this.route = []; // array of {x, y} waypoints for click-to-move
    this.lastCellR = -1;
    this.lastCellC = -1;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.stamina = CONFIG.dashStaminaMax;
    this.steps = 0;
    this.stepDistAccum = 0;
    this.route = [];
    this.lastCellR = -1;
    this.lastCellC = -1;
  }

  update(dt, input, maze, cellWidth, cellHeight, startX, startY, isDashing) {
    let speed = CONFIG.keeperSpeed;
    if (isDashing && this.stamina > 10) {
      speed *= CONFIG.dashMultiplier;
      this.stamina = Math.max(0, this.stamina - CONFIG.dashDrainRate * dt);
    } else {
      this.stamina = Math.min(CONFIG.dashStaminaMax, this.stamina + CONFIG.dashRegenRate * dt);
    }

    let vx = 0;
    let vy = 0;

    // Check click-to-move route first
    if (this.route.length > 0) {
      const target = this.route[0];
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const dist = Math.hypot(dx, dy);
      const moveStep = speed * dt;

      if (dist <= moveStep) {
        this.x = target.x;
        this.y = target.y;
        this.route.shift();
      } else {
        vx = (dx / dist) * speed;
        vy = (dy / dist) * speed;
      }
    } else {
      const vec = input.getMoveVector();
      if (vec.dx !== 0 || vec.dy !== 0) {
        vx = vec.dx * speed;
        vy = vec.dy * speed;
        // Keyboard movement clears click route
        this.route = [];
      }
    }

    // Apply movement with wall collision
    if (vx !== 0 || vy !== 0) {
      const prevX = this.x;
      const prevY = this.y;

      // Move X
      this.x += vx * dt;
      this.resolveCollisionX(maze, cellWidth, cellHeight, startX, startY);

      // Move Y
      this.y += vy * dt;
      this.resolveCollisionY(maze, cellWidth, cellHeight, startX, startY);

      const moved = Math.hypot(this.x - prevX, this.y - prevY);
      if (moved > 0.2) {
        this.stepDistAccum += moved;
        if (this.stepDistAccum >= 35) { // every 35 pixels walked counts as 1 step
          this.steps++;
          this.stepDistAccum %= 35;
        }
      }
    }

    // Track cell
    const c = Math.floor((this.x - startX) / cellWidth);
    const r = Math.floor((this.y - startY) / cellHeight);
    if (r >= 0 && r < maze.rows && c >= 0 && c < maze.cols) {
      maze.markExplored(r, c, 2);
      this.lastCellR = r;
      this.lastCellC = c;
    }
  }

  resolveCollisionX(maze, cellWidth, cellHeight, startX, startY) {
    const r = Math.floor((this.y - startY) / cellHeight);
    const c = Math.floor((this.x - startX) / cellWidth);
    const pad = this.radius - 2;

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const checkR = r + dr;
        const checkC = c + dc;
        if (checkR < 0 || checkR >= maze.rows || checkC < 0 || checkC >= maze.cols) continue;

        const cell = maze.grid[checkR][checkC];
        const wx = startX + checkC * cellWidth;
        const wy = startY + checkR * cellHeight;

        // Check walls
        if (cell.walls.top && dr === -1 && dc === 0 && this.y - pad < wy) {
          this.y = wy + pad;
        }
        if (cell.walls.bottom && dr === 1 && dc === 0 && this.y + pad > wy + cellHeight) {
          this.y = wy + cellHeight - pad;
        }
        if (cell.walls.left && dc === -1 && dr === 0 && this.x - pad < wx) {
          this.x = wx + pad;
        }
        if (cell.walls.right && dc === 1 && dr === 0 && this.x + pad > wx + cellWidth) {
          this.x = wx + cellWidth - pad;
        }
      }
    }
  }

  resolveCollisionY(maze, cellWidth, cellHeight, startX, startY) {
    this.resolveCollisionX(maze, cellWidth, cellHeight, startX, startY);
  }

  setRouteFromPath(path, cellWidth, cellHeight, startX, startY) {
    this.route = path.map(([r, c]) => ({
      x: startX + c * cellWidth + cellWidth / 2,
      y: startY + r * cellHeight + cellHeight / 2
    }));
  }
}
