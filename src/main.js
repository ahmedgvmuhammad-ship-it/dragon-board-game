import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  MAP_THEMES,
  OFFICIAL_MAPS,
  OFFICIAL_MAP_CONFIG,
  WINTER_PASTURE_MAP_CONFIG,
  TILE_TYPES,
  buildMapTiles,
  getFinishIndex,
  serializeMapConfig,
} from './boardData.js';
import { BoardRenderer, TILE_RADIUS, END_TILE_RADIUS } from './renderer.js';
import { sound } from './audio.js';
import {
  MapEditorController,
  deleteSavedMapFromStorage,
  downloadMapFile,
  loadSavedMaps,
  parseImportedMapText,
  saveCustomMapToStorage,
} from './editor.js';
import {
  SocialController,
  recordMatchHistory,
  saveLastPlayedMap,
} from './social.js';

const HERO_PRESETS = [
  { name: 'Рыцарь', color: '#eab308', defaultBot: false },
  { name: 'Драконий Маг', color: '#8b5cf6', defaultBot: true },
  { name: 'Эльф-Следопыт', color: '#10b981', defaultBot: true },
  { name: 'Алый Паладин', color: '#f43f5e', defaultBot: true },
];

const DIE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

const canvas = document.getElementById('boardCanvas');
const tooltipEl = document.getElementById('tileTooltip');

// Screens & Navigation
const homeScreen = document.getElementById('homeScreen');
const gameWorkspace = document.getElementById('gameWorkspace');
const hudPanel = document.getElementById('hudPanel');
const editorPanel = document.getElementById('editorPanel');
const cardOfficialMap = document.getElementById('cardOfficialMap');
const cardWinterMap = document.getElementById('cardWinterMap');
const cardCreateMap = document.getElementById('cardCreateMap');
const savedMapsList = document.getElementById('savedMapsList');
const publicRoomsList = document.getElementById('publicRoomsList');
const btnRefreshPublicRooms = document.getElementById('btnRefreshPublicRooms');
const importMapFileInput = document.getElementById('importMapFileInput');

const btnHome = document.getElementById('btnHome');
const btnRoll = document.getElementById('btnRoll');
const btnNewGame = document.getElementById('btnNewGame');
const btnRules = document.getElementById('btnRules');
const btnCloseRules = document.getElementById('btnCloseRules');
const btnMusic = document.getElementById('btnMusic');
const btnSound = document.getElementById('btnSound');
const btnStartGame = document.getElementById('btnStartGame');
const btnPlayAgain = document.getElementById('btnPlayAgain');

// Mode & Online UI elements
const tabLocal = document.getElementById('tabLocal');
const tabOnline = document.getElementById('tabOnline');
const panelLocal = document.getElementById('panelLocal');
const panelOnline = document.getElementById('panelOnline');
const onlineJoinForm = document.getElementById('onlineJoinForm');
const onlineLobbyBox = document.getElementById('onlineLobbyBox');
const onlineNameInput = document.getElementById('onlineNameInput');
const onlineDiceSelect = document.getElementById('onlineDiceSelect');
const onlineCreateFields = document.getElementById('onlineCreateFields');
const onlinePublicCheck = document.getElementById('onlinePublicCheck');
const onlineDirectJoinBox = document.getElementById('onlineDirectJoinBox');
const directRoomCodeLabel = document.getElementById('directRoomCodeLabel');
const btnCreateRoom = document.getElementById('btnCreateRoom');
const joinCodeInput = document.getElementById('joinCodeInput');
const btnJoinByCode = document.getElementById('btnJoinByCode');
const btnJoinDirect = document.getElementById('btnJoinDirect');
const onlineErrorMsg = document.getElementById('onlineErrorMsg');
const inviteLinkInput = document.getElementById('inviteLinkInput');
const btnCopyInvite = document.getElementById('btnCopyInvite');
const copyFeedback = document.getElementById('copyFeedback');
const localhostWarning = document.getElementById('localhostWarning');
const lobbyCount = document.getElementById('lobbyCount');
const lobbyPlayersList = document.getElementById('lobbyPlayersList');
const btnAddBot = document.getElementById('btnAddBot');
const lobbyHostControls = document.getElementById('lobbyHostControls');
const btnStartOnlineGame = document.getElementById('btnStartOnlineGame');
const lobbyWaitText = document.getElementById('lobbyWaitText');
const roomHeaderChip = document.getElementById('roomHeaderChip');
const roomCodeBadge = document.getElementById('roomCodeBadge');
const btnCopyRoomTop = document.getElementById('btnCopyRoomTop');

const setupModal = document.getElementById('setupModal');
const setupMapNameLabel = document.getElementById('setupMapNameLabel');
const setupMapTilesLabel = document.getElementById('setupMapTilesLabel');
const rulesModal = document.getElementById('rulesModal');
const victoryModal = document.getElementById('victoryModal');
const playerCountSelect = document.getElementById('playerCountSelect');
const diceCountSelect = document.getElementById('diceCountSelect');
const playerSetupRows = document.getElementById('playerSetupRows');

const roundBadge = document.getElementById('roundBadge');
const activePawnDot = document.getElementById('activePawnDot');
const activePlayerName = document.getElementById('activePlayerName');
const activePlayerStatus = document.getElementById('activePlayerStatus');
const die1El = document.getElementById('die1');
const die2El = document.getElementById('die2');
const diceResultText = document.getElementById('diceResultText');
const playersListEl = document.getElementById('playersList');
const eventLogEl = document.getElementById('eventLog');
const victoryTitle = document.getElementById('victoryTitle');
const victorySubtitle = document.getElementById('victorySubtitle');

const chatModeBadge = document.getElementById('chatModeBadge');
const chatMessagesEl = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const lobbyChatMessagesEl = document.getElementById('lobbyChatMessages');
const lobbyChatForm = document.getElementById('lobbyChatForm');
const lobbyChatInput = document.getElementById('lobbyChatInput');

const renderer = new BoardRenderer(canvas);
let social = null;

const gameState = {
  mode: 'local', // 'local' | 'online'
  currentMap: OFFICIAL_MAP_CONFIG,
  mapTheme: 'meadow',
  finishIndex: getFinishIndex(OFFICIAL_MAP_CONFIG),
  tiles: buildMapTiles(OFFICIAL_MAP_CONFIG),
  players: [],
  activePlayerIndex: 0,
  round: 1,
  diceCount: 2,
  isAnimating: false,
  gameOver: false,
  hoveredTileIndex: null,
  editorWaypoints: null,
  selectedWaypointIdx: -1,
  creaturePulse: null,
  effects: [],
  localChat: [],
  localChatSeq: 0,
};

const onlineState = {
  roomCode: null,
  playerId: null,
  playerToken: null,
  hostId: null,
  phase: 'lobby',
  pollTimer: null,
  lastProcessedSeq: 0,
  lastChatCount: -1,
  lastChatId: 0,
  eventQueue: [],
  processingQueue: false,
  botScheduledSeq: -1,
};

// High-DPI canvas setup
function configureCanvasResolution() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = BOARD_WIDTH * dpr;
  canvas.height = BOARD_HEIGHT * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
configureCanvasResolution();
window.addEventListener('resize', configureCanvasResolution);

// ======================== MAP & VIEW NAVIGATION ========================

