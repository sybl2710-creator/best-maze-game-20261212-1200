import { CONFIG } from './config.js';

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  clear() {
    const { ctx } = this;
    const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.canvasHeight);
    grad.addColorStop(0, CONFIG.colors.bgSkyStart);
    grad.addColorStop(1, CONFIG.colors.bgSkyEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);

    // Subtle twinkling stars in the sky
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    for (let i = 0; i < 45; i++) {
      const sx = (i * 37 + 13) % CONFIG.canvasWidth;
      const sy = (i * 23 + 7) % 65;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }

  drawMaze(maze, cellWidth, cellHeight, startX, startY) {
    const { ctx } = this;

    // Draw paths first with warm pale stone and subtle variation
    for (let r = 0; r < maze.rows; r++) {
      for (let c = 0; c < maze.cols; c++) {
        const wx = startX + c * cellWidth;
        const wy = startY + r * cellHeight;
        const explored = maze.explored[r][c];

        // Bright dusk palette: visible everywhere, unexplored is warm pale stone slightly tinted, explored gets golden tint
        ctx.fillStyle = explored ? '#e6d5b8' : '#d9c49a';
        ctx.fillRect(wx, wy, cellWidth, cellHeight);

        // Subtle tile variation / speckle
        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.06)';
        ctx.fillRect(wx + 1, wy + 1, cellWidth - 2, cellHeight - 2);

        if (explored) {
          ctx.fillStyle = 'rgba(251, 191, 36, 0.15)';
          ctx.fillRect(wx, wy, cellWidth, cellHeight);
        }
      }
    }

    // Draw hedge walls (vivid deep green #1e6b3a to #2e8b4f with lighter leaf speckles and top edge)
    for (let r = 0; r < maze.rows; r++) {
      for (let c = 0; c < maze.cols; c++) {
        const cell = maze.grid[r][c];
        const wx = startX + c * cellWidth;
        const wy = startY + r * cellHeight;
        const wallThick = Math.max(4, Math.floor(cellWidth * 0.22));

        if (cell.walls.top) {
          this.drawHedgeSegment(wx, wy, cellWidth, wallThick);
        }
        if (cell.walls.right) {
          this.drawHedgeSegment(wx + cellWidth - wallThick, wy, wallThick, cellHeight);
        }
        if (cell.walls.bottom) {
          this.drawHedgeSegment(wx, wy + cellHeight - wallThick, cellWidth, wallThick);
        }
        if (cell.walls.left) {
          this.drawHedgeSegment(wx, wy, wallThick, cellHeight);
        }
      }
    }
  }

  drawHedgeSegment(x, y, w, h) {
    const { ctx } = this;
    // Base hedge body
    ctx.fillStyle = '#1e6b3a';
    ctx.fillRect(x, y, w, h);

    // Highlights / leaf speckles
    ctx.fillStyle = '#2e8b4f';
    ctx.fillRect(x + 1, y + 1, Math.max(2, w - 2), Math.max(2, h - 2));

    // Lighter top edge
    ctx.fillStyle = '#4ade80';
    if (w > h) {
      ctx.fillRect(x, y, w, Math.max(2, Math.floor(h * 0.3)));
    } else {
      ctx.fillRect(x, y, Math.max(2, Math.floor(w * 0.3)), h);
    }
  }

  drawMoonGate(maze, cellWidth, cellHeight, startX, startY) {
    const { ctx } = this;
    const exitR = 0;
    const exitC = maze.cols - 1;
    const wx = startX + exitC * cellWidth;
    const wy = startY + exitR * cellHeight;
    const cx = wx + cellWidth / 2;
    const cy = wy + cellHeight / 2;
    const radius = Math.min(cellWidth, cellHeight) * 0.45;

    // Glowing aura / rays
    ctx.save();
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius * 2.5);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.8)');
    glow.addColorStop(0.5, 'rgba(245, 158, 11, 0.4)');
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Golden arch / ring
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Label "GERBANG BULAN" under it if space allows
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GERBANG BULAN', cx, wy + cellHeight + 14);
    ctx.restore();
  }

  drawFireflies(fireflies, cellWidth, cellHeight, startX, startY) {
    const { ctx } = this;
    for (const f of fireflies) {
      if (f.collected) continue;
      const wx = startX + f.c * cellWidth + cellWidth / 2;
      const wy = startY + f.r * cellHeight + cellHeight / 2;

      ctx.save();
      const grad = ctx.createRadialGradient(wx, wy, 1, wx, wy, 14);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.5, 'rgba(251, 191, 36, 0.7)');
      grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(wx, wy, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(wx, wy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawFogAndLantern(maze, keeper, cellWidth, cellHeight, startX, startY, lanternRadius) {
    const { ctx } = this;

    // Optional very subtle vignette (max alpha ~0.15 at corners) so whole maze stays bright and readable
    ctx.save();
    const vignette = ctx.createRadialGradient(keeper.x, keeper.y, lanternRadius * 0.5, keeper.x, keeper.y, Math.max(CONFIG.mazeArea.width, CONFIG.mazeArea.height) * 0.8);
    vignette.addColorStop(0, 'rgba(30, 27, 75, 0)');
    vignette.addColorStop(1, 'rgba(30, 27, 75, 0.15)');
    ctx.fillStyle = vignette;
    ctx.fillRect(CONFIG.mazeArea.x, CONFIG.mazeArea.y, CONFIG.mazeArea.width, CONFIG.mazeArea.height);
    ctx.restore();

    // Warm lantern light radial gradient drawn over maze
    ctx.save();
    const lGlow = ctx.createRadialGradient(keeper.x, keeper.y, 2, keeper.x, keeper.y, lanternRadius * 1.3);
    lGlow.addColorStop(0, 'rgba(255, 240, 150, 0.6)');
    lGlow.addColorStop(0.3, 'rgba(255, 190, 80, 0.38)');
    lGlow.addColorStop(1, 'rgba(255, 190, 80, 0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(keeper.x, keeper.y, lanternRadius * 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawKeeper(keeper) {
    const { ctx } = this;
    const x = keeper.x;
    const y = keeper.y;
    const radius = 14;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(x, y + radius * 0.85, radius * 0.85, radius * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Keeper body (magical lantern bearer)
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(x, y - 3, radius, 0, Math.PI * 2);
    ctx.fill();

    // Inner robe highlight
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(x, y - 3, radius * 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Hat / cowl (larger, clearer)
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.moveTo(x - radius - 3, y - 4);
    ctx.lineTo(x + radius + 3, y - 4);
    ctx.lineTo(x, y - radius - 11);
    ctx.closePath();
    ctx.fill();

    // Hat brim / trim
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - radius - 2, y - 4);
    ctx.lineTo(x + radius + 2, y - 4);
    ctx.stroke();

    // Lantern in hand (larger & brighter core)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + 13, y + 3, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(x + 13, y + 3, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHUD(runState, difficultyObj) {
    const { ctx } = this;
    const hudY = 24;
    const hudX = CONFIG.mazeArea.x;
    const hudW = CONFIG.mazeArea.width;
    const hudH = 38;

    // HUD background pill / bar
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#432874';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(hudX, hudY, hudW, hudH, 8);
    ctx.fill();
    ctx.stroke();

    const timeMin = Math.floor(runState.timer / 60).toString().padStart(2, '0');
    const timeSec = Math.floor(runState.timer % 60).toString().padStart(2, '0');

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textBaseline = 'middle';

    const textY = hudY + hudH / 2;
    // Fully inside bar, properly spaced without clipping
    ctx.textAlign = 'left';
    ctx.fillText(`Tingkat: ${difficultyObj.name}`, hudX + 16, textY);
    ctx.fillText(`Waktu: ${timeMin}:${timeSec}`, hudX + 220, textY);
    ctx.fillText(`Langkah: ${runState.steps}`, hudX + 410, textY);
    ctx.fillText(`Kunang-kunang: ${runState.firefliesCollected}/5`, hudX + 610, textY);
  }

  drawPanel(runState, difficultyObj, keeper) {
    const { ctx } = this;
    const p = CONFIG.panelArea;

    ctx.fillStyle = CONFIG.colors.panelBg;
    ctx.strokeStyle = CONFIG.colors.panelBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.width, p.height, 12);
    ctx.fill();
    ctx.stroke();

    // 1. Title / Header inside panel
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('LENTERA SENJA', p.x + p.width / 2, p.y + 18);

    // 2. Subtitle
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    ctx.fillText('Labirin Petualangan', p.x + p.width / 2, p.y + 46);

    // 3. Minimap Label "Peta Jelajah (Minimap)"
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('Peta Jelajah (Minimap)', p.x + p.width / 2, p.y + 70);

    // 5. Mode line
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Mode: ${difficultyObj.label}`, p.x + 20, p.y + 276);

    // 6. Stamina label + bar
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px sans-serif';
    ctx.fillText('Stamina Lari', p.x + 20, p.y + 300);

    const barW = p.width - 40;
    const barH = 10;
    const barX = p.x + 20;
    const barY = p.y + 316;

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 5);
    ctx.fill();

    const staminaRatio = keeper ? Math.max(0, Math.min(1, keeper.stamina / CONFIG.dashStaminaMax)) : 1;
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * staminaRatio, barH, 5);
    ctx.fill();

    // 7. Controls lines
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px sans-serif';
    ctx.fillText('Kontrol: WASD / Arrow / Klik', p.x + 20, p.y + 346);
    ctx.fillText('[Shift] Lari | [P] Jeda | [R] Ulang', p.x + 20, p.y + 370);
    ctx.fillText('[1/2/3] Pilih Kesulitan | [M] Suara', p.x + 20, p.y + 394);
  }

  drawMinimapContents(maze, keeper, cellWidth, cellHeight, startX, startY) {
    const { ctx } = this;
    const p = CONFIG.panelArea;
    const mapSize = 175;
    const mapX = p.x + (p.width - mapSize) / 2;
    const mapY = p.y + 88;

    // Map box background
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mapX, mapY, mapSize, mapSize, 8);
    ctx.fill();
    ctx.stroke();

    const cellW = mapSize / maze.cols;
    const cellH = mapSize / maze.rows;

    // Draw maze corridors on minimap: explored route cells in bright gold, unexplored corridors faint slate, walls dark
    for (let r = 0; r < maze.rows; r++) {
      for (let c = 0; c < maze.cols; c++) {
        const explored = maze.explored[r][c];
        const cx = mapX + c * cellW;
        const cy = mapY + r * cellH;

        if (explored) {
          ctx.fillStyle = '#fbbf24'; // bright gold trail
        } else {
          ctx.fillStyle = '#1e293b'; // faint slate unexplored corridors
        }
        ctx.fillRect(cx, cy, cellW, cellH);

        // Walls
        const cell = maze.grid[r][c];
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1;
        if (cell.walls.top) {
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + cellW, cy); ctx.stroke();
        }
        if (cell.walls.right) {
          ctx.beginPath(); ctx.moveTo(cx + cellW, cy); ctx.lineTo(cx + cellW, cy + cellH); ctx.stroke();
        }
        if (cell.walls.bottom) {
          ctx.beginPath(); ctx.moveTo(cx, cy + cellH); ctx.lineTo(cx + cellW, cy + cellH); ctx.stroke();
        }
        if (cell.walls.left) {
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + cellH); ctx.stroke();
        }
      }
    }

    // Start point marker (bottom-left) - green square
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(mapX, mapY + mapSize - cellH, cellW, cellH);

    // Moon Gate marker (top-right) - gold star / square
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(mapX + mapSize - cellW, mapY, cellW, cellH);

    // Player white dot
    const kC = (keeper.x - startX) / cellWidth;
    const kR = (keeper.y - startY) / cellHeight;
    const px = mapX + kC * cellW + cellW / 2;
    const py = mapY + kR * cellH + cellH / 2;

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, Math.max(3, cellW * 0.45), 0, Math.PI * 2);
    ctx.fill();
  }

  drawCompass(keeper, maze, cellWidth, cellHeight, startX, startY) {
    // Compass pointer near keeper pointing towards top-right Moon Gate
    const { ctx } = this;
    const targetX = startX + (maze.cols - 0.5) * cellWidth;
    const targetY = startY + 0.5 * cellHeight;
    const angle = Math.atan2(targetY - keeper.y, targetX - keeper.x);

    ctx.save();
    ctx.translate(keeper.x, keeper.y - 22);
    ctx.rotate(angle);

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawTitleScreen(runState) {
    const { ctx } = this;
    // Semi-transparent overlay so maze behind is visible (lighter overlay)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText('LENTERA SENJA', CONFIG.canvasWidth / 2 - 200, 240);

    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    ctx.fillText('Pandu penjaga menemukan Gerbang Bulan', CONFIG.canvasWidth / 2 - 200, 310);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Tekan [ENTER] atau Klik untuk Mulai', CONFIG.canvasWidth / 2 - 200, 400);

    ctx.restore();
  }

  drawWinScreen(runState, difficultyObj) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cx = CONFIG.canvasWidth / 2 - 200;

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('SELAMAT!', cx, 200);

    ctx.fillStyle = '#ffffff';
    ctx.font = '22px sans-serif';
    ctx.fillText('Gerbang Bulan Berhasil Dicapai!', cx, 260);

    const timeMin = Math.floor(runState.timer / 60).toString().padStart(2, '0');
    const timeSec = Math.floor(runState.timer % 60).toString().padStart(2, '0');

    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`Waktu: ${timeMin}:${timeSec}  |  Langkah: ${runState.steps}  |  Kunang-kunang: ${runState.firefliesCollected}/5`, cx, 320);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Tekan [ENTER] untuk Main Lagi', cx, 400);

    ctx.restore();
  }

  drawPauseScreen() {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PERMAINAN DIJEDA', CONFIG.canvasWidth / 2 - 200, CONFIG.canvasHeight / 2);
    ctx.restore();
  }
}
