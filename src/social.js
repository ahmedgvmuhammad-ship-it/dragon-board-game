// Social features: i18n (EN/RU/UK), Top-left Profile (Friends + History),
// Top-right Language & News/Polls Bell, Last-Played Header, and Right Persistent Chat Dock.

import {
  OFFICIAL_MAP_CONFIG,
  WINTER_PASTURE_MAP_CONFIG,
  getFinishIndex,
} from './boardData.js';

const LANG_KEY = 'dragon_lang_v1';
const PROFILE_KEY = 'dragon_profile_v1';
const FRIENDS_KEY = 'dragon_friends_v1';
const HISTORY_KEY = 'dragon_history_v1';
const FRIEND_CHAT_KEY = 'dragon_friend_chat_v1';
const POLL_VOTES_KEY = 'dragon_poll_votes_v1';
const POLL_SEEN_KEY = 'dragon_polls_seen_v1';
const LAST_PLAYED_KEY = 'dragon_last_played_v1';

const AVATAR_COLORS = ['#eab308', '#8b5cf6', '#10b981', '#f43f5e', '#38bdf8', '#f97316'];

export const TRANSLATIONS = {
  ru: {
    btnHome: '🏠 Главная',
    btnRules: '📜 Правила',
    btnMusicOn: '🎵 Музыка',
    btnMusicOff: '🎵 Без муз.',
    btnSoundOn: '🔊 Звук',
    btnSoundOff: '🔇 Тихо',
    btnNewGame: '⚔️ Новая игра',
    lastPlayedPrefix: 'Последняя игра',
    defaultSubtitle: 'Фэнтези-настолка · Нажмите, чтобы играть',
    movesWord: 'ходов',
    officialTitle: 'Хроники Дракона',
    officialSub: 'Классическая карта · 121 ход · Онлайн или с ботами',
    winterTitle: '❄️ Зимнее пастбище',
    winterSub: 'Ледяная долина · 101 ход · Онлайн или с ботами',
    createMapLabel: 'Создать свою карту',
    volMusicWord: 'Музыка',
    volSfxWord: 'Звук',
    volOffWord: 'выкл.',
    volSpeedWord: 'Скорость',
    myMapsTitle: '🗺️ Мои карты (хранятся локально в браузере)',
    importFile: '📂 Загрузить из файла',
    heroBadge: '✨ Бесплатная онлайн-настолка · До 4 игроков · Без регистрации',
    officialBadge: '🐉 Классика · 121 ход',
    winterBadge: '❄️ Новинка · 101 ход',
    publicRoomsTitle: '🌍 Открытые комнаты (для всех)',
    refreshRooms: '🔄 Обновить',
    noPublicRooms: 'Открытых комнат пока нет — создай публичную комнату во вкладке «Онлайн»!',
    joinRoomBtn: 'Войти',
    publicCheckLabel: '🌍 Открытая комната (видна всем игрокам на главной)',
    footerText: 'Хроники Дракона · Настольная фэнтези-игра · Общий чат и редактор карт · EN / RU / UK',
    tabWorld: 'Мировые',
    tabLang: 'Язык',
    tabFriends: 'Друзья',
    chatTitle: '🌐 Глобальный чат',
    chatPlaceholder: 'Написать в чат...',
    replyBtn: 'Ответить',
    replyingTo: 'Ответ для',
    cancelReply: 'Отмена',
    profileFriends: '👥 Друзья',
    profileHistory: '📜 История',
    noFriends: 'Список друзей пока пуст — добавьте друга ниже.',
    addFriendPlaceholder: 'Имя друга...',
    addFriendBtn: 'Добавить',
    friendChatAction: '💬 Чат',
    friendInviteAction: '⚔️ Позвать на раунд',
    noHistory: 'Сыгранных партий пока нет.',
    newsTitle: '🔔 Новости и опросы обновлений',
    newsHint: 'Нажмите на пост, чтобы поставить лайк или дизлайк и повлиять на следующие обновления.',
    dislikeLabel: 'Против',
    likeLabel: 'За обновление',
    inviteMapTitle: '⚔️ Выберите карту для вызова',
    inviteMapSub: 'Кого зовём:',
    emptyChatWorld: 'В мировом чате пока тихо — напишите первым!',
    emptyChatLang: 'В языковом чате пока пусто — поздоровайтесь!',
    emptyChatFriends: 'Здесь появятся сообщения от друзей. Нажмите «Ответить» справа от сообщения.',
    ctxAddFriend: '➕ Добавить в друзья',
    ctxAlreadyFriend: '✅ Уже в друзьях',
    ctxInviteGame: '⚔️ Пригласить на игру',
    ctxReplyMsg: '💬 Ответить',
  },
  en: {
    btnHome: '🏠 Home',
    btnRules: '📜 Rules',
    btnMusicOn: '🎵 Music',
    btnMusicOff: '🎵 No Music',
    btnSoundOn: '🔊 Sound',
    btnSoundOff: '🔇 Muted',
    btnNewGame: '⚔️ New Game',
    lastPlayedPrefix: 'Last played',
    defaultSubtitle: 'Fantasy Board Game · Click to play',
    movesWord: 'moves',
    officialTitle: 'Dragon Chronicles',
    officialSub: 'Classic Map · 121 Moves · Online or vs Bots',
    winterTitle: '❄️ Winter Pasture',
    winterSub: 'Frost Valley · 101 Moves · Online or vs Bots',
    createMapLabel: 'Create Your Own Map',
    volMusicWord: 'Music',
    volSfxWord: 'Sound',
    volOffWord: 'off',
    volSpeedWord: 'Speed',
    myMapsTitle: '🗺️ My Maps (stored locally in browser)',
    importFile: '📂 Load from file',
    heroBadge: '✨ Free Online Board Game · Up to 4 Players · No Signup',
    officialBadge: '🐉 Classic · 121 Moves',
    winterBadge: '❄️ New · 101 Moves',
    publicRoomsTitle: '🌍 Open Public Rooms',
    refreshRooms: '🔄 Refresh',
    noPublicRooms: 'No open rooms right now — create a public room in the Online tab!',
    joinRoomBtn: 'Join',
    publicCheckLabel: '🌍 Public room (visible to everyone on the home page)',
    footerText: 'Dragon Chronicles · Fantasy Tabletop Game · Global Chat & Map Editor · EN / RU / UK',
    tabWorld: 'World',
    tabLang: 'Language',
    tabFriends: 'Friends',
    chatTitle: '🌐 Global Chat',
    chatPlaceholder: 'Write a message...',
    replyBtn: 'Reply',
    replyingTo: 'Replying to',
    cancelReply: 'Cancel',
    profileFriends: '👥 Friends',
    profileHistory: '📜 History',
    noFriends: 'No friends added yet — add one below.',
    addFriendPlaceholder: 'Friend name...',
    addFriendBtn: 'Add',
    friendChatAction: '💬 Chat',
    friendInviteAction: '⚔️ Invite to Round',
    noHistory: 'No finished or started matches yet.',
    newsTitle: '🔔 News & Update Polls',
    newsHint: 'Click a post to leave a dislike or like and shape upcoming updates.',
    dislikeLabel: 'No',
    likeLabel: 'Want this',
    inviteMapTitle: '⚔️ Choose Map for Challenge',
    inviteMapSub: 'Challenging:',
    emptyChatWorld: 'World chat is quiet — say hello first!',
    emptyChatLang: 'No messages in this language yet!',
    emptyChatFriends: 'Friend messages appear here. Click Reply on any message to answer.',
    ctxAddFriend: '➕ Add to Friends',
    ctxAlreadyFriend: '✅ Already Friends',
    ctxInviteGame: '⚔️ Invite to Game',
    ctxReplyMsg: '💬 Reply',
  },
  uk: {
    btnHome: '🏠 Головна',
    btnRules: '📜 Правила',
    btnMusicOn: '🎵 Музика',
    btnMusicOff: '🎵 Без муз.',
    btnSoundOn: '🔊 Звук',
    btnSoundOff: '🔇 Тихо',
    btnNewGame: '⚔️ Нова гра',
    lastPlayedPrefix: 'Остання гра',
    defaultSubtitle: 'Фентезі-настолка · Натисніть, щоб грати',
    movesWord: 'ходів',
    officialTitle: 'Хроніки Дракона',
    officialSub: 'Класична мапа · 121 хід · Онлайн або з ботами',
    winterTitle: '❄️ Зимове пасовище',
    winterSub: 'Крижана долина · 101 хід · Онлайн або з ботами',
    createMapLabel: 'Створити свою мапу',
    volMusicWord: 'Музика',
    volSfxWord: 'Звук',
    volOffWord: 'вимк.',
    volSpeedWord: 'Швидкість',
    myMapsTitle: '🗺️ Мої мапи (зберігаються локально у браузері)',
    importFile: '📂 Завантажити з файлу',
    heroBadge: '✨ Безкоштовна онлайн-настолка · До 4 гравців · Без реєстрації',
    officialBadge: '🐉 Класика · 121 хід',
    winterBadge: '❄️ Новинка · 101 хід',
    publicRoomsTitle: '🌍 Відкриті кімнати (для всіх)',
    refreshRooms: '🔄 Оновити',
    noPublicRooms: 'Відкритих кімнат поки немає — створи публічну кімнату у вкладці «Онлайн»!',
    joinRoomBtn: 'Увійти',
    publicCheckLabel: '🌍 Відкрита кімната (видна всім гравцям на головній)',
    footerText: 'Хроніки Дракона · Настільна фентезі-гра · Спільний чат і редактор мап · EN / RU / UK',
    tabWorld: 'Світові',
    tabLang: 'Мова',
    tabFriends: 'Друзі',
    chatTitle: '🌐 Глобальний чат',
    chatPlaceholder: 'Написати у чат...',
    replyBtn: 'Відповісти',
    replyingTo: 'Відповідь для',
    cancelReply: 'Скасувати',
    profileFriends: '👥 Друзі',
    profileHistory: '📜 Історія',
    noFriends: 'Список друзів поки порожній — додайте друга нижче.',
    addFriendPlaceholder: "Ім'я друга...",
    addFriendBtn: 'Додати',
    friendChatAction: '💬 Чат',
    friendInviteAction: '⚔️ Покликати на раунд',
    noHistory: 'Зіграних партій поки немає.',
    newsTitle: '🔔 Новини та опитування оновлень',
    newsHint: 'Натисніть на пост, щоб поставити дизлайк або лайк і вплинути на наступні оновлення.',
    dislikeLabel: 'Проти',
    likeLabel: 'За оновлення',
    inviteMapTitle: '⚔️ Оберіть мапу для виклику',
    inviteMapSub: 'Кого кличемо:',
    emptyChatWorld: 'У світовому чаті поки тихо — напишіть першим!',
    emptyChatLang: 'У мовному чаті поки порожньо — привітайтесь!',
    emptyChatFriends: 'Тут з’являться повідомлення від друзів. Натисніть «Відповісти» праворуч.',
    ctxAddFriend: '➕ Додати в друзі',
    ctxAlreadyFriend: '✅ Вже у друзях',
    ctxInviteGame: '⚔️ Запросити на гру',
    ctxReplyMsg: '💬 Відповісти',
  },
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

export function getLastPlayedMap() {
  return loadJson(LAST_PLAYED_KEY, null);
}

export function saveLastPlayedMap(mapConfig) {
  if (!mapConfig) return;
  const record = {
    id: mapConfig.id || 'official',
    isOfficial: Boolean(mapConfig.isOfficial || mapConfig.id === 'official'),
    name: mapConfig.name || 'Хроники Дракона',
    theme: mapConfig.theme || 'meadow',
    totalTiles: mapConfig.totalTiles || 120,
    finishIndex: getFinishIndex(mapConfig),
    waypoints: mapConfig.waypoints || null,
    specialTiles: mapConfig.isOfficial ? null : mapConfig.specialTiles || {},
    playedAt: Date.now(),
  };
  saveJson(LAST_PLAYED_KEY, record);
  return record;
}

export function recordMatchHistory(entry) {
  const list = loadJson(HISTORY_KEY, []);
  list.unshift({
    id: `h_${Date.now()}`,
    mapName: entry.mapName || 'Хроники Дракона',
    mode: entry.mode || 'local',
    result: entry.result || 'В процессе',
    playersCount: entry.playersCount || 2,
    ts: Date.now(),
  });
  saveJson(HISTORY_KEY, list.slice(0, 20));
}

export class SocialController {
  constructor({ getSavedMaps, onLaunchLastMap, onChallengeFriend }) {
    this.getSavedMaps = getSavedMaps;
    this.onLaunchLastMap = onLaunchLastMap;
    this.onChallengeFriend = onChallengeFriend;

    const savedLang = localStorage.getItem(LANG_KEY);
    this.lang = ['en', 'ru', 'uk'].includes(savedLang) ? savedLang : 'ru';

    this.profile = loadJson(PROFILE_KEY, {
      name: 'Рыцарь',
      color: '#eab308',
    });

    this.friends = loadJson(FRIENDS_KEY, []);
    this.friendMessages = loadJson(FRIEND_CHAT_KEY, []);
    this.pollVotes = loadJson(POLL_VOTES_KEY, {});
    this.seenPolls = loadJson(POLL_SEEN_KEY, []);

    this.activeChatTab = 'world'; // 'world' | 'lang' | 'friends'
    this.replyTarget = null;
    this.worldMessages = [];
    this.langMessages = [];
    this.polls = [];
    this.expandedPollId = null;
    this.activeProfileSubtab = 'friends'; // 'friends' | 'history'
    this.challengeTargetFriend = null;

    this.cacheDom();
    this.bindEvents();
    this.applyLanguage();
    this.renderProfileUI();
    this.renderLastPlayedHeader();
    this.renderFriendsUI();
    this.renderHistoryUI();
    this.renderDockChat();
    this.fetchSocialState();
    setInterval(() => this.fetchSocialState(), 2500);
  }

  t(key) {
    return TRANSLATIONS[this.lang]?.[key] || TRANSLATIONS.ru[key] || key;
  }

  cacheDom() {
    this.elBrandTrigger = document.getElementById('brandLastPlayedBtn');
    this.elBrandTitle = document.getElementById('brandMainTitle');
    this.elBrandSub = document.getElementById('brandMainSub');

    this.elProfileWrap = document.getElementById('profileWidget');
    this.elProfileTrigger = document.getElementById('profileTrigger');
    this.elProfileName = document.getElementById('profileNickDisplay');
    this.elProfileAvatar = document.getElementById('profileAvatarCircle');
    this.elProfileMenu = document.getElementById('profileDropdown');
    this.elProfileNickEdit = document.getElementById('profileNickInput');
    this.elProfileSubFriends = document.getElementById('profTabFriends');
    this.elProfileSubHistory = document.getElementById('profTabHistory');
    this.elProfileFriendsPane = document.getElementById('profPaneFriends');
    this.elProfileHistoryPane = document.getElementById('profPaneHistory');
    this.elFriendsList = document.getElementById('friendsListEl');
    this.elHistoryList = document.getElementById('historyListEl');
    this.elAddFriendForm = document.getElementById('addFriendForm');
    this.elAddFriendInput = document.getElementById('addFriendInput');

    this.elLangBtns = document.querySelectorAll('.lang-pill');
    this.elBellBtn = document.getElementById('btnNotifications');
    this.elBellBadge = document.getElementById('notifUnreadBadge');
    this.elNewsModal = document.getElementById('newsModal');
    this.elPollsContainer = document.getElementById('newsPollsList');
    this.elCloseNews = document.getElementById('btnCloseNews');

    this.elChallengeModal = document.getElementById('challengeModal');
    this.elChallengeSub = document.getElementById('challengeFriendLabel');
    this.elChallengeMapsList = document.getElementById('challengeMapsList');
    this.elCloseChallenge = document.getElementById('btnCloseChallenge');

    this.elDockTabs = document.querySelectorAll('.dock-tab');
    this.elDockLangTag = document.getElementById('dockLangCode');
    this.elDockList = document.getElementById('globalChatList');
    this.elDockForm = document.getElementById('globalChatForm');
    this.elDockInput = document.getElementById('globalChatInput');
    this.elReplyBanner = document.getElementById('globalReplyBanner');
    this.elReplyText = document.getElementById('globalReplyText');
    this.elCancelReply = document.getElementById('btnCancelReply');

    this.elCtxMenu = document.getElementById('chatContextMenu');
    this.elCtxTarget = document.getElementById('ctxTargetUser');
    this.elCtxAddFriend = document.getElementById('ctxAddFriend');
    this.elCtxInviteGame = document.getElementById('ctxInviteGame');
    this.elCtxReplyMsg = document.getElementById('ctxReplyMsg');
    this.ctxTargetInfo = null;
  }

  bindEvents() {
    this.elBrandTrigger.addEventListener('click', () => {
      const last = getLastPlayedMap();
      this.onLaunchLastMap(last || OFFICIAL_MAP_CONFIG);
    });

    // Profile dropdown click + hover support
    this.elProfileTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      this.elProfileMenu.classList.toggle('hidden');
      this.renderHistoryUI();
    });
    document.addEventListener('click', (e) => {
      if (!this.elProfileWrap.contains(e.target)) {
        this.elProfileMenu.classList.add('hidden');
      }
    });

    this.elProfileNickEdit.addEventListener('input', () => {
      this.profile.name = this.elProfileNickEdit.value.trim().slice(0, 18) || 'Рыцарь';
      saveJson(PROFILE_KEY, this.profile);
      this.renderProfileUI();
    });

    this.elProfileAvatar.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = AVATAR_COLORS.indexOf(this.profile.color);
      this.profile.color = AVATAR_COLORS[(idx + 1) % AVATAR_COLORS.length];
      saveJson(PROFILE_KEY, this.profile);
      this.renderProfileUI();
    });

    this.elProfileSubFriends.addEventListener('click', () => {
      this.activeProfileSubtab = 'friends';
      this.elProfileSubFriends.classList.add('active');
      this.elProfileSubHistory.classList.remove('active');
      this.elProfileFriendsPane.classList.remove('hidden');
      this.elProfileHistoryPane.classList.add('hidden');
    });

    this.elProfileSubHistory.addEventListener('click', () => {
      this.activeProfileSubtab = 'history';
      this.elProfileSubHistory.classList.add('active');
      this.elProfileSubFriends.classList.remove('active');
      this.elProfileHistoryPane.classList.remove('hidden');
      this.elProfileFriendsPane.classList.add('hidden');
      this.renderHistoryUI();
    });

    this.elAddFriendForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = this.elAddFriendInput.value.trim().slice(0, 18);
      if (!name) return;
      this.addFriend(name);
      this.elAddFriendInput.value = '';
    });

    // Language switcher
    this.elLangBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.getAttribute('data-lang');
        if (!['en', 'ru', 'uk'].includes(nextLang)) return;
        this.lang = nextLang;
        localStorage.setItem(LANG_KEY, nextLang);
        this.applyLanguage();
        this.fetchSocialState();
      });
    });

    // News & Polls bell
    this.elBellBtn.addEventListener('click', () => {
      this.elNewsModal.classList.remove('hidden');
      const ids = this.polls.map((p) => p.id);
      this.seenPolls = Array.from(new Set([...this.seenPolls, ...ids]));
      saveJson(POLL_SEEN_KEY, this.seenPolls);
      this.updateBellBadge();
      this.renderPollsUI();
    });
    this.elCloseNews.addEventListener('click', () => {
      this.elNewsModal.classList.add('hidden');
    });
    this.elNewsModal.addEventListener('click', (e) => {
      if (e.target === this.elNewsModal) {
        this.elNewsModal.classList.add('hidden');
      }
    });

    this.elCloseChallenge.addEventListener('click', () => {
      this.elChallengeModal.classList.add('hidden');
    });
    this.elChallengeModal.addEventListener('click', (e) => {
      if (e.target === this.elChallengeModal) {
        this.elChallengeModal.classList.add('hidden');
      }
    });

    // Global Chat Dock tabs & send
    this.elDockTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        this.activeChatTab = tab.getAttribute('data-chat-tab');
        this.elDockTabs.forEach((t) =>
          t.classList.toggle('active', t.getAttribute('data-chat-tab') === this.activeChatTab)
        );
        this.renderDockChat();
      });
    });

    this.elCancelReply.addEventListener('click', () => {
      this.replyTarget = null;
      this.elReplyBanner.classList.add('hidden');
    });

    this.elDockForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = this.elDockInput.value.trim();
      if (!text) return;
      this.elDockInput.value = '';
      this.sendGlobalOrFriendMessage(text);
    });

    // Global delegated right-click on any chat message (.chat-msg)
    document.addEventListener('contextmenu', (e) => {
      const msgEl = e.target.closest('.chat-msg');
      if (!msgEl || !msgEl.dataset.authorName) return;
      e.preventDefault();
      this.openChatContextMenu(e.clientX, e.clientY, {
        name: msgEl.dataset.authorName,
        color: msgEl.dataset.authorColor || '#eab308',
      });
    });

    document.addEventListener('click', (e) => {
      if (this.elCtxMenu && !this.elCtxMenu.contains(e.target)) {
        this.closeChatContextMenu();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeChatContextMenu();
    });

    this.elCtxAddFriend.addEventListener('click', () => {
      if (!this.ctxTargetInfo) return;
      const exists = this.friends.some(
        (f) => f.name.toLowerCase() === this.ctxTargetInfo.name.toLowerCase()
      );
      if (!exists) {
        this.addFriend(this.ctxTargetInfo.name, this.ctxTargetInfo.color);
      }
      this.closeChatContextMenu();
    });

    this.elCtxInviteGame.addEventListener('click', () => {
      if (!this.ctxTargetInfo) return;
      const target = {
        id: `ctx_${Date.now()}`,
        name: this.ctxTargetInfo.name,
        color: this.ctxTargetInfo.color,
      };
      this.closeChatContextMenu();
      this.openChallengeMapPicker(target);
    });

    this.elCtxReplyMsg.addEventListener('click', () => {
      if (!this.ctxTargetInfo) return;
      const name = this.ctxTargetInfo.name;
      this.closeChatContextMenu();
      this.openFriendReply(name);
    });
  }

  openChatContextMenu(clientX, clientY, target) {
    this.ctxTargetInfo = target;
    this.elCtxTarget.textContent = target.name;
    const isFriend = this.friends.some(
      (f) => f.name.toLowerCase() === target.name.toLowerCase()
    );
    this.elCtxAddFriend.textContent = isFriend
      ? this.t('ctxAlreadyFriend')
      : this.t('ctxAddFriend');
    this.elCtxAddFriend.disabled = isFriend;
    this.elCtxInviteGame.textContent = this.t('ctxInviteGame');
    this.elCtxReplyMsg.textContent = this.t('ctxReplyMsg');

    this.elCtxMenu.classList.remove('hidden');
    const rect = this.elCtxMenu.getBoundingClientRect();
    const left = Math.min(clientX, window.innerWidth - rect.width - 10);
    const top = Math.min(clientY, window.innerHeight - rect.height - 10);
    this.elCtxMenu.style.left = `${Math.max(8, left)}px`;
    this.elCtxMenu.style.top = `${Math.max(8, top)}px`;
  }

  closeChatContextMenu() {
    this.elCtxMenu?.classList.add('hidden');
    this.ctxTargetInfo = null;
  }

  applyLanguage() {
    this.elLangBtns.forEach((b) =>
      b.classList.toggle('active', b.getAttribute('data-lang') === this.lang)
    );
    this.elDockLangTag.textContent = this.lang.toUpperCase();

    const mapText = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.textContent = this.t(key);
    };

    mapText('btnHome', 'btnHome');
    mapText('btnRules', 'btnRules');
    const musicOff = document.getElementById('btnMusic')?.dataset.off === '1';
    mapText('btnMusic', musicOff ? 'btnMusicOff' : 'btnMusicOn');
    mapText('btnNewGame', 'btnNewGame');
    mapText('officialCardTitleText', 'officialTitle');
    mapText('officialCardSubText', 'officialSub');
    mapText('winterCardTitleText', 'winterTitle');
    mapText('winterCardSubText', 'winterSub');
    mapText('createCardTooltipText', 'createMapLabel');
    mapText('musicSpeedLabel', 'volSpeedWord');
    mapText('myMapsHeadingText', 'myMapsTitle');
    mapText('importFileLabelText', 'importFile');
    mapText('homeHeroBadgeText', 'heroBadge');
    mapText('officialBadgeText', 'officialBadge');
    mapText('winterBadgeText', 'winterBadge');
    mapText('publicRoomsHeadingText', 'publicRoomsTitle');
    mapText('btnRefreshPublicRooms', 'refreshRooms');
    mapText('onlinePublicCheckLabel', 'publicCheckLabel');
    mapText('siteFooterText', 'footerText');
    mapText('dockTabWorld', 'tabWorld');
    mapText('dockTabFriends', 'tabFriends');
    mapText('globalChatTitleText', 'chatTitle');
    mapText('profTabFriends', 'profileFriends');
    mapText('profTabHistory', 'profileHistory');
    mapText('btnAddFriendSubmit', 'addFriendBtn');
    mapText('newsModalTitle', 'newsTitle');
    mapText('newsModalHint', 'newsHint');
    mapText('challengeModalTitle', 'inviteMapTitle');

    this.elDockInput.placeholder = this.t('chatPlaceholder');
    this.elAddFriendInput.placeholder = this.t('addFriendPlaceholder');

    this.renderLastPlayedHeader();
    this.renderFriendsUI();
    this.renderHistoryUI();
    this.renderPollsUI();
    this.renderDockChat();
  }

  renderLastPlayedHeader() {
    const last = getLastPlayedMap();
    if (!last) {
      this.elBrandTitle.textContent = this.t('officialTitle');
      this.elBrandSub.textContent = this.t('defaultSubtitle');
      return;
    }
    this.elBrandTitle.textContent = last.name;
    this.elBrandSub.textContent = `${this.t('lastPlayedPrefix')} · ${last.finishIndex} ${this.t('movesWord')}`;
  }

  renderProfileUI() {
    const name = this.profile.name || 'Рыцарь';
    this.elProfileName.textContent = name;
    this.elProfileNickEdit.value = name;
    this.elProfileAvatar.style.background = this.profile.color || '#eab308';
    this.elProfileAvatar.textContent = name.charAt(0).toUpperCase();
  }

  addFriend(name, customColor = null) {
    const color = customColor || AVATAR_COLORS[this.friends.length % AVATAR_COLORS.length];
    const friend = {
      id: `fr_${Date.now()}`,
      name,
      color,
      addedAt: Date.now(),
    };
    this.friends.unshift(friend); // newest added at top
    saveJson(FRIENDS_KEY, this.friends);

    // Seed an incoming greeting so user can immediately test "Ответить"
    this.friendMessages.push({
      id: `fm_${Date.now()}`,
      friendId: friend.id,
      name: friend.name,
      color: friend.color,
      isIncoming: true,
      text: `Привет, ${this.profile.name}! Сыграем раунд?`,
      ts: Math.floor(Date.now() / 1000),
    });
    saveJson(FRIEND_CHAT_KEY, this.friendMessages.slice(-60));

    this.renderFriendsUI();
    this.renderDockChat();
  }

  renderFriendsUI() {
    this.elFriendsList.innerHTML = '';
    const sorted = [...this.friends].sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
    if (sorted.length === 0) {
      const li = document.createElement('li');
      li.className = 'prof-empty';
      li.textContent = this.t('noFriends');
      this.elFriendsList.appendChild(li);
      return;
    }

    sorted.forEach((f) => {
      const li = document.createElement('li');
      li.className = 'friend-item';

      const info = document.createElement('div');
      info.className = 'friend-info';
      info.innerHTML = `<span class="mini-dot" style="background:${f.color}"></span><span></span>`;
      info.querySelector('span:last-child').textContent = f.name;

      const actions = document.createElement('div');
      actions.className = 'friend-hover-actions';

      const btnChat = document.createElement('button');
      btnChat.type = 'button';
      btnChat.className = 'btn btn-secondary btn-xs';
      btnChat.textContent = this.t('friendChatAction');
      btnChat.addEventListener('click', () => {
        this.openFriendReply(f.name);
        this.elProfileMenu.classList.add('hidden');
      });

      const btnInvite = document.createElement('button');
      btnInvite.type = 'button';
      btnInvite.className = 'btn btn-primary btn-xs';
      btnInvite.textContent = this.t('friendInviteAction');
      btnInvite.addEventListener('click', () => {
        this.openChallengeMapPicker(f);
        this.elProfileMenu.classList.add('hidden');
      });

      actions.append(btnChat, btnInvite);
      li.append(info, actions);
      this.elFriendsList.appendChild(li);
    });
  }

  renderHistoryUI() {
    const history = loadJson(HISTORY_KEY, []);
    this.elHistoryList.innerHTML = '';
    if (history.length === 0) {
      const li = document.createElement('li');
      li.className = 'prof-empty';
      li.textContent = this.t('noHistory');
      this.elHistoryList.appendChild(li);
      return;
    }

    history.slice(0, 10).forEach((h) => {
      const li = document.createElement('li');
      li.className = 'history-item';
      const d = new Date(h.ts);
      const timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      li.innerHTML = `
        <div class="history-top"><strong></strong><span>${timeStr}</span></div>
        <div class="history-sub"></div>
      `;
      li.querySelector('strong').textContent = h.mapName;
      li.querySelector('.history-sub').textContent = `${h.mode === 'online' ? 'Онлайн' : 'Локально'} · ${h.result}`;
      this.elHistoryList.appendChild(li);
    });
  }

  openFriendReply(friendName) {
    this.activeChatTab = 'friends';
    this.elDockTabs.forEach((t) =>
      t.classList.toggle('active', t.getAttribute('data-chat-tab') === 'friends')
    );
    this.replyTarget = friendName;
    this.elReplyText.textContent = `${this.t('replyingTo')} @${friendName}`;
    this.elReplyBanner.classList.remove('hidden');
    this.renderDockChat();
    this.elDockInput.focus();
  }

  openChallengeMapPicker(friend) {
    this.challengeTargetFriend = friend;
    this.elChallengeSub.textContent = `${this.t('inviteMapSub')} ${friend.name}`;
    this.elChallengeMapsList.innerHTML = '';

    const allMaps = [
      OFFICIAL_MAP_CONFIG,
      WINTER_PASTURE_MAP_CONFIG,
      ...(this.getSavedMaps?.() || []),
    ];
    allMaps.forEach((m) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'challenge-map-choice';
      const moves = getFinishIndex(m);
      btn.innerHTML = `<strong></strong><span>${moves} ${this.t('movesWord')}</span>`;
      btn.querySelector('strong').textContent = m.name;
      btn.addEventListener('click', () => {
        this.elChallengeModal.classList.add('hidden');
        this.onChallengeFriend(friend, m);
      });
      this.elChallengeMapsList.appendChild(btn);
    });

    this.elChallengeModal.classList.remove('hidden');
  }

  async fetchSocialState() {
    try {
      const res = await fetch(`/api/social?lang=${encodeURIComponent(this.lang)}`);
      if (!res.ok) return;
      const data = await res.json();
      this.worldMessages = data.world || [];
      this.langMessages = data.langChannel || [];
      this.polls = data.polls || [];
      this.updateBellBadge();
      this.renderDockChat();
      if (!this.elNewsModal.classList.contains('hidden')) {
        this.renderPollsUI();
      }
    } catch {}
  }

  updateBellBadge() {
    const unseenCount = this.polls.filter((p) => !this.seenPolls.includes(p.id)).length;
    this.elBellBadge.textContent = String(unseenCount);
    this.elBellBadge.classList.toggle('hidden', unseenCount === 0);
  }

  renderPollsUI() {
    if (!this.elPollsContainer) return;
    this.elPollsContainer.innerHTML = '';
    this.polls.forEach((poll) => {
      const isExpanded = this.expandedPollId === poll.id;
      const myVote = this.pollVotes[poll.id] || null;
      const total = poll.likes + poll.dislikes;
      const likePct = total > 0 ? Math.round((poll.likes / total) * 100) : 50;

      const card = document.createElement('div');
      card.className = `poll-card ${isExpanded ? 'expanded' : ''}`;

      const head = document.createElement('button');
      head.type = 'button';
      head.className = 'poll-header-btn';
      head.innerHTML = `
        <span class="poll-title"></span>
        <span class="poll-date">${poll.date}</span>
      `;
      head.querySelector('.poll-title').textContent =
        poll.title?.[this.lang] || poll.title?.ru || '';
      head.addEventListener('click', () => {
        this.expandedPollId = isExpanded ? null : poll.id;
        this.renderPollsUI();
      });

      const body = document.createElement('div');
      body.className = 'poll-body';
      body.textContent = poll.body?.[this.lang] || poll.body?.ru || '';

      card.append(head, body);

      if (isExpanded) {
        const voteBar = document.createElement('div');
        voteBar.className = 'poll-vote-section';

        const meter = document.createElement('div');
        meter.className = 'poll-meter';
        meter.innerHTML = `<div class="poll-meter-fill" style="width:${likePct}%"></div>`;

        const btns = document.createElement('div');
        btns.className = 'poll-vote-buttons';

        // Left: Red Dislike
        const btnDislike = document.createElement('button');
        btnDislike.type = 'button';
        btnDislike.className = `btn-vote btn-dislike ${myVote === 'dislike' ? 'selected' : ''}`;
        btnDislike.textContent = `👎 ${this.t('dislikeLabel')} (${poll.dislikes})`;
        btnDislike.addEventListener('click', () => this.votePoll(poll.id, 'dislike'));

        // Right: Green Like
        const btnLike = document.createElement('button');
        btnLike.type = 'button';
        btnLike.className = `btn-vote btn-like ${myVote === 'like' ? 'selected' : ''}`;
        btnLike.textContent = `👍 ${this.t('likeLabel')} (${poll.likes})`;
        btnLike.addEventListener('click', () => this.votePoll(poll.id, 'like'));

        btns.append(btnDislike, btnLike);
        voteBar.append(meter, btns);
        card.appendChild(voteBar);
      }

      this.elPollsContainer.appendChild(card);
    });
  }

  async votePoll(pollId, vote) {
    const prevVote = this.pollVotes[pollId] || null;
    try {
      const res = await fetch(`/api/polls/${encodeURIComponent(pollId)}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vote, prevVote }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.appliedVote) {
        this.pollVotes[pollId] = data.appliedVote;
      } else {
        delete this.pollVotes[pollId];
      }
      saveJson(POLL_VOTES_KEY, this.pollVotes);
      this.polls = data.polls || this.polls;
      this.renderPollsUI();
    } catch {}
  }

  async sendGlobalOrFriendMessage(text) {
    if (this.activeChatTab === 'friends') {
      const payloadText = this.replyTarget ? `@${this.replyTarget}: ${text}` : text;
      this.friendMessages.push({
        id: `fm_${Date.now()}`,
        name: this.profile.name || 'Рыцарь',
        color: this.profile.color || '#eab308',
        replyTo: this.replyTarget,
        isIncoming: false,
        text: payloadText,
        ts: Math.floor(Date.now() / 1000),
      });
      saveJson(FRIEND_CHAT_KEY, this.friendMessages.slice(-60));
      this.replyTarget = null;
      this.elReplyBanner.classList.add('hidden');
      this.renderDockChat();
      return;
    }

    const channel = this.activeChatTab === 'lang' ? `lang:${this.lang}` : 'world';
    try {
      const res = await fetch('/api/global-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel,
          name: this.profile.name || 'Рыцарь',
          color: this.profile.color || '#eab308',
          text,
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (channel === 'world') {
        this.worldMessages = data.messages || [];
      } else {
        this.langMessages = data.messages || [];
      }
      this.renderDockChat();
    } catch {}
  }

  renderDockChat() {
    if (!this.elDockList) return;
    let list = this.worldMessages;
    let emptyKey = 'emptyChatWorld';

    if (this.activeChatTab === 'lang') {
      list = this.langMessages;
      emptyKey = 'emptyChatLang';
    } else if (this.activeChatTab === 'friends') {
      list = this.friendMessages;
      emptyKey = 'emptyChatFriends';
    }

    this.elDockList.innerHTML = '';
    if (!list || list.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'chat-empty';
      empty.textContent = this.t(emptyKey);
      this.elDockList.appendChild(empty);
      return;
    }

    list.forEach((m) => {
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

      const rightHead = document.createElement('span');
      rightHead.className = 'chat-head-right';
      const d = new Date((m.ts || Date.now() / 1000) * 1000);
      const timeSpan = document.createElement('span');
      timeSpan.className = 'chat-time';
      timeSpan.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      rightHead.appendChild(timeSpan);

      if (this.activeChatTab === 'friends') {
        const replyBtn = document.createElement('button');
        replyBtn.type = 'button';
        replyBtn.className = 'btn-reply-inline';
        replyBtn.textContent = this.t('replyBtn');
        replyBtn.addEventListener('click', () => this.openFriendReply(m.name));
        rightHead.appendChild(replyBtn);
      }

      head.append(author, rightHead);

      const textEl = document.createElement('div');
      textEl.className = 'chat-text';
      textEl.textContent = m.text;

      li.append(head, textEl);
      this.elDockList.appendChild(li);
    });

    this.elDockList.scrollTop = this.elDockList.scrollHeight;
  }
}