function setActiveMap(mapConfig) {
  const cfg = mapConfig || OFFICIAL_MAP_CONFIG;
  gameState.currentMap = cfg;
  gameState.mapTheme = cfg.theme || 'meadow';
  gameState.finishIndex = getFinishIndex(cfg);
  gameState.tiles = buildMapTiles(cfg);
  setupMapNameLabel.textContent = cfg.name || 'Хроники Дракона';
  setupMapTilesLabel.textContent = String(gameState.finishIndex);
}

function showHomeView() {
  editor.close();
  stopOnlinePolling();
  onlineState.roomCode = null;
  roomHeaderChip.classList.add('hidden');
  setupModal.classList.add('hidden');
  victoryModal.classList.add('hidden');
  gameWorkspace.classList.add('hidden');
  homeScreen.classList.remove('hidden');
  window.history.replaceState({}, '', window.location.pathname);
  renderSavedMapsShelf();
  refreshPublicRooms();
}

function showPlayWorkspace(openSetup = false) {
  editor.close();
  homeScreen.classList.add('hidden');
  gameWorkspace.classList.remove('hidden');
  editorPanel.classList.add('hidden');
  hudPanel.classList.remove('hidden');
  if (openSetup) {
    onlineJoinForm.classList.remove('hidden');
    onlineLobbyBox.classList.add('hidden');
    setupModal.classList.remove('hidden');
  }
}

function showEditorWorkspace(existingMap = null) {
  stopOnlinePolling();
  onlineState.roomCode = null;
  roomHeaderChip.classList.add('hidden');
  setupModal.classList.add('hidden');
  victoryModal.classList.add('hidden');
  homeScreen.classList.add('hidden');
  gameWorkspace.classList.remove('hidden');
  hudPanel.classList.add('hidden');
  editorPanel.classList.remove('hidden');
  editor.open(existingMap);
}

const editor = new MapEditorController(canvas, gameState, {
  onPlayMap: (customMap) => {
    setActiveMap(customMap);
    showPlayWorkspace(true);
  },
  onSavedListChange: () => renderSavedMapsShelf(),
});

function renderSavedMapsShelf() {
  const maps = loadSavedMaps();
  savedMapsList.innerHTML = '';
  if (maps.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'saved-map-empty';
    empty.textContent =
      'Пока нет сохранённых карт. Нажми «+ Создать свою карту» или загрузи файл .json от друга!';
    savedMapsList.appendChild(empty);
    return;
  }

  maps.forEach((m) => {
    const card = document.createElement('div');
    card.className = 'saved-map-item';
    const themeLabel = MAP_THEMES[m.theme]?.label || 'Луг';
    const specialCount = Object.keys(m.specialTiles || {}).length;

    const titleEl = document.createElement('div');
    titleEl.className = 'saved-map-name';
    titleEl.textContent = m.name;

    const metaEl = document.createElement('div');
    metaEl.className = 'saved-map-meta';
    metaEl.textContent = `${m.totalTiles} клеток · ${themeLabel} · спец: ${specialCount}`;

    const actions = document.createElement('div');
    actions.className = 'saved-map-actions';

    const btnPlay = document.createElement('button');
    btnPlay.className = 'btn btn-primary btn-sm';
    btnPlay.type = 'button';
    btnPlay.textContent = '▶ Играть';
    btnPlay.addEventListener('click', () => {
      setActiveMap(m);
      showPlayWorkspace(true);
    });

    const btnEdit = document.createElement('button');
    btnEdit.className = 'btn btn-secondary btn-sm';
    btnEdit.type = 'button';
    btnEdit.textContent = '✏️';
    btnEdit.title = 'Редактировать';
    btnEdit.addEventListener('click', () => showEditorWorkspace(m));

    const btnDl = document.createElement('button');
    btnDl.className = 'btn btn-secondary btn-sm';
    btnDl.type = 'button';
    btnDl.textContent = '📥';
    btnDl.title = 'Скачать файл (.json)';
    btnDl.addEventListener('click', () => downloadMapFile(m));

    const btnDel = document.createElement('button');
    btnDel.className = 'btn btn-secondary btn-sm';
    btnDel.type = 'button';
    btnDel.textContent = '🗑️';
    btnDel.title = 'Удалить';
    btnDel.addEventListener('click', () => {
      deleteSavedMapFromStorage(m.id);
      renderSavedMapsShelf();
    });

    actions.append(btnPlay, btnEdit, btnDl, btnDel);
    card.append(titleEl, metaEl, actions);
    savedMapsList.appendChild(card);
  });
}

cardOfficialMap.addEventListener('click', () => {
  setActiveMap(OFFICIAL_MAP_CONFIG);
  showPlayWorkspace(true);
});

cardWinterMap.addEventListener('click', () => {
  setActiveMap(WINTER_PASTURE_MAP_CONFIG);
  showPlayWorkspace(true);
});

cardCreateMap.addEventListener('click', () => {
  showEditorWorkspace(null);
});

btnHome.addEventListener('click', showHomeView);

importMapFileInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  try {
    const text = await file.text();
    const imported = parseImportedMapText(text);
    saveCustomMapToStorage(imported);
    renderSavedMapsShelf();
  } catch (err) {
    alert(`Не удалось загрузить карту: ${err.message}`);
  }
});

async function refreshPublicRooms() {
  if (!publicRoomsList) return;
  try {
    const data = await apiRequest('/api/public-rooms');
    const rooms = data.rooms || [];
    publicRoomsList.innerHTML = '';
    if (rooms.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'saved-map-empty';
      empty.textContent =
        social?.t('noPublicRooms') ||
        'Открытых комнат пока нет — создай публичную комнату во вкладке «Онлайн»!';
      publicRoomsList.appendChild(empty);
      return;
    }

    rooms.forEach((r) => {
      const row = document.createElement('div');
      row.className = 'public-room-row';

      const info = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'saved-map-name';
      title.textContent = `${r.mapName} (${r.code})`;

      const meta = document.createElement('div');
      meta.className = 'public-room-meta';
      meta.textContent = `Хост: ${r.hostName} · ${r.playerCount}/${r.maxPlayers} игр. · ${r.diceCount} куб.`;
      info.append(title, meta);

      const joinBtn = document.createElement('button');
      joinBtn.type = 'button';
      joinBtn.className = 'btn btn-primary btn-sm';
      joinBtn.textContent = social?.t('joinRoomBtn') || 'Войти';
      joinBtn.addEventListener('click', () => {
        onlineNameInput.value = social?.profile?.name || 'Странник';
        joinOnlineRoom(r.code);
      });

      row.append(info, joinBtn);
      publicRoomsList.appendChild(row);
    });
  } catch {
    // ignore transient fetch errors
  }
}

btnRefreshPublicRooms.addEventListener('click', refreshPublicRooms);
setInterval(() => {
  if (!homeScreen.classList.contains('hidden')) {
    refreshPublicRooms();
  }
}, 4000);

renderSavedMapsShelf();
refreshPublicRooms();

// ======================== SETUP TABS & ROWS ========================

function switchSetupTab(mode) {
  const isOnline = mode === 'online';
  tabLocal.classList.toggle('active', !isOnline);
  tabOnline.classList.toggle('active', isOnline);
  panelLocal.classList.toggle('hidden', isOnline);
  panelOnline.classList.toggle('hidden', !isOnline);
}

