// Canvas2D board, path, jump arrows, tiles, player tokens, and floating VFX renderer.

import { BOARD_WIDTH, BOARD_HEIGHT, MAP_THEMES, TILE_TYPES } from './boardData.js';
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

    // 1. Medieval fantasy backdrop by theme
    const themeId = state.mapTheme || 'meadow';
    this.drawThemeBackdrop(ctx, themeId, timeSec);

    const { tiles, players, hoveredTileIndex, activePlayerIndex, effects } = state;

    // 2. Winding stone-and-gold medieval road ribbon
    this.drawRoadTrack(ctx, tiles, themeId);

    // 3. Curved jump arrows
    this.drawJumpArrows(ctx, tiles, timeSec);

    // 4. Creatures & Guardians
    drawAllCreatures(ctx, tiles, timeSec, state.creaturePulse);

    // 5. All tiles (START, 1..N, FINISH)
    this.drawTiles(ctx, tiles, hoveredTileIndex, timeSec);

    // 6. Player Tokens
    if (players && players.length > 0) {
      this.drawPlayers(ctx, tiles, players, activePlayerIndex, timeSec);
    }

    // 7. Optional editor waypoint handles
    if (state.editorWaypoints) {
      this.drawEditorOverlay(ctx, state.editorWaypoints, state.selectedWaypointIdx);
    }

    // 8. Floating event callouts / particles
    if (effects) {
      this.drawFloatingEffects(ctx, effects);
    }

    ctx.restore();
  }

  drawThemeBackdrop(ctx, themeId, timeSec = 0) {
    if (themeId === 'meadow' && this.backdropLoaded) {
      ctx.drawImage(this.backdrop, 0, 0, BOARD_WIDTH, BOARD_HEIGHT);
      ctx.fillStyle = 'rgba(247, 238, 215, 0.16)';
      ctx.fillRect(55, 55, BOARD_WIDTH - 110, BOARD_HEIGHT - 110);
      return;
    }

    const palettes = {
      meadow: ['#efe4c8', '#d7c59d', '#7c5832', '#658354'],
      volcano: ['#3a1812', '#5c2317', '#b45309', '#991b1b'],
      frost: ['#e0f2fe', '#bae6fd', '#1e3a5f', '#7dd3fc'],
      forest: ['#d8f3dc', '#b7e4c7', '#1b4332', '#40916c'],
    };
    const [topCol, botCol, borderCol, accentCol] = palettes[themeId] || palettes.meadow;

    const grad = ctx.createLinearGradient(0, 0, 0, BOARD_HEIGHT);
    grad.addColorStop(0, topCol);
    grad.addColorStop(1, botCol);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

    // Subtle medieval hills / terrain silhouettes
    ctx.save();
    ctx.globalAlpha = themeId === 'volcano' ? 0.35 : 0.3;
    ctx.fillStyle = accentCol;
    ctx.beginPath();
    ctx.moveTo(0, 260);
    ctx.quadraticCurveTo(320, 140, 740, 230);
    ctx.quadraticCurveTo(1180, 130, BOARD_WIDTH, 240);
    ctx.lineTo(BOARD_WIDTH, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    // Winter Pasture extra details: snow pines, frozen pasture hills & gentle snowfall
    if (themeId === 'frost') {
      ctx.globalAlpha = 0.5;
      const pineSpots = [
        [95, 115], [1505, 120], [90, 860], [1510, 855], [800, 95], [1220, 95], [380, 95],
      ];
      pineSpots.forEach(([px, py]) => {
        ctx.fillStyle = '#1e4d3b';
        ctx.beginPath();
        ctx.moveTo(px, py - 28);
        ctx.lineTo(px - 18, py + 14);
        ctx.lineTo(px + 18, py + 14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(px, py - 28);
        ctx.lineTo(px - 9, py - 7);
        ctx.lineTo(px + 9, py - 7);
        ctx.closePath();
        ctx.fill();
      });

      ctx.globalAlpha = 0.65;
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 36; i++) {
        const sx = ((i * 197 + timeSec * (14 + (i % 5) * 3)) % (BOARD_WIDTH - 100)) + 50;
        const sy = ((i * 131 + timeSec * (22 + (i % 4) * 5)) % (BOARD_HEIGHT - 100)) + 50;
        ctx.beginPath();
        ctx.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Ornate double border matching classic board look
    ctx.globalAlpha = 1;
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 18;
    ctx.strokeRect(20, 20, BOARD_WIDTH - 40, BOARD_HEIGHT - 40);
    ctx.strokeStyle = themeId === 'frost' ? '#93c5fd' : '#eab308';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, BOARD_WIDTH - 72, BOARD_HEIGHT - 72);
    ctx.restore();
  }

  drawEditorOverlay(ctx, waypoints, selectedIdx) {
    if (!waypoints || waypoints.length === 0) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    waypoints.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    waypoints.forEach((p, idx) => {
      const isSelected = idx === selectedIdx;
      ctx.fillStyle = idx === 0 ? '#84cc16' : idx === waypoints.length - 1 ? '#f59e0b' : '#fffbeb';
      ctx.strokeStyle = isSelected ? '#ef4444' : '#78350f';
      ctx.lineWidth = isSelected ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, isSelected ? 11 : 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  drawRoadTrack(ctx, tiles, themeId = 'meadow') {
    if (tiles.length < 2) return;
    const theme = MAP_THEMES[themeId] || MAP_THEMES.meadow;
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

    // Outer bronze/stone border
    ctx.strokeStyle = theme.roadBorder;
    ctx.lineWidth = 48;
    tracePath();
    ctx.stroke();

    // Road surface
    ctx.strokeStyle = theme.roadFill;
    ctx.lineWidth = 41;
    tracePath();
    ctx.stroke();

    // Inner road highlight stripe
    ctx.strokeStyle = 'rgba(255, 250, 232, 0.45)';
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
      let midX;
      let midY;
      if (tile.arrowCtrl) {
        midX = tile.arrowCtrl.x;
        midY = tile.arrowCtrl.y;
      } else {
        const dx = dest.x - tile.x;
        const dy = dest.y - tile.y;
        const len = Math.hypot(dx, dy) || 1;
        // Perpendicular outward bow works for any route angle in custom maps too
        if (tile.arrowDir === 'up' || tile.arrowDir === 'down') {
          midX = (tile.x + dest.x) / 2;
          midY = (tile.y + dest.y) / 2 + (tile.arrowDir === 'up' ? -64 : 64);
        } else if (Math.abs(dx) > Math.abs(dy) * 1.4) {
          const sign = tile.arrowDir === 'left' ? -1 : 1;
          midX = (tile.x + dest.x) / 2 + (-dy / len) * 64 * sign;
          midY = (tile.y + dest.y) / 2 + (dx / len) * 64 * sign;
        } else {
          const bow = tile.arrowDir === 'left' ? -62 : 62;
          midX = (tile.x + dest.x) / 2 + bow;
          midY = (tile.y + dest.y) / 2;
        }
      }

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
