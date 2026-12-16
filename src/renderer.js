// Canvas2D board, path, jump arrows, tiles, player tokens, and floating VFX renderer.

import { BOARD_WIDTH, BOARD_HEIGHT, TILE_TYPES } from './boardData.js';
import { drawAllCreatures } from './creatures.js';

export const TILE_RADIUS = 18.5;
export const END_TILE_RADIUS = 33;

export class BoardRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.backdrop = new Image();
    this.backdropLoaded = false;
    this.backdrop.onload = () => {
      this.backdropLoaded = true;
    };
    this.backdrop.src = './assets/fantasy-backdrop.jpg';
  }

  render(state, timeSec) {
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

    // 1. Medieval fantasy parchment backdrop
    if (this.backdropLoaded) {
      ctx.drawImage(this.backdrop, 0, 0, BOARD_WIDTH, BOARD_HEIGHT);
      // Slight warm parchment veil in the center to keep 120 tiles crisp
      ctx.fillStyle = 'rgba(247, 238, 215, 0.16)';
      ctx.fillRect(55, 55, BOARD_WIDTH - 110, BOARD_HEIGHT - 110);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, BOARD_HEIGHT);
      grad.addColorStop(0, '#e8dcc0');
      grad.addColorStop(1, '#d4c39b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
    }

    const { tiles, players, hoveredTileIndex, activePlayerIndex, effects } = state;

    // 2. Winding stone-and-gold medieval road ribbon
    this.drawRoadTrack(ctx, tiles);

    // 3. Curved jump arrows (Green +2..+4 and Red -3..-5)
    this.drawJumpArrows(ctx, tiles, timeSec);

    // 4. Creatures & Guardians (Dragons, Hydra, Wyvern, Griffin, Unicorn, Fairy, Spider, Gargoyle, Phoenix, Elf)
    drawAllCreatures(ctx, tiles, timeSec);

    // 5. All 122 tiles (START, 1..120, FINISH)
    this.drawTiles(ctx, tiles, hoveredTileIndex, timeSec);

    // 6. Player Tokens
    this.drawPlayers(ctx, tiles, players, activePlayerIndex, timeSec);

    // 7. Floating event callouts / particles
    this.drawFloatingEffects(ctx, effects);

    ctx.restore();
  }

  drawRoadTrack(ctx, tiles) {
    if (tiles.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const tracePath = () => {
      ctx.beginPath();
      ctx.moveTo(tiles[0].x, tiles[0].y);
      for (let i = 1; i < tiles.length; i++) {
        ctx.lineTo(tiles[i].x, tiles[i].y);
      }
    };

    // Drop shadow beneath road
    ctx.strokeStyle = 'rgba(42, 26, 12, 0.28)';
    ctx.lineWidth = 52;
    ctx.save();
    ctx.translate(0, 4);
    tracePath();
    ctx.stroke();
    ctx.restore();

    // Outer dark bronze/stone border
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 48;
    tracePath();
    ctx.stroke();

    // Warm golden-sand medieval road surface
    ctx.strokeStyle = '#f3ddb0';
    ctx.lineWidth = 41;
    tracePath();
    ctx.stroke();

    // Inner road highlight stripe
    ctx.strokeStyle = 'rgba(255, 250, 232, 0.55)';
    ctx.lineWidth = 28;
    tracePath();
    ctx.stroke();

    ctx.restore();
  }

  drawJumpArrows(ctx, tiles, timeSec) {
    tiles.forEach((tile) => {
      if (
        (tile.type !== TILE_TYPES.GREEN && tile.type !== TILE_TYPES.RED) ||
        tile.target == null
      ) {
        return;
      }
      const dest = tiles[tile.target];
      if (!dest) return;

      const isGreen = tile.type === TILE_TYPES.GREEN;
      const bow = tile.arrowDir === 'left' ? -62 : 62;
      const midX = tile.arrowCtrl ? tile.arrowCtrl.x : (tile.x + dest.x) / 2 + bow;
      const midY = tile.arrowCtrl ? tile.arrowCtrl.y : (tile.y + dest.y) / 2;

      ctx.save();
      // Outer dark stroke for clarity
      ctx.strokeStyle = 'rgba(20, 14, 8, 0.55)';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tile.x, tile.y);
      ctx.quadraticCurveTo(midX, midY, dest.x, dest.y);
      ctx.stroke();

      // Main colored arrow curve
      ctx.strokeStyle = isGreen ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 5.5;
      ctx.stroke();

      // Animated traveling dash pulse showing direction
      ctx.setLineDash([8, 12]);
      ctx.lineDashOffset = -timeSec * 28;
      ctx.strokeStyle = isGreen ? '#bbf7d0' : '#fecaca';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.setLineDash([]);

      // Arrowhead near destination tile rim
      const tEnd = 0.84;
      const ax = (1 - tEnd) * (1 - tEnd) * tile.x + 2 * (1 - tEnd) * tEnd * midX + tEnd * tEnd * dest.x;
      const ay = (1 - tEnd) * (1 - tEnd) * tile.y + 2 * (1 - tEnd) * tEnd * midY + tEnd * tEnd * dest.y;
      const tx = 2 * (1 - tEnd) * (midX - tile.x) + 2 * tEnd * (dest.x - midX);
      const ty = 2 * (1 - tEnd) * (midY - tile.y) + 2 * tEnd * (dest.y - midY);
      const ang = Math.atan2(ty, tx);

      ctx.translate(ax, ay);
      ctx.rotate(ang);
      ctx.fillStyle = isGreen ? '#16a34a' : '#dc2626';
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-7, -8);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-7, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Small delta badge at curve apex
      const apexX = 0.25 * tile.x + 0.5 * midX + 0.25 * dest.x;
      const apexY = 0.25 * tile.y + 0.5 * midY + 0.25 * dest.y;
      ctx.save();
      ctx.fillStyle = isGreen ? '#15803d' : '#b91c1c';
      ctx.strokeStyle = '#fefce8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(apexX, apexY, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tile.delta > 0 ? `+${tile.delta}` : `${tile.delta}`, apexX, apexY + 0.5);
      ctx.restore();
    });
  }

  drawTiles(ctx, tiles, hoveredTileIndex, timeSec) {
    tiles.forEach((tile) => {
      if (tile.type === TILE_TYPES.START || tile.type === TILE_TYPES.FINISH) {
        this.drawEndTile(ctx, tile, hoveredTileIndex === tile.index, timeSec);
        return;
      }

      const isHovered = hoveredTileIndex === tile.index;
      const r = isHovered ? TILE_RADIUS + 2.5 : TILE_RADIUS;

      ctx.save();
      // Special aura pulse for special tiles
      if (tile.type !== TILE_TYPES.NORMAL) {
        const pulse = 0.35 + 0.25 * Math.sin(timeSec * 3.5 + tile.index);
        ctx.fillStyle =
          tile.type === TILE_TYPES.GREEN
            ? `rgba(34, 197, 94, ${pulse})`
            : tile.type === TILE_TYPES.RED
            ? `rgba(239, 68, 68, ${pulse})`
            : tile.type === TILE_TYPES.CYAN
            ? `rgba(56, 189, 248, ${pulse + 0.15})`
            : `rgba(15, 23, 42, ${pulse})`;
        ctx.beginPath();
        ctx.arc(tile.x, tile.y, r + 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tile fill & border palette
      let fill = tile.index % 2 === 0 ? '#fdf8ec' : '#efe3c6';
      let stroke = '#7c5832';
      let textColor = '#3b2412';

      if (tile.type === TILE_TYPES.GREEN) {
        fill = '#22c55e';
        stroke = '#14532d';
        textColor = '#ffffff';
      } else if (tile.type === TILE_TYPES.RED) {
        fill = '#ef4444';
        stroke = '#7f1d1d';
        textColor = '#ffffff';
      } else if (tile.type === TILE_TYPES.CYAN) {
        fill = '#38bdf8';
        stroke = '#0369a1';
        textColor = '#082f49';
      } else if (tile.type === TILE_TYPES.BLACK) {
        fill = '#0f172a';
        stroke = '#cbd5e1';
        textColor = '#ffffff'; // Explicit user requirement: white digits on black tiles
      }

      ctx.fillStyle = fill;
      ctx.strokeStyle = isHovered ? '#f59e0b' : stroke;
      ctx.lineWidth = isHovered ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.arc(tile.x, tile.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Number label
      ctx.fillStyle = textColor;
      ctx.font =
        tile.index >= 100
          ? '800 11px "Segoe UI", system-ui, sans-serif'
          : '800 12.5px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tile.label, tile.x, tile.y + 0.5);

      // Tiny corner micro-badge for cyan 2x and black skip
      if (tile.type === TILE_TYPES.CYAN) {
        this.drawMiniBadge(ctx, tile.x + 13, tile.y - 13, '2×', '#0284c7', '#ffffff');
      } else if (tile.type === TILE_TYPES.BLACK) {
        this.drawMiniBadge(ctx, tile.x + 13, tile.y - 13, '⏸', '#334155', '#ffffff');
      }

      ctx.restore();
    });
  }

  drawMiniBadge(ctx, x, y, label, bg, fg) {
    ctx.save();
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.font = '800 8.5px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 0.5);
    ctx.restore();
  }

  drawEndTile(ctx, tile, isHovered, timeSec) {
    const isStart = tile.type === TILE_TYPES.START;
    const r = isHovered ? END_TILE_RADIUS + 3 : END_TILE_RADIUS;
    ctx.save();

    // Soft halo
    const haloGrad = ctx.createRadialGradient(tile.x, tile.y, r * 0.4, tile.x, tile.y, r + 14);
    haloGrad.addColorStop(0, isStart ? 'rgba(132, 204, 22, 0.45)' : 'rgba(245, 158, 11, 0.55)');
    haloGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(tile.x, tile.y, r + 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isStart ? '#84cc16' : '#fef3c7';
    ctx.strokeStyle = isStart ? '#365314' : '#b45309';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(tile.x, tile.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner ring
    ctx.strokeStyle = isStart ? '#ecfccb' : '#f59e0b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(tile.x, tile.y, r - 6, 0, Math.PI * 2);
    ctx.stroke();

    // Crown icon above FINISH
    if (!isStart) {
      const bob = Math.sin(timeSec * 2.5) * 2;
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tile.x - 14, tile.y - 32 + bob);
      ctx.lineTo(tile.x - 16, tile.y - 46 + bob);
      ctx.lineTo(tile.x - 7, tile.y - 39 + bob);
      ctx.lineTo(tile.x, tile.y - 50 + bob);
      ctx.lineTo(tile.x + 7, tile.y - 39 + bob);
      ctx.lineTo(tile.x + 16, tile.y - 46 + bob);
      ctx.lineTo(tile.x + 14, tile.y - 32 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = isStart ? '#1a2e05' : '#78350f';
    ctx.font = '900 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tile.label, tile.x, tile.y + 1);
    ctx.restore();
  }

  drawPlayers(ctx, tiles, players, activePlayerIndex, timeSec) {
    // Group players sharing the same visual position so pawns offset neatly
    const groups = new Map();
    players.forEach((p, idx) => {
      const key = Math.round(p.visualIndex);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ p, idx });
    });

    players.forEach((player, idx) => {
      const pos = this.interpolateTilePos(tiles, player.visualIndex);
      const bucket = groups.get(Math.round(player.visualIndex)) || [{ p: player, idx }];
      const slot = bucket.findIndex((item) => item.idx === idx);
      const count = bucket.length;

      let ox = 0;
      let oy = 0;
      if (count > 1) {
        const ang = (slot / count) * Math.PI * 2 - Math.PI / 2;
        const spread = count === 2 ? 10 : 12;
        ox = Math.cos(ang) * spread;
        oy = Math.sin(ang) * spread;
      }

      const isActive = idx === activePlayerIndex;
      const bounce = isActive ? Math.abs(Math.sin(timeSec * 5)) * 4 : 0;
      const px = pos.x + ox;
      const py = pos.y + oy - bounce;

      ctx.save();
      // Active player ring
      if (isActive) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pos.x + ox, pos.y + oy + 4, 15, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(pos.x + ox, pos.y + oy + 8, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pawn body (medieval chess-style hero token)
      ctx.fillStyle = player.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(px - 8, py + 7);
      ctx.quadraticCurveTo(px - 6, py - 4, px - 3, py - 8);
      ctx.lineTo(px + 3, py - 8);
      ctx.quadraticCurveTo(px + 6, py - 4, px + 8, py + 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pawn head
      ctx.beginPath();
      ctx.arc(px, py - 12, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Skip turn indicator
      if (player.skipNextTurn) {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(px + 10, py - 16, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⏸', px + 10, py - 15.5);
      }

      ctx.restore();
    });
  }

  interpolateTilePos(tiles, visualIndex) {
    const clamped = Math.max(0, Math.min(tiles.length - 1, visualIndex));
    const i0 = Math.floor(clamped);
    const i1 = Math.min(tiles.length - 1, i0 + 1);
    const frac = clamped - i0;
    return {
      x: tiles[i0].x + (tiles[i1].x - tiles[i0].x) * frac,
      y: tiles[i0].y + (tiles[i1].y - tiles[i0].y) * frac,
    };
  }

  drawFloatingEffects(ctx, effects) {
    const now = performance.now();
    for (let i = effects.length - 1; i >= 0; i--) {
      const ef = effects[i];
      const age = (now - ef.createdAt) / ef.duration;
      if (age >= 1) {
        effects.splice(i, 1);
        continue;
      }
      const alpha = 1 - age;
      const y = ef.y - age * 46;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeText(ef.text, ef.x, y);
      ctx.fillStyle = ef.color;
      ctx.fillText(ef.text, ef.x, y);
      ctx.restore();
    }
  }
}