tabLocal.addEventListener('click', () => switchSetupTab('local'));
tabOnline.addEventListener('click', () => switchSetupTab('online'));

function renderSetupRows() {
  const count = Number(playerCountSelect.value);
  playerSetupRows.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const preset = HERO_PRESETS[i];
    const row = document.createElement('div');
    row.className = 'setup-row';
    row.innerHTML = `
      <span class="mini-dot" style="background:${preset.color}; width:16px; height:16px;"></span>
      <input type="text" id="pName_${i}" value="${preset.name}" maxlength="18" />
      <select id="pType_${i}">
        <option value="human" ${!preset.defaultBot ? 'selected' : ''}>Игрок</option>
        <option value="bot" ${preset.defaultBot ? 'selected' : ''}>Бот</option>
      </select>
    `;
    playerSetupRows.appendChild(row);
  }
}

playerCountSelect.addEventListener('change', renderSetupRows);
renderSetupRows();

// ======================== LOCAL MODE ========================

function startNewLocalGame() {
  stopOnlinePolling();
  onlineState.roomCode = null;
  roomHeaderChip.classList.add('hidden');
  gameState.mode = 'local';
  setActiveMap(gameState.currentMap);

  const count = Number(playerCountSelect.value);
  gameState.diceCount = Number(diceCountSelect.value);
  gameState.players = [];

  for (let i = 0; i < count; i++) {
    const nameInput = document.getElementById(`pName_${i}`);
    const typeSelect = document.getElementById(`pType_${i}`);
    const preset = HERO_PRESETS[i];
    gameState.players.push({
      id: i,
      name: (nameInput?.value || preset.name).trim() || preset.name,
      color: preset.color,
      isBot: typeSelect?.value === 'bot',
      index: 0,
      visualIndex: 0,
      skipNextTurn: false,
      turnsTaken: 0,
      boostsHit: 0,
      trapsHit: 0,
    });
  }

  resetBoardRuntime(
    `Карта «${gameState.currentMap.name}»: поход начался (${gameState.finishIndex} ходов)!`
  );
  saveLastPlayedMap(gameState.currentMap);
  social?.renderLastPlayedHeader();
  gameState.localChat = [];
  gameState.localChatSeq = 0;
  chatModeBadge.textContent = 'Локально';
  renderChatList(chatMessagesEl, []);
  showPlayWorkspace(false);
  setupModal.classList.add('hidden');
  victoryModal.classList.add('hidden');
  updateHUD();
  maybeTriggerLocalBotTurn();
}

function resetBoardRuntime(startMessage) {
  gameState.activePlayerIndex = 0;
  gameState.round = 1;
  gameState.isAnimating = false;
  gameState.gameOver = false;
  gameState.effects = [];

  die2El.classList.toggle('hidden', gameState.diceCount === 1);
  die1El.textContent = '🎲';
  die2El.textContent = '🎲';
  diceResultText.textContent = 'Бросьте кубики (Пробел)';

  eventLogEl.innerHTML = '';
  addLog(startMessage, 'normal');
}

// ======================== ONLINE MODE ========================

function showOnlineError(msg) {
  if (!msg) {
    onlineErrorMsg.classList.add('hidden');
    onlineErrorMsg.textContent = '';
  } else {
    onlineErrorMsg.textContent = msg;
    onlineErrorMsg.classList.remove('hidden');
  }
}

