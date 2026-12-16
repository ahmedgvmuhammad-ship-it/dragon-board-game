import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  CREATURE_CATALOG,
  EDITOR_PRESETS,
  TILE_TYPES,
  buildMapTiles,
  serializeMapConfig,
} from './boardData.js';
import { TILE_RADIUS } from './renderer.js';

const STORAGE_KEY = 'dragon_custom_maps_v1';

export function loadSavedMaps() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveCustomMapToStorage(mapConfig) {
  const clean = serializeMapConfig(mapConfig);
  const list = loadSavedMaps();
  const idx = list.findIndex((m) => m.id === clean.id);
  if (idx >= 0) {
    list[idx] = clean;
  } else {
    list.unshift(clean);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 30)));
  return clean;
}

export function deleteSavedMapFromStorage(mapId) {
  const list = loadSavedMaps().filter((m) => m.id !== mapId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  return list;
}

export function downloadMapFile(mapConfig) {
  const clean = serializeMapConfig(mapConfig);
  const json = JSON.stringify(clean, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const slug = clean.name
    .toLowerCase()
    .replace(/[^a-zа-яё0-9]+/gi, '-')
    .replace(/^-|-$/g, '') || 'custom-map';
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}.dragonmap.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedMapText(text) {
  const raw = JSON.parse(text);
  if (!raw || !Array.isArray(raw.waypoints) || raw.waypoints.length < 2) {
    throw new Error('Файл не содержит корректного маршрута карты.');
  }
  const normalized = serializeMapConfig(raw);
  // Give imported map a fresh id if it doesn't collide unintentionally
  normalized.id = raw.id || `imp_${Date.now()}`;
  return normalized;
}

export class MapEditorController {
  constructor(canvas, gameState, { onPlayMap, onSavedListChange }) {
    this.canvas = canvas;
    this.gameState = gameState;
    this.onPlayMap = onPlayMap;
    this.onSavedListChange = onSavedListChange;

    this.active = false;
    this.tool = 'route'; // 'route' | 'tiles'
    this.draggingWpIdx = -1;
    this.selectedTileIndex = null;

    this.draft = this.createBlankDraft();

    // DOM Elements
    this.elName = document.getElementById('editorMapName');
    this.elTheme = document.getElementById('editorThemeSelect');
    this.elTileRange = document.getElementById('editorTileCountRange');
    this.elTileVal = document.getElementById('editorTileCountVal');
    this.elSizeBadge = document.getElementById('editorSizeBadge');
    this.elToolRoute = document.getElementById('edToolRoute');
    this.elToolTiles = document.getElementById('edToolTiles');
    this.elRouteCtrls = document.getElementById('edRouteControls');
    this.elTileCtrls = document.getElementById('edTileControls');
    this.elPresetSelect = document.getElementById('edPresetSelect');
    this.elTileHint = document.getElementById('edSelectedTileHint');
    this.elInspector = document.getElementById('edTileInspector');
    this.elInspIdx = document.getElementById('edInspIdx');
    this.elTypeSel = document.getElementById('edTileTypeSelect');
    this.elDeltaGrp = document.getElementById('edDeltaGroup');
    this.elDeltaInp = document.getElementById('edDeltaInput');
    this.elDeltaVal = document.getElementById('edDeltaVal');
    this.elCreatureGrp = document.getElementById('edCreatureGroup');
    this.elCreatureSel = document.getElementById('edCreatureSelect');
    this.elArrowGrp = document.getElementById('edArrowDirGroup');
    this.elArrowSel = document.getElementById('edArrowDirSelect');
    this.elSaveFeedback = document.getElementById('editorSaveFeedback');

    this.bindEvents();
  }

  createBlankDraft(presetKey = 'u_loop') {
    return {
      id: `map_${Date.now()}`,
      name: 'Моя карта',
      theme: 'meadow',
      totalTiles: 80,
      waypoints: EDITOR_PRESETS[presetKey].waypoints.map((p) => ({ ...p })),
      specialTiles: {
        12: { type: TILE_TYPES.GREEN, delta: 4, creature: 'griffin', arrowDir: 'right' },
        28: { type: TILE_TYPES.RED, delta: -4, creature: 'dragon', arrowDir: 'left' },
        45: { type: TILE_TYPES.CYAN, delta: 0, creature: 'fairy' },
        62: { type: TILE_TYPES.BLACK, delta: 0, creature: 'spider' },
      },
    };
  }

  open(existingMap = null) {
    this.active = true;
    this.selectedTileIndex = null;
    this.draggingWpIdx = -1;
    this.draft = existingMap
      ? JSON.parse(JSON.stringify(existingMap))
      : this.createBlankDraft('u_loop');

    this.elName.value = this.draft.name || 'Моя карта';
    this.elTheme.value = this.draft.theme || 'meadow';
    this.elTileRange.value = String(this.draft.totalTiles || 80);
    this.elTileVal.textContent = String(this.draft.totalTiles || 80);

    this.setTool('route');
    this.refreshPreview();
  }

  close() {
    this.active = false;
    this.gameState.editorWaypoints = null;
    this.gameState.selectedWaypointIdx = -1;
  }

  setTool(tool) {
    this.tool = tool;
    const isRoute = tool === 'route';
    this.elToolRoute.classList.toggle('active', isRoute);
    this.elToolTiles.classList.toggle('active', !isRoute);
    this.elRouteCtrls.classList.toggle('hidden', !isRoute);
    this.elTileCtrls.classList.toggle('hidden', isRoute);
    this.refreshPreview();
  }

  refreshPreview() {
    if (!this.active) return;
    this.gameState.mapTheme = this.draft.theme;
    this.gameState.tiles = buildMapTiles(this.draft);
    this.gameState.finishIndex = this.draft.totalTiles + 1;
    this.gameState.players = [];
    this.gameState.editorWaypoints = this.tool === 'route' ? this.draft.waypoints : null;
    this.gameState.selectedWaypointIdx = this.draggingWpIdx;

    const bytes = new Blob([JSON.stringify(serializeMapConfig(this.draft))]).size;
    this.elSizeBadge.textContent = `~${Math.max(1, Math.round(bytes / 1024))} КБ`;
  }

  bindEvents() {
    this.elName.addEventListener('input', () => {
      this.draft.name = this.elName.value;
    });

    this.elTheme.addEventListener('change', () => {
      this.draft.theme = this.elTheme.value;
      this.refreshPreview();
    });

    this.elTileRange.addEventListener('input', () => {
      this.draft.totalTiles = Number(this.elTileRange.value);
      this.elTileVal.textContent = String(this.draft.totalTiles);
      if (this.selectedTileIndex && this.selectedTileIndex > this.draft.totalTiles) {
        this.selectedTileIndex = null;
        this.elInspector.classList.add('hidden');
      }
      this.refreshPreview();
    });

    this.elToolRoute.addEventListener('click', () => this.setTool('route'));
    this.elToolTiles.addEventListener('click', () => this.setTool('tiles'));

    document.getElementById('btnEdUndoPt').addEventListener('click', () => {
      if (this.draft.waypoints.length > 2) {
        this.draft.waypoints.pop();
        this.refreshPreview();
      }
    });

    document.getElementById('btnEdClearPts').addEventListener('click', () => {
      this.draft.waypoints = [
        { x: 1420, y: 200 },
        { x: 180, y: 200 },
      ];
      this.refreshPreview();
    });

    document.getElementById('btnApplyPreset').addEventListener('click', () => {
      const preset = EDITOR_PRESETS[this.elPresetSelect.value];
      if (!preset) return;
      this.draft.waypoints = preset.waypoints.map((p) => ({ ...p }));
      this.refreshPreview();
    });

    // Tile inspector updates
    this.elTypeSel.addEventListener('change', () => this.applyInspectorChange(true));
    this.elDeltaInp.addEventListener('input', () => {
      this.elDeltaVal.textContent = this.elDeltaInp.value;
      this.applyInspectorChange(false);
    });
    this.elCreatureSel.addEventListener('change', () => this.applyInspectorChange(false));
    this.elArrowSel.addEventListener('change', () => this.applyInspectorChange(false));

    // Save / Export / Play
    document.getElementById('btnSaveCustomMap').addEventListener('click', () => {
      const saved = saveCustomMapToStorage(this.draft);
      this.draft = JSON.parse(JSON.stringify(saved));
      this.showFeedback('Сохранено в браузер!');
      this.onSavedListChange?.();
    });

    document.getElementById('btnExportCustomMap').addEventListener('click', () => {
      downloadMapFile(this.draft);
      this.showFeedback('Файл .dragonmap.json скачан!');
    });

    document.getElementById('btnPlayCustomMap').addEventListener('click', () => {
      const clean = saveCustomMapToStorage(this.draft);
      this.onSavedListChange?.();
      this.close();
      this.onPlayMap(clean);
    });

    // Canvas mouse interactions (only active while editor is open)
    this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
    window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    window.addEventListener('mouseup', () => {
      if (this.draggingWpIdx !== -1) {
        this.draggingWpIdx = -1;
        this.gameState.selectedWaypointIdx = -1;
      }
    });
  }

  getCanvasCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * BOARD_WIDTH) / rect.width,
      y: ((e.clientY - rect.top) * BOARD_HEIGHT) / rect.height,
    };
  }

  handleMouseDown(e) {
    if (!this.active) return;
    const { x, y } = this.getCanvasCoords(e);

    if (this.tool === 'route') {
      // Check if grabbing an existing waypoint
      const hitIdx = this.draft.waypoints.findIndex(
        (wp) => Math.hypot(wp.x - x, wp.y - y) <= 18
      );
      if (hitIdx >= 0) {
        this.draggingWpIdx = hitIdx;
        this.gameState.selectedWaypointIdx = hitIdx;
        return;
      }
      // Otherwise append new waypoint (max 50)
      if (this.draft.waypoints.length < 50) {
        this.draft.waypoints.push({
          x: Math.round(Math.max(75, Math.min(BOARD_WIDTH - 75, x))),
          y: Math.round(Math.max(95, Math.min(BOARD_HEIGHT - 85, y))),
        });
        this.draggingWpIdx = this.draft.waypoints.length - 1;
        this.refreshPreview();
      }
      return;
    }

    // Tool === 'tiles': select clicked numbered tile 1..totalTiles
    for (const tile of this.gameState.tiles) {
      if (tile.index >= 1 && tile.index <= this.draft.totalTiles) {
        if (Math.hypot(tile.x - x, tile.y - y) <= TILE_RADIUS + 6) {
          this.selectTileForEditing(tile.index);
          return;
        }
      }
    }
  }

  handleMouseMove(e) {
    if (!this.active || this.draggingWpIdx === -1 || this.tool !== 'route') return;
    const { x, y } = this.getCanvasCoords(e);
    const wp = this.draft.waypoints[this.draggingWpIdx];
    if (!wp) return;
    wp.x = Math.round(Math.max(75, Math.min(BOARD_WIDTH - 75, x)));
    wp.y = Math.round(Math.max(95, Math.min(BOARD_HEIGHT - 85, y)));
    this.refreshPreview();
  }

  selectTileForEditing(index) {
    this.selectedTileIndex = index;
    this.elInspIdx.textContent = String(index);
    this.elTileHint.textContent = `Настройка клетки #${index}:`;
    this.elInspector.classList.remove('hidden');

    const sp = this.draft.specialTiles[index];
    this.elTypeSel.value = sp?.type || TILE_TYPES.NORMAL;
    this.syncInspectorControls(sp);
  }

  syncInspectorControls(sp) {
    const t = this.elTypeSel.value;
    const isJump = t === TILE_TYPES.GREEN || t === TILE_TYPES.RED;
    const hasCreature = t !== TILE_TYPES.NORMAL;

    this.elDeltaGrp.classList.toggle('hidden', !isJump);
    this.elArrowGrp.classList.toggle('hidden', !isJump);
    this.elCreatureGrp.classList.toggle('hidden', !hasCreature);

    if (isJump) {
      const mag = Math.abs(sp?.delta || 4);
      this.elDeltaInp.value = String(mag);
      this.elDeltaVal.textContent = String(mag);
      this.elArrowSel.value = sp?.arrowDir || (t === TILE_TYPES.RED ? 'left' : 'right');
    }

    if (hasCreature) {
      const matching = Object.values(CREATURE_CATALOG).filter((c) => c.kind === t);
      this.elCreatureSel.innerHTML = '';
      matching.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.label;
        this.elCreatureSel.appendChild(opt);
      });
      if (sp?.creature && matching.some((c) => c.id === sp.creature)) {
        this.elCreatureSel.value = sp.creature;
      }
    }
  }

  applyInspectorChange(typeChanged) {
    if (!this.selectedTileIndex) return;
    const idx = this.selectedTileIndex;
    const t = this.elTypeSel.value;

    if (typeChanged) {
      this.syncInspectorControls(null);
    }

    if (t === TILE_TYPES.NORMAL) {
      delete this.draft.specialTiles[idx];
    } else if (t === TILE_TYPES.GREEN) {
      const delta = Number(this.elDeltaInp.value) || 4;
      this.draft.specialTiles[idx] = {
        type: TILE_TYPES.GREEN,
        delta,
        creature: this.elCreatureSel.value || 'griffin',
        arrowDir: this.elArrowSel.value || 'right',
      };
    } else if (t === TILE_TYPES.RED) {
      const delta = -Math.abs(Number(this.elDeltaInp.value) || 4);
      this.draft.specialTiles[idx] = {
        type: TILE_TYPES.RED,
        delta,
        creature: this.elCreatureSel.value || 'dragon',
        arrowDir: this.elArrowSel.value || 'left',
      };
    } else if (t === TILE_TYPES.CYAN) {
      this.draft.specialTiles[idx] = {
        type: TILE_TYPES.CYAN,
        delta: 0,
        creature: 'fairy',
      };
    } else if (t === TILE_TYPES.BLACK) {
      this.draft.specialTiles[idx] = {
        type: TILE_TYPES.BLACK,
        delta: 0,
        creature: this.elCreatureSel.value || 'spider',
      };
    }

    this.refreshPreview();
  }

  showFeedback(msg) {
    this.elSaveFeedback.textContent = msg;
    this.elSaveFeedback.classList.remove('hidden');
    setTimeout(() => this.elSaveFeedback.classList.add('hidden'), 2000);
  }
}