async function apiRequest(path, method = 'GET', body = null) {
  const opts = { method, headers: {} };
  if (body !== null) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(path, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Ошибка сервера (${res.status})`);
  }
  return data;
}

function buildInviteUrl(code) {
  const url = new URL(window.location.href);
  url.searchParams.set('room', code);
  return url.toString();
}

function saveRoomSession(code, playerId, token) {
  try {
    localStorage.setItem(`dragon_room_${code}`, JSON.stringify({ playerId, token }));
  } catch {}
}

function loadRoomSession(code) {
  try {
    const raw = localStorage.getItem(`dragon_room_${code}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function createOnlineRoom() {
  showOnlineError('');
  const name = onlineNameInput.value.trim() || 'Рыцарь';
  const diceCount = Number(onlineDiceSelect.value) || 2;
  const isOfficial = Boolean(gameState.currentMap?.isOfficial);
  const mapId = isOfficial ? gameState.currentMap.id : null;
  const customMap = isOfficial ? null : serializeMapConfig(gameState.currentMap);
  const isPublic = Boolean(onlinePublicCheck?.checked);

  try {
    const data = await apiRequest('/api/rooms', 'POST', {
      name,
      diceCount,
      mapId,
      customMap,
      isPublic,
    });
    enterOnlineRoom(data);
  } catch (err) {
    showOnlineError(
      err.message.includes('Failed to fetch') || err.message.includes('404')
        ? 'Для онлайн-комнат запустите сервер командой: python3 server.py'
        : err.message
    );
  }
}

async function joinOnlineRoom(codeInput) {
  showOnlineError('');
  const code = String(codeInput || '').trim().toUpperCase();
  if (!code) {
    showOnlineError('Введите код комнаты');
    return;
  }
  const name = onlineNameInput.value.trim() || 'Странник';
  const saved = loadRoomSession(code);

  try {
    const data = await apiRequest(`/api/rooms/${encodeURIComponent(code)}/join`, 'POST', {
      name,
      token: saved?.token || null,
    });
    enterOnlineRoom(data);
  } catch (err) {
    showOnlineError(err.message);
  }
}

function enterOnlineRoom(data) {
  onlineState.roomCode = data.roomCode;
  onlineState.playerId = data.playerId;
  onlineState.playerToken = data.playerToken;
  onlineState.lastProcessedSeq = 0;
  onlineState.lastChatCount = -1;
  onlineState.lastChatId = 0;
  onlineState.eventQueue = [];
  onlineState.processingQueue = false;
  onlineState.botScheduledSeq = -1;
  chatModeBadge.textContent = data.roomCode;

  saveRoomSession(data.roomCode, data.playerId, data.playerToken);

  const inviteUrl = buildInviteUrl(data.roomCode);
  window.history.replaceState({}, '', inviteUrl);

  inviteLinkInput.value = inviteUrl;
  const isLocalHost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';
  localhostWarning.classList.toggle('hidden', !isLocalHost);
  roomCodeBadge.textContent = data.roomCode;
  roomHeaderChip.classList.remove('hidden');

  showPlayWorkspace(false);
  onlineJoinForm.classList.add('hidden');
  onlineLobbyBox.classList.remove('hidden');

  applyRoomSnapshot(data.room, true);
  startOnlinePolling();
}

function startOnlinePolling() {
  stopOnlinePolling();
  onlineState.pollTimer = setInterval(async () => {
    if (!onlineState.roomCode) return;
    try {
      const data = await apiRequest(`/api/rooms/${encodeURIComponent(onlineState.roomCode)}`);
      applyRoomSnapshot(data.room, false);
    } catch {}
  }, 650);
}

function stopOnlinePolling() {
  if (onlineState.pollTimer) {
    clearInterval(onlineState.pollTimer);
    onlineState.pollTimer = null;
  }
}

function applyRoomSnapshot(room, isInitial) {
  onlineState.hostId = room.hostId;
  onlineState.phase = room.phase;
  gameState.mode = 'online';
  gameState.diceCount = room.diceCount;

  // Apply room's custom map (or official preset map) when joining/initializing
  const expectedMapId = room.customMap ? room.customMap.id : room.mapId || 'official';
  if (isInitial || gameState.currentMap?.id !== expectedMapId) {
    const nextCfg =
      room.customMap || OFFICIAL_MAPS[room.mapId] || OFFICIAL_MAP_CONFIG;
    setActiveMap(nextCfg);
  }

  lobbyCount.textContent = String(room.players.length);
  const isHost = onlineState.playerId === room.hostId;
  btnAddBot.classList.toggle('hidden', !isHost || room.players.length >= 4);
  lobbyHostControls.classList.toggle('hidden', !isHost);
  lobbyWaitText.classList.toggle('hidden', isHost);

  btnStartOnlineGame.disabled = room.players.length < 2;
  btnStartOnlineGame.textContent =
    room.players.length < 2
      ? 'Ждём ещё игроков (минимум 2)...'
      : `⚔️ Начать онлайн-игру (${room.players.length} игр.)`;

  lobbyPlayersList.innerHTML = '';
  room.players.forEach((p) => {
    const li = document.createElement('li');
    const youTag = p.id === onlineState.playerId ? ' (Ты)' : '';
    const hostTag = p.id === room.hostId ? ' 👑' : '';
    li.innerHTML = `
      <div class="player-row-left">
        <span class="mini-dot" style="background:${p.color}"></span>
        <span>${p.name}${youTag}${hostTag}</span>
      </div>
      <span class="badge">${p.isBot ? 'Бот' : 'Готов'}</span>
    `;
    lobbyPlayersList.appendChild(li);
  });

  // Sync room chat in both lobby and active match
  const chatList = room.chat || [];
  const latestChatId = chatList.length > 0 ? chatList[chatList.length - 1].id : 0;
  if (chatList.length !== onlineState.lastChatCount || latestChatId !== onlineState.lastChatId) {
    onlineState.lastChatCount = chatList.length;
    onlineState.lastChatId = latestChatId;
    renderChatList(chatMessagesEl, chatList);
    renderChatList(lobbyChatMessagesEl, chatList);
  }

  if (room.phase === 'lobby') {
    setupModal.classList.remove('hidden');
    victoryModal.classList.add('hidden');
    switchSetupTab('online');
    return;
  }

  setupModal.classList.add('hidden');

  if (
    isInitial ||
    gameState.players.length !== room.players.length ||
    room.seq < onlineState.lastProcessedSeq
  ) {
    gameState.players = room.players.map((p) => ({
      ...p,
      visualIndex: p.index,
    }));
    gameState.activePlayerIndex = room.activePlayerIndex;
    gameState.round = room.round;
    gameState.gameOver = room.phase === 'finished';
    onlineState.lastProcessedSeq = room.seq;
    onlineState.eventQueue = [];
    resetBoardRuntime(
      `Онлайн-комната ${room.code} (${gameState.currentMap.name}): поход начался!`
    );
    saveLastPlayedMap(gameState.currentMap);
    social?.renderLastPlayedHeader();
    if (room.seq > 0) {
      addLog(`Вы подключились к активному матчу (Раунд ${room.round}).`, 'normal');
    }
    updateHUD();
    maybeScheduleOnlineBotTurn(room);
    return;
  }

  const newEvents = (room.events || []).filter((ev) => ev.seq > onlineState.lastProcessedSeq);
  if (newEvents.length > 0) {
    newEvents.forEach((ev) => {
      onlineState.lastProcessedSeq = Math.max(onlineState.lastProcessedSeq, ev.seq);
      onlineState.eventQueue.push({ event: ev, room });
    });
    processOnlineEventQueue();
  } else if (!onlineState.processingQueue) {
    gameState.activePlayerIndex = room.activePlayerIndex;
    gameState.round = room.round;
    gameState.gameOver = room.phase === 'finished';
    updateHUD();
    maybeScheduleOnlineBotTurn(room);
  }
}

async function processOnlineEventQueue() {
  if (onlineState.processingQueue) return;
  onlineState.processingQueue = true;

  while (onlineState.eventQueue.length > 0) {
    const { event, room } = onlineState.eventQueue.shift();
    await playAuthoritativeEvent(event, room);
  }

  onlineState.processingQueue = false;
  updateHUD();

  const latest = {
    phase: onlineState.phase,
    activePlayerIndex: gameState.activePlayerIndex,
    seq: onlineState.lastProcessedSeq,
    players: gameState.players,
  };
  maybeScheduleOnlineBotTurn(latest);
}

function maybeScheduleOnlineBotTurn(room) {
  if (gameState.mode !== 'online') return;
  if (room.phase !== 'playing') return;
  if (onlineState.playerId !== onlineState.hostId) return;
  if (onlineState.processingQueue || gameState.isAnimating) return;

  const active = gameState.players[room.activePlayerIndex];
  if (!active || !active.isBot) return;
  if (onlineState.botScheduledSeq === room.seq) return;

  onlineState.botScheduledSeq = room.seq;
  setTimeout(async () => {
    if (gameState.mode === 'online' && onlineState.phase === 'playing' && !onlineState.processingQueue) {
      try {
        const res = await apiRequest(
          `/api/rooms/${encodeURIComponent(onlineState.roomCode)}/roll`,
          'POST',
          { token: onlineState.playerToken }
        );
        applyRoomSnapshot(res.room, false);
      } catch {}
    }
  }, 650);
}

async function playAuthoritativeEvent(ev, room) {
  const player = gameState.players.find((p) => p.id === ev.playerId);
  if (!player) return;

  const finishIdx = gameState.finishIndex;
  gameState.isAnimating = true;
  updateHUD();

  if (ev.skipped) {
    player.skipNextTurn = false;
    sound.playSkipTurn();
    spawnFloatingText(player.index, 'ПРОПУСК ХОДА', '#e2e8f0');
    diceResultText.textContent = `${player.name} пропускает этот ход!`;
    addLog(`⏸ ${player.name} пропускает ход из-за проклятия чёрной клетки.`, 'black');
    await sleep(800);
  } else {
    sound.playDiceRoll();
    die1El.classList.add('rolling');
    die2El.classList.add('rolling');
    diceResultText.textContent = `${player.name} бросает кубики...`;

    for (let frame = 0; frame < 6; frame++) {
      die1El.textContent = DIE_FACES[Math.floor(Math.random() * 6)];
      if (gameState.diceCount === 2) {
        die2El.textContent = DIE_FACES[Math.floor(Math.random() * 6)];
      }
      await sleep(50);
    }

    die1El.classList.remove('rolling');
    die2El.classList.remove('rolling');
    die1El.textContent = DIE_FACES[ev.dice[0] - 1];
    if (gameState.diceCount === 2 && ev.dice.length > 1) {
      die2El.textContent = DIE_FACES[ev.dice[1] - 1];
      diceResultText.textContent = `Выпало: ${ev.dice[0]} + ${ev.dice[1]} = ${ev.totalRoll}`;
    } else {
      diceResultText.textContent = `Выпало: ${ev.totalRoll}`;
    }

    player.turnsTaken += 1;
    addLog(
      `${player.name} выбрасывает ${ev.totalRoll} и идёт на клетку ${
        ev.landedIndex >= finishIdx ? 'FINISH' : ev.landedIndex
      }.`
    );

    await animatePawnSteps(player, ev.fromIndex, ev.landedIndex, 85);

    if (ev.special) {
      const sp = ev.special;
      const landedTile = gameState.tiles[ev.landedIndex];
      const creatureId = sp.creature || landedTile?.creature;
      gameState.creaturePulse = {
        tileIndex: ev.landedIndex,
        startedAt: performance.now(),
        durationMs: 2000,
      };
      sound.playCreatureSound(creatureId);

      if (sp.type === 'green') {
        player.boostsHit += 1;
        spawnFloatingText(ev.landedIndex, `+${sp.delta} ВПЕРЁД!`, '#4ade80');
        addLog(`✨ ${player.name}: ${sp.title} — прыжок на клетку ${ev.finalIndex}!`, 'green');
        await sleep(620);
        sound.playFlight(true);
        await animateSmoothJump(player, ev.landedIndex, ev.finalIndex, 640);
      } else if (sp.type === 'red') {
        player.trapsHit += 1;
        spawnFloatingText(ev.landedIndex, `${sp.delta} НАЗАД! 🔥`, '#f87171');
        addLog(`🐉 ${player.name}: ${sp.title} — отброшен на клетку ${ev.finalIndex}!`, 'red');
        await sleep(680);
        sound.playFlight(false);
        await animateSmoothJump(player, ev.landedIndex, ev.finalIndex, 680);
      } else if (sp.type === 'cyan') {
        spawnFloatingText(ev.landedIndex, '2× ХОД! ⚡', '#38bdf8');
        addLog(`⏳ ${player.name}: ${sp.title} — получает повторный бросок!`, 'cyan');
        await sleep(520);
      } else if (sp.type === 'black') {
        player.skipNextTurn = true;
        spawnFloatingText(ev.landedIndex, 'ПРОПУСК ХОДА ⏸', '#f8fafc');
        addLog(`🕸️ ${player.name}: ${sp.title} — пропустит следующий ход!`, 'black');
        await sleep(520);
      }
    }

    if (ev.won) {
      gameState.gameOver = true;
      sound.playVictory();
      spawnFloatingText(finishIdx, 'ПОБЕДА! 👑', '#fbbf24');
      addLog(`👑 ${player.name} достигает Королевского Замка и побеждает!`, 'win');
      recordMatchHistory({
        mapName: gameState.currentMap.name,
        mode: 'online',
        result: `Победил ${player.name}`,
        playersCount: gameState.players.length,
      });
      social?.renderHistoryUI();
      victoryTitle.textContent = `Победил ${player.name}!`;
      victorySubtitle.textContent = `Пройдено ${finishIdx} ходов за ${player.turnsTaken} бросков (ускорений: ${player.boostsHit}, ловушек: ${player.trapsHit}).`;
      victoryModal.classList.remove('hidden');
    }
  }

  gameState.activePlayerIndex = room.activePlayerIndex;
  gameState.round = room.round;
  gameState.isAnimating = false;
  updateHUD();
}

// ======================== SHARED UI & ANIMATION ========================

function addLog(message, kind = 'normal') {
  const li = document.createElement('li');
  li.textContent = message;
  if (kind !== 'normal') {
    li.classList.add(`log-${kind}`);
  }
  eventLogEl.prepend(li);
  while (eventLogEl.children.length > 35) {
    eventLogEl.removeChild(eventLogEl.lastChild);
  }
}

function spawnFloatingText(tileIndex, text, color = '#fef08a') {
  const tile = gameState.tiles[tileIndex];
  if (!tile) return;
  gameState.effects.push({
    x: tile.x,
    y: tile.y - 24,
    text,
    color,
    createdAt: performance.now(),
    duration: 1450,
  });
}

function canLocalUserRoll() {
  if (gameState.isAnimating || gameState.gameOver) return false;
  const active = gameState.players[gameState.activePlayerIndex];
  if (!active || active.isBot) return false;
  if (gameState.mode === 'online') {
    return active.id === onlineState.playerId && !onlineState.processingQueue;
  }
  return true;
}

function updateHUD() {
  const active = gameState.players[gameState.activePlayerIndex];
  if (!active) return;

  const finishIdx = gameState.finishIndex;
  roundBadge.textContent = `Раунд ${gameState.round}`;
  activePawnDot.style.background = active.color;
  const isMe = gameState.mode === 'online' && active.id === onlineState.playerId;
  activePlayerName.textContent = `${active.name}${isMe ? ' (Твой ход!)' : ''}`;

  const tileLabel =
    active.index === 0
      ? 'START'
      : active.index >= finishIdx
      ? 'FINISH'
      : `клетка ${active.index}`;
  activePlayerStatus.textContent = `Позиция: ${tileLabel} (${active.index} / ${finishIdx})`;

  const canRoll = canLocalUserRoll();
  btnRoll.disabled = !canRoll;
  if (gameState.mode === 'online') {
    btnRoll.textContent = canRoll
      ? '🎲 Твой ход — Бросить кубики!'
      : active.isBot
      ? `🤖 Ход бота ${active.name}...`
      : `⏳ Ждём ход: ${active.name}`;
  } else {
    btnRoll.textContent = '🎲 Бросить кубики';
  }

  playersListEl.innerHTML = '';
  gameState.players.forEach((p, idx) => {
    const li = document.createElement('li');
    if (idx === gameState.activePlayerIndex) li.classList.add('is-active');
    const label =
      p.index === 0 ? 'START' : p.index >= finishIdx ? 'FINISH 👑' : `#${p.index}`;
    const skipTag = p.skipNextTurn ? ' ⏸' : '';
    const meTag = gameState.mode === 'online' && p.id === onlineState.playerId ? ' (Ты)' : '';
    li.innerHTML = `
      <div class="player-row-left">
        <span class="mini-dot" style="background:${p.color}"></span>
        <span>${p.name}${meTag}${skipTag}</span>
      </div>
      <span class="player-pos">${label}</span>
    `;
    playersListEl.appendChild(li);
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function animatePawnSteps(player, fromIdx, toIdx, stepDelay = 90) {
  const dir = toIdx >= fromIdx ? 1 : -1;
  for (let i = fromIdx + dir; dir > 0 ? i <= toIdx : i >= toIdx; i += dir) {
    player.visualIndex = i;
    sound.playStep();
    await sleep(stepDelay);
  }
  player.index = toIdx;
  player.visualIndex = toIdx;
}

async function animateSmoothJump(player, fromIdx, toIdx, durationMs = 540) {
  const start = performance.now();
  return new Promise((resolve) => {
    function tick(now) {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      player.visualIndex = fromIdx + (toIdx - fromIdx) * eased;
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        player.index = toIdx;
        player.visualIndex = toIdx;
        resolve();
      }
    }
    requestAnimationFrame(tick);
  });
}

async function handleRollClick() {
  if (!canLocalUserRoll()) return;

  if (gameState.mode === 'online') {
    btnRoll.disabled = true;
    try {
      const data = await apiRequest(
        `/api/rooms/${encodeURIComponent(onlineState.roomCode)}/roll`,
        'POST',
        { token: onlineState.playerToken }
      );
      applyRoomSnapshot(data.room, false);
    } catch (err) {
      addLog(`Ошибка броска: ${err.message}`, 'red');
      updateHUD();
    }
    return;
  }

  await executeLocalTurn();
}

async function executeLocalTurn() {
  if (gameState.isAnimating || gameState.gameOver) return;
  const player = gameState.players[gameState.activePlayerIndex];
  if (!player) return;

  const finishIdx = gameState.finishIndex;
  gameState.isAnimating = true;
  updateHUD();

  if (player.skipNextTurn) {
    player.skipNextTurn = false;
    sound.playSkipTurn();
    spawnFloatingText(player.index, 'ПРОПУСК ХОДА', '#e2e8f0');
    diceResultText.textContent = `${player.name} пропускает этот ход!`;
    addLog(`⏸ ${player.name} пропускает ход из-за проклятия чёрной клетки.`, 'black');
    await sleep(850);
    advanceLocalTurn();
    return;
  }

  sound.playDiceRoll();
  die1El.classList.add('rolling');
  die2El.classList.add('rolling');
  diceResultText.textContent = `${player.name} бросает кубики...`;

  for (let frame = 0; frame < 7; frame++) {
    die1El.textContent = DIE_FACES[Math.floor(Math.random() * 6)];
    if (gameState.diceCount === 2) {
      die2El.textContent = DIE_FACES[Math.floor(Math.random() * 6)];
    }
    await sleep(55);
  }

  const r1 = 1 + Math.floor(Math.random() * 6);
  const r2 = gameState.diceCount === 2 ? 1 + Math.floor(Math.random() * 6) : 0;
  const totalRoll = r1 + r2;

  die1El.classList.remove('rolling');
  die2El.classList.remove('rolling');
  die1El.textContent = DIE_FACES[r1 - 1];
  if (gameState.diceCount === 2) {
    die2El.textContent = DIE_FACES[r2 - 1];
    diceResultText.textContent = `Выпало: ${r1} + ${r2} = ${totalRoll}`;
  } else {
    diceResultText.textContent = `Выпало: ${r1}`;
  }

  player.turnsTaken += 1;
  const targetIndex = Math.min(finishIdx, player.index + totalRoll);
  addLog(
    `${player.name} выбрасывает ${totalRoll} и идёт на клетку ${
      targetIndex === finishIdx ? 'FINISH' : targetIndex
    }.`
  );

  await animatePawnSteps(player, player.index, targetIndex);
  updateHUD();

  if (player.index >= finishIdx) {
    gameState.gameOver = true;
    gameState.isAnimating = false;
    sound.playVictory();
    spawnFloatingText(finishIdx, 'ПОБЕДА! 👑', '#fbbf24');
    addLog(`👑 ${player.name} достигает Королевского Замка и побеждает!`, 'win');
    recordMatchHistory({
      mapName: gameState.currentMap.name,
      mode: 'local',
      result: `Победил ${player.name}`,
      playersCount: gameState.players.length,
    });
    social?.renderHistoryUI();
    victoryTitle.textContent = `Победил ${player.name}!`;
    victorySubtitle.textContent = `Пройдено ${finishIdx} ходов за ${player.turnsTaken} бросков (ускорений: ${player.boostsHit}, ловушек: ${player.trapsHit}).`;
    victoryModal.classList.remove('hidden');
    updateHUD();
    return;
  }

  const landedTile = gameState.tiles[player.index];
  let grantExtraTurn = false;

  if (landedTile.type !== TILE_TYPES.NORMAL && landedTile.creature) {
    gameState.creaturePulse = {
      tileIndex: landedTile.index,
      startedAt: performance.now(),
      durationMs: 2000,
    };
    sound.playCreatureSound(landedTile.creature);
  }

  if (landedTile.type === TILE_TYPES.GREEN) {
    player.boostsHit += 1;
    spawnFloatingText(landedTile.index, `+${landedTile.delta} ВПЕРЁД!`, '#4ade80');
    addLog(`✨ ${player.name}: ${landedTile.title} — прыжок на клетку ${landedTile.target}!`, 'green');
    await sleep(620);
    sound.playFlight(true);
    await animateSmoothJump(player, player.index, landedTile.target, 640);
  } else if (landedTile.type === TILE_TYPES.RED) {
    player.trapsHit += 1;
    spawnFloatingText(landedTile.index, `${landedTile.delta} НАЗАД! 🔥`, '#f87171');
    addLog(`🐉 ${player.name}: ${landedTile.title} — отброшен на клетку ${landedTile.target}!`, 'red');
    await sleep(680);
    sound.playFlight(false);
    await animateSmoothJump(player, player.index, landedTile.target, 680);
  } else if (landedTile.type === TILE_TYPES.CYAN) {
    grantExtraTurn = true;
    spawnFloatingText(landedTile.index, '2× ХОД! ⚡', '#38bdf8');
    addLog(`⏳ ${player.name}: ${landedTile.title} — получает повторный бросок кубиков!`, 'cyan');
    await sleep(520);
  } else if (landedTile.type === TILE_TYPES.BLACK) {
    player.skipNextTurn = true;
    spawnFloatingText(landedTile.index, 'ПРОПУСК ХОДА ⏸', '#f8fafc');
    addLog(`🕸️ ${player.name}: ${landedTile.title} — пропустит следующий ход!`, 'black');
    await sleep(520);
  }

  if (grantExtraTurn) {
    gameState.isAnimating = false;
    diceResultText.textContent = `2× ХОД! ${player.name} ходит ещё раз!`;
    updateHUD();
    maybeTriggerLocalBotTurn();
    return;
  }

  advanceLocalTurn();
}

function advanceLocalTurn() {
  const nextIdx = (gameState.activePlayerIndex + 1) % gameState.players.length;
  if (nextIdx === 0) {
    gameState.round += 1;
  }
  gameState.activePlayerIndex = nextIdx;
  gameState.isAnimating = false;
  updateHUD();
  maybeTriggerLocalBotTurn();
}

function maybeTriggerLocalBotTurn() {
  if (gameState.mode !== 'local' || gameState.gameOver || gameState.isAnimating) return;
  const active = gameState.players[gameState.activePlayerIndex];
  if (active && active.isBot) {
    setTimeout(() => {
      if (gameState.mode === 'local' && !gameState.gameOver && !gameState.isAnimating) {
        executeLocalTurn();
      }
    }, 620);
  }
}

// Mouse hover inspection
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = BOARD_WIDTH / rect.width;
  const scaleY = BOARD_HEIGHT / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  let hit = null;
  for (const tile of gameState.tiles) {
    const r =
      tile.type === TILE_TYPES.START || tile.type === TILE_TYPES.FINISH
        ? END_TILE_RADIUS + 4
        : TILE_RADIUS + 4;
    if (Math.hypot(mx - tile.x, my - tile.y) <= r) {
      hit = tile;
      break;
    }
  }

  if (hit) {
    gameState.hoveredTileIndex = hit.index;
    tooltipEl.innerHTML = `<strong>${hit.title}</strong><span>${hit.description}</span>`;
    tooltipEl.classList.remove('hidden');

    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    const tipX = localX > rect.width * 0.72 ? localX - 240 : localX + 16;
    const tipY = localY > rect.height * 0.75 ? localY - 76 : localY + 14;
    tooltipEl.style.left = `${Math.max(8, tipX)}px`;
    tooltipEl.style.top = `${Math.max(8, tipY)}px`;
  } else {
    gameState.hoveredTileIndex = null;
    tooltipEl.classList.add('hidden');
  }
});

canvas.addEventListener('mouseleave', () => {
  gameState.hoveredTileIndex = null;
  tooltipEl.classList.add('hidden');
});

// Copy helpers
async function copyCurrentInviteLink() {
  const url = onlineState.roomCode ? buildInviteUrl(onlineState.roomCode) : '';
  if (!url) return;
  try {
    await navigator.clipboard.writeText(url);
    copyFeedback.classList.remove('hidden');
    btnCopyRoomTop.textContent = '✅ Скопировано!';
    setTimeout(() => {
      copyFeedback.classList.add('hidden');
      btnCopyRoomTop.textContent = '📋 Ссылка';
    }, 1800);
  } catch {
    inviteLinkInput.select();
  }
}

// Wire buttons
btnRoll.addEventListener('click', handleRollClick);
btnStartGame.addEventListener('click', startNewLocalGame);
btnCreateRoom.addEventListener('click', createOnlineRoom);
btnJoinByCode.addEventListener('click', () => joinOnlineRoom(joinCodeInput.value));
btnJoinDirect.addEventListener('click', () => {
  const code = new URLSearchParams(window.location.search).get('room');
  joinOnlineRoom(code);
});
btnCopyInvite.addEventListener('click', copyCurrentInviteLink);
btnCopyRoomTop.addEventListener('click', copyCurrentInviteLink);

btnAddBot.addEventListener('click', async () => {
  if (!onlineState.roomCode) return;
  try {
    const data = await apiRequest(
      `/api/rooms/${encodeURIComponent(onlineState.roomCode)}/add-bot`,
      'POST',
      { token: onlineState.playerToken }
    );
    applyRoomSnapshot(data.room, false);
  } catch (err) {
    showOnlineError(err.message);
  }
});

btnStartOnlineGame.addEventListener('click', async () => {
  if (!onlineState.roomCode) return;
  try {
    const data = await apiRequest(
      `/api/rooms/${encodeURIComponent(onlineState.roomCode)}/start`,
      'POST',
      { token: onlineState.playerToken }
    );
    applyRoomSnapshot(data.room, true);
  } catch (err) {
    showOnlineError(err.message);
  }
});

btnNewGame.addEventListener('click', () => {
  showPlayWorkspace(true);
});

btnPlayAgain.addEventListener('click', async () => {
  victoryModal.classList.add('hidden');
  if (gameState.mode === 'online' && onlineState.playerId === onlineState.hostId) {
    try {
      const data = await apiRequest(
        `/api/rooms/${encodeURIComponent(onlineState.roomCode)}/reset`,
        'POST',
        { token: onlineState.playerToken }
      );
      applyRoomSnapshot(data.room, true);
      return;
    } catch {}
  }
  setupModal.classList.remove('hidden');
});

btnRules.addEventListener('click', () => rulesModal.classList.remove('hidden'));
btnCloseRules.addEventListener('click', () => rulesModal.classList.add('hidden'));
rulesModal.addEventListener('click', (e) => {
  if (e.target === rulesModal) {
    rulesModal.classList.add('hidden');
  }
});

function renderVolumeControlsUI() {
  const mLevel = sound.musicLevel;
  const sLevel = sound.sfxLevel;

  btnMusic.dataset.off = mLevel === 0 ? '1' : '0';
  btnMusic.textContent =
    mLevel === 0
      ? social?.t('btnMusicOff') || '🎵 Без муз.'
      : social?.t('btnMusicOn') || '🎵 Музыка';

  btnSound.textContent =
    sLevel === 0
      ? social?.t('btnSoundOff') || '🔇 Тихо'
      : social?.t('btnSoundOn') || '🔊 Звук';

  const musicLabel = document.getElementById('musicVolLabel');
  const sfxLabel = document.getElementById('sfxVolLabel');
  const mWord = social?.t('volMusicWord') || 'Музыка';
  const sWord = social?.t('volSfxWord') || 'Звук';
  const offWord = social?.t('volOffWord') || 'выкл.';

  if (musicLabel) {
    musicLabel.textContent = mLevel === 0 ? `${mWord}: ${offWord}` : `${mWord}: ${mLevel}/5`;
  }
  if (sfxLabel) {
    sfxLabel.textContent = sLevel === 0 ? `${sWord}: ${offWord}` : `${sWord}: ${sLevel}/5`;
  }

  document.querySelectorAll('.volume-capsule').forEach((capsule) => {
    const channel = capsule.getAttribute('data-channel');
    const cur = channel === 'music' ? mLevel : sLevel;
    capsule.querySelectorAll('.vol-seg').forEach((seg) => {
      const lvl = Number(seg.getAttribute('data-level'));
      const active = lvl === 0 ? cur === 0 : cur >= lvl;
      seg.classList.toggle('is-active', active);
    });
  });

  const speedLabel = document.getElementById('musicSpeedLabel');
  if (speedLabel) {
    speedLabel.textContent = social?.t('volSpeedWord') || 'Скорость';
  }
  document.querySelectorAll('#musicSpeedCapsule .speed-seg').forEach((seg) => {
    const sp = Number(seg.getAttribute('data-speed'));
    seg.classList.toggle('is-active', sp === sound.musicSpeed);
  });
}

document.querySelectorAll('#musicSpeedCapsule .speed-seg').forEach((seg) => {
  seg.addEventListener('click', (e) => {
    e.stopPropagation();
    const sp = Number(seg.getAttribute('data-speed'));
    sound.unlockFromGesture();
    sound.setMusicSpeed(sp);
    renderVolumeControlsUI();
  });
});

document.querySelectorAll('.volume-capsule .vol-seg').forEach((seg) => {
  seg.addEventListener('click', (e) => {
    e.stopPropagation();
    const capsule = seg.closest('.volume-capsule');
    const channel = capsule?.getAttribute('data-channel');
    const lvl = Number(seg.getAttribute('data-level'));
    sound.unlockFromGesture();
    if (channel === 'music') {
      sound.setMusicLevel(lvl);
    } else {
      sound.setSfxLevel(lvl);
    }
    renderVolumeControlsUI();
  });
});

btnMusic.addEventListener('click', () => {
  sound.unlockFromGesture();
  sound.toggleMusic();
  renderVolumeControlsUI();
});

btnSound.addEventListener('click', () => {
  sound.unlockFromGesture();
  sound.toggleMute();
  renderVolumeControlsUI();
});

// Start calm medieval ambient music on first user gesture (browser policy)
const unlockAudioOnce = () => {
  sound.unlockFromGesture();
  window.removeEventListener('pointerdown', unlockAudioOnce);
  window.removeEventListener('keydown', unlockAudioOnce);
};
window.addEventListener('pointerdown', unlockAudioOnce, { passive: true });
window.addEventListener('keydown', unlockAudioOnce, { passive: true });

social = new SocialController({
  getSavedMaps: loadSavedMaps,
  onLaunchLastMap: (lastMap) => {
    setActiveMap(lastMap);
    showPlayWorkspace(true);
  },
  onChallengeFriend: (_friend, mapCfg) => {
    setActiveMap(mapCfg);
    showPlayWorkspace(true);
    switchSetupTab('online');
    onlineNameInput.value = social?.profile?.name || 'Рыцарь';
    createOnlineRoom();
  },
});

renderVolumeControlsUI();
document.querySelectorAll('.lang-pill').forEach((btn) => {
  btn.addEventListener('click', () => setTimeout(renderVolumeControlsUI, 0));
});

// ======================== GENERAL CHAT ========================

function formatChatTime(tsSec) {
  const d = tsSec ? new Date(tsSec * 1000) : new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function renderChatList(containerEl, messages) {
  if (!containerEl) return;
  containerEl.innerHTML = '';
  if (!messages || messages.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'chat-empty';
    empty.textContent = 'Сообщений пока нет — напиши первым!';
    containerEl.appendChild(empty);
    return;
  }

  messages.forEach((m) => {
    const li = document.createElement('li');
    li.className = 'chat-msg';
    li.dataset.authorName = m.name || 'Игрок';
    li.dataset.authorColor = m.color || '#eab308';

    const head = document.createElement('div');
    head.className = 'chat-msg-head';

    const author = document.createElement('span');
    author.className = 'chat-author';
    const dot = document.createElement('span');
    dot.className = 'mini-dot';
    dot.style.background = m.color || '#eab308';
    const nameSpan = document.createElement('span');
    nameSpan.textContent = m.name || 'Игрок';
    author.append(dot, nameSpan);

    const time = document.createElement('span');
    time.className = 'chat-time';
    time.textContent = formatChatTime(m.ts);

    head.append(author, time);

    const text = document.createElement('div');
    text.className = 'chat-text';
    text.textContent = m.text;

    li.append(head, text);
    containerEl.appendChild(li);
  });

  containerEl.scrollTop = containerEl.scrollHeight;
}

async function sendChatMessage(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return;

  if (gameState.mode === 'online' && onlineState.roomCode && onlineState.playerToken) {
    try {
      const data = await apiRequest(
        `/api/rooms/${encodeURIComponent(onlineState.roomCode)}/chat`,
        'POST',
        { token: onlineState.playerToken, text }
      );
      applyRoomSnapshot(data.room, false);
    } catch (err) {
      addLog(`Не удалось отправить сообщение: ${err.message}`, 'red');
    }
    return;
  }

  const speaker =
    gameState.players[gameState.activePlayerIndex] ||
    gameState.players[0] || { name: 'Игрок', color: '#eab308' };
  gameState.localChatSeq += 1;
  gameState.localChat.push({
    id: gameState.localChatSeq,
    name: speaker.name,
    color: speaker.color,
    text: text.slice(0, 240),
    ts: Math.floor(Date.now() / 1000),
  });
  if (gameState.localChat.length > 60) {
    gameState.localChat = gameState.localChat.slice(-60);
  }
  renderChatList(chatMessagesEl, gameState.localChat);
}

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = chatInput.value;
  chatInput.value = '';
  sendChatMessage(val);
});

lobbyChatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = lobbyChatInput.value;
  lobbyChatInput.value = '';
  sendChatMessage(val);
});

document.querySelectorAll('.quick-emoji').forEach((btn) => {
  btn.addEventListener('click', () => {
    const emoji = btn.getAttribute('data-emoji');
    if (emoji) sendChatMessage(emoji);
  });
});

renderChatList(chatMessagesEl, []);
renderChatList(lobbyChatMessagesEl, []);

window.addEventListener('keydown', (e) => {
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (
    !editor.active &&
    e.code === 'Space' &&
    setupModal.classList.contains('hidden') &&
    rulesModal.classList.contains('hidden') &&
    victoryModal.classList.contains('hidden')
  ) {
    e.preventDefault();
    handleRollClick();
  }
});

// Auto-handle ?room=CODE in URL on load
async function initFromUrl() {
  const roomParam = new URLSearchParams(window.location.search).get('room');
  if (!roomParam) {
    showHomeView();
    return;
  }
  const code = roomParam.trim().toUpperCase();
  if (!code) {
    showHomeView();
    return;
  }

  showPlayWorkspace(true);
  switchSetupTab('online');
  const saved = loadRoomSession(code);
  if (saved?.token) {
    try {
      const data = await apiRequest(`/api/rooms/${encodeURIComponent(code)}/join`, 'POST', {
        token: saved.token,
      });
      enterOnlineRoom(data);
      return;
    } catch {}
  }

  onlineCreateFields.classList.add('hidden');
  onlineDirectJoinBox.classList.remove('hidden');
  directRoomCodeLabel.textContent = code;
  onlineNameInput.value = 'Игрок';
}
initFromUrl();

// ======================== LIGHTWEIGHT AMBIENT SNOW (5 FLAKES) ========================

function initAmbientSnowfall() {
  const layer = document.getElementById('ambientSnowLayer');
  if (!layer) return;

  const FLAKE_COUNT = 5;
  const flakes = [];

  const resetFlake = (f, initial = false) => {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    f.baseX = 60 + Math.random() * Math.max(200, w - 120);
    f.x = f.baseX;
    f.y = initial ? Math.random() * (h * 0.42) : -28 - Math.random() * 40;
    f.speedY = 18 + Math.random() * 12; // slow fall
    f.freq1 = 0.55 + Math.random() * 0.45;
    f.freq2 = 0.23 + Math.random() * 0.28;
    f.phase1 = Math.random() * Math.PI * 2;
    f.phase2 = Math.random() * Math.PI * 2;
    f.amp1 = 26 + Math.random() * 24;
    f.amp2 = 16 + Math.random() * 18;
    f.driftVx = (Math.random() - 0.5) * 6;
    f.rotSpeed = (Math.random() - 0.5) * 18;
    f.rot = Math.random() * 360;
  };

  for (let i = 0; i < FLAKE_COUNT; i++) {
    const el = document.createElement('span');
    el.className = 'ambient-snowflake';
    el.textContent = '❄️';
    layer.appendChild(el);
    const f = { el };
    resetFlake(f, true);
    flakes.push(f);
  }

  let lastTs = performance.now();
  function stepSnow(now) {
    const dt = Math.min(0.06, (now - lastTs) / 1000);
    lastTs = now;
    const t = now / 1000;
    const h = window.innerHeight || 720;
    const meltStart = h * 0.34;
    const meltEnd = h * 0.52; // fades out smoothly around screen middle

    for (const f of flakes) {
      f.y += f.speedY * dt;
      f.baseX += f.driftVx * dt;
      // Chaotic gentle left-slow-right sway
      const sway =
        Math.sin(t * f.freq1 + f.phase1) * f.amp1 +
        Math.cos(t * f.freq2 + f.phase2) * f.amp2;
      f.x = f.baseX + sway;
      f.rot += f.rotSpeed * dt;

      let alpha = 0.65;
      if (f.y < 20) {
        alpha = Math.max(0, (f.y + 24) / 44) * 0.65;
      } else if (f.y > meltStart) {
        const frac = (f.y - meltStart) / Math.max(1, meltEnd - meltStart);
        alpha = Math.max(0, 1 - frac) * 0.65;
      }

      f.el.style.opacity = alpha.toFixed(3);
      f.el.style.transform = `translate3d(${f.x.toFixed(1)}px, ${f.y.toFixed(1)}px, 0) rotate(${f.rot.toFixed(1)}deg)`;

      if (f.y >= meltEnd) {
        resetFlake(f, false);
      }
    }
    requestAnimationFrame(stepSnow);
  }

  requestAnimationFrame(stepSnow);
}

initAmbientSnowfall();

// Animation loop
function loop(nowMs) {
  renderer.render(gameState, nowMs / 1000);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
