#!/usr/bin/env python3
"""
Multiplayer HTTP server + static file host for 'Хроники Дракона'.
Uses only Python standard library (zero external dependencies).
"""

import json
import mimetypes
import os
import random
import secrets
import string
import threading
import time
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT_DIR = Path(__file__).resolve().parent
PORT = int(os.environ.get("PORT", "8765"))

FINISH_INDEX = 121
MAX_PLAYERS = 4
ALLOWED_THEMES = {"meadow", "volcano", "frost", "forest"}
MAX_CUSTOM_MAP_BYTES = 65536

HERO_COLORS = ["#eab308", "#8b5cf6", "#10b981", "#f43f5e"]
DEFAULT_NAMES = ["Рыцарь", "Драконий Маг", "Эльф-Следопыт", "Алый Паладин"]

# Must match src/boardData.js SPECIAL_TILES identically
SPECIAL_TILES = {
    11: {"type": "green", "delta": 6, "target": 17, "title": "Попутный ветер Грифона"},
    30: {"type": "green", "delta": 4, "target": 34, "title": "Тропа Единорога"},
    72: {"type": "green", "delta": 8, "target": 80, "title": "Эльфийский портал"},
    88: {"type": "green", "delta": 4, "target": 92, "title": "Крылья Феникса"},
    27: {"type": "red", "delta": -4, "target": 23, "title": "Дыхание Ледяной Виверны"},
    53: {"type": "red", "delta": -5, "target": 48, "title": "Засада Трёхглавой Гидры"},
    114: {"type": "red", "delta": -7, "target": 107, "title": "Пламя Древнего Дракона"},
    61: {"type": "cyan", "delta": 0, "extraTurn": True, "title": "Часы Феи Времени (2× Ход)"},
    46: {"type": "black", "delta": 0, "skipTurn": True, "title": "Паутина Теневого Паука"},
    83: {"type": "black", "delta": 0, "skipTurn": True, "title": "Взгляд Каменной Горгульи"},
}

WINTER_PASTURE_SPECIAL_TILES = {
    11: {"type": "green", "delta": 6, "target": 17, "creature": "unicorn", "title": "Снежный Единорог"},
    28: {"type": "red", "delta": -4, "target": 24, "creature": "wyvern", "title": "Метель Ледяной Виверны"},
    39: {"type": "black", "delta": 0, "skipTurn": True, "creature": "spider", "title": "Ледяная паутина"},
    49: {"type": "green", "delta": 6, "target": 55, "creature": "griffin", "title": "Крылья Северного Грифона"},
    59: {"type": "cyan", "delta": 0, "extraTurn": True, "creature": "fairy", "title": "Зимняя Фея Времени (2× Ход)"},
    70: {"type": "red", "delta": -6, "target": 64, "creature": "hydra", "title": "Ледяная Гидра"},
    79: {"type": "green", "delta": 5, "target": 84, "creature": "elf", "title": "Морозный портал"},
    88: {"type": "black", "delta": 0, "skipTurn": True, "creature": "gargoyle", "title": "Ледяная Горгулья"},
    96: {"type": "red", "delta": -7, "target": 89, "creature": "dragon", "title": "Огонь на Зимнем пастбище"},
}

OFFICIAL_MAP_PRESETS = {
    "official": (SPECIAL_TILES, FINISH_INDEX, "Хроники Дракона"),
    "winter_pasture": (WINTER_PASTURE_SPECIAL_TILES, 101, "Зимнее пастбище"),
}

ROOMS = {}
ROOMS_LOCK = threading.Lock()

SOCIAL_LOCK = threading.Lock()
GLOBAL_CHAT_SEQ = 0
GLOBAL_CHAT = {
    "world": [],
    "lang:en": [],
    "lang:ru": [],
    "lang:uk": [],
}

NEWS_POLLS = [
    {
        "id": "poll_dungeons",
        "date": "2026-12-16",
        "likes": 14,
        "dislikes": 2,
        "title": {
            "ru": "Обновление: Новая карта «Подземелье Гоблинов»",
            "en": "Update Poll: «Goblin Dungeon» Map",
            "uk": "Оновлення: Нова мапа «Підземелля Гоблінів»",
        },
        "body": {
            "ru": "Добавить официальную карту с ловушками, телепортами и боссом в центре?",
            "en": "Add a new official map with traps, portals, and a dungeon boss in the center?",
            "uk": "Додати нову офіційну мапу з пастками, порталами та босом у центрі?",
        },
    },
    {
        "id": "poll_profiles",
        "date": "2026-12-16",
        "likes": 19,
        "dislikes": 1,
        "title": {
            "ru": "Опрос: Профили, аккаунты и система друзей",
            "en": "Poll: Player Accounts & Friend System",
            "uk": "Опитування: Профілі гравців і система друзів",
        },
        "body": {
            "ru": "Стоит ли делать полноценную регистрацию профилей с общим списком друзей?",
            "en": "Should we add full account registration with a persistent online friends list?",
            "uk": "Чи варто робити повноцінну реєстрацію профілів зі списком друзів?",
        },
    },
    {
        "id": "poll_cards",
        "date": "2026-12-16",
        "likes": 8,
        "dislikes": 5,
        "title": {
            "ru": "Механика: Карточки заклинаний (щит от дракона)",
            "en": "Feature: Spell Cards (Dragon Shield)",
            "uk": "Механіка: Картки заклять (щит від дракона)",
        },
        "body": {
            "ru": "Добавить редкие карты-бонусы, защищающие от красных клеток и пропуска хода?",
            "en": "Add rare spell cards that block red dragon setbacks or skip-turn traps?",
            "uk": "Додати рідкісні картки-бонуси, що захищають від червоних клітин і пропуску ходу?",
        },
    },
]


def make_room_code():
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    for _ in range(50):
        code = "".join(random.choice(alphabet) for _ in range(6))
        if code not in ROOMS:
            return code
    return secrets.token_hex(3).upper()


def cleanup_old_rooms():
    now = time.time()
    stale = [k for k, v in ROOMS.items() if now - v["updatedAt"] > 6 * 3600]
    for k in stale:
        ROOMS.pop(k, None)


def sanitize_custom_map(raw):
    """Validate and normalize a user-created map so it stays lightweight and safe."""
    if not isinstance(raw, dict):
        return None
    if len(json.dumps(raw, ensure_ascii=False).encode("utf-8")) > MAX_CUSTOM_MAP_BYTES:
        raise ValueError("Файл карты слишком большой (лимит 64 КБ)")

    total_tiles = int(raw.get("totalTiles", 80))
    total_tiles = max(20, min(200, total_tiles))

    raw_wps = raw.get("waypoints")
    if not isinstance(raw_wps, list) or len(raw_wps) < 2:
        raise ValueError("На карте должно быть минимум 2 точки маршрута")
    waypoints = []
    for pt in raw_wps[:60]:
        if not isinstance(pt, dict):
            continue
        x = max(50, min(1550, int(round(float(pt.get("x", 800))))))
        y = max(70, min(900, int(round(float(pt.get("y", 480))))))
        waypoints.append({"x": x, "y": y})
    if len(waypoints) < 2:
        raise ValueError("Некорректные точки маршрута")

    theme = str(raw.get("theme", "meadow"))
    if theme not in ALLOWED_THEMES:
        theme = "meadow"

    name = str(raw.get("name") or "Своя карта").strip()[:32] or "Своя карта"

    clean_specials = {}
    raw_specials = raw.get("specialTiles") or {}
    if isinstance(raw_specials, dict):
        for k, v in raw_specials.items():
            try:
                idx = int(k)
            except (TypeError, ValueError):
                continue
            if idx < 1 or idx > total_tiles or not isinstance(v, dict):
                continue
            t = v.get("type")
            if t == "green":
                delta = max(1, min(total_tiles - idx, abs(int(v.get("delta", 3)))))
                clean_specials[idx] = {
                    "type": "green",
                    "delta": delta,
                    "target": idx + delta,
                    "creature": str(v.get("creature", "griffin")),
                    "arrowDir": str(v.get("arrowDir", "right")),
                    "title": f"Бонус (+{delta})",
                }
            elif t == "red":
                mag = max(1, min(idx - 1, abs(int(v.get("delta", 4)))))
                clean_specials[idx] = {
                    "type": "red",
                    "delta": -mag,
                    "target": idx - mag,
                    "creature": str(v.get("creature", "dragon")),
                    "arrowDir": str(v.get("arrowDir", "left")),
                    "title": f"Опасность (-{mag})",
                }
            elif t == "cyan":
                clean_specials[idx] = {
                    "type": "cyan",
                    "delta": 0,
                    "extraTurn": True,
                    "creature": "fairy",
                    "title": "Фея Времени (2× Ход)",
                }
            elif t == "black":
                creature = "gargoyle" if v.get("creature") == "gargoyle" else "spider"
                clean_specials[idx] = {
                    "type": "black",
                    "delta": 0,
                    "skipTurn": True,
                    "creature": creature,
                    "title": "Ловушка (Пропуск хода)",
                }

    client_map = {
        "version": 1,
        "id": str(raw.get("id") or "custom"),
        "name": name,
        "theme": theme,
        "totalTiles": total_tiles,
        "waypoints": waypoints,
        "specialTiles": {str(k): val for k, val in clean_specials.items()},
    }
    return client_map, clean_specials, total_tiles + 1


def public_room_view(room):
    return {
        "code": room["code"],
        "phase": room["phase"],
        "diceCount": room["diceCount"],
        "hostId": room["hostId"],
        "activePlayerIndex": room["activePlayerIndex"],
        "round": room["round"],
        "winnerId": room["winnerId"],
        "seq": room["seq"],
        "finishIndex": room["finishIndex"],
        "mapId": room.get("mapId", "official"),
        "mapName": room.get("mapName", "Хроники Дракона"),
        "isPublic": room.get("isPublic", False),
        "customMap": room["customMap"],
        "players": [
            {
                "id": p["id"],
                "name": p["name"],
                "color": p["color"],
                "isBot": p["isBot"],
                "index": p["index"],
                "skipNextTurn": p["skipNextTurn"],
                "turnsTaken": p["turnsTaken"],
                "boostsHit": p["boostsHit"],
                "trapsHit": p["trapsHit"],
            }
            for p in room["players"]
        ],
        "events": room["events"][-25:],
        "chat": room["chat"][-60:],
    }


def apply_turn(room, player):
    """Execute one authoritative turn for `player` and append event to room."""
    room["seq"] += 1
    room["updatedAt"] = time.time()

    if player["skipNextTurn"]:
        player["skipNextTurn"] = False
        event = {
            "seq": room["seq"],
            "playerId": player["id"],
            "skipped": True,
            "dice": [],
            "totalRoll": 0,
            "fromIndex": player["index"],
            "landedIndex": player["index"],
            "special": None,
            "finalIndex": player["index"],
            "extraTurn": False,
            "won": False,
        }
        advance_turn(room)
        room["events"].append(event)
        return event

    dice = [random.randint(1, 6) for _ in range(room["diceCount"])]
    total_roll = sum(dice)
    player["turnsTaken"] += 1

    finish_index = room["finishIndex"]
    special_tiles = room["specialTiles"]

    from_index = player["index"]
    landed_index = min(finish_index, from_index + total_roll)
    final_index = landed_index
    extra_turn = False
    won = landed_index >= finish_index
    special_info = None

    if not won and landed_index in special_tiles:
        sp = special_tiles[landed_index]
        special_info = dict(sp)
        if sp["type"] == "green":
            player["boostsHit"] += 1
            final_index = sp["target"]
        elif sp["type"] == "red":
            player["trapsHit"] += 1
            final_index = sp["target"]
        elif sp["type"] == "cyan":
            extra_turn = True
        elif sp["type"] == "black":
            player["skipNextTurn"] = True

    player["index"] = final_index

    if won:
        room["phase"] = "finished"
        room["winnerId"] = player["id"]
    elif not extra_turn:
        advance_turn(room)

    event = {
        "seq": room["seq"],
        "playerId": player["id"],
        "skipped": False,
        "dice": dice,
        "totalRoll": total_roll,
        "fromIndex": from_index,
        "landedIndex": landed_index,
        "special": special_info,
        "finalIndex": final_index,
        "extraTurn": extra_turn,
        "won": won,
        "nextActivePlayerIndex": room["activePlayerIndex"],
        "round": room["round"],
    }
    room["events"].append(event)
    return event


def advance_turn(room):
    next_idx = (room["activePlayerIndex"] + 1) % len(room["players"])
    if next_idx == 0:
        room["round"] += 1
    room["activePlayerIndex"] = next_idx


class GameRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def end_headers(self):
        # Prevent stale caching for JS modules during gameplay updates
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format, *args):
        # Quiet normal polling logs, only print non-200 or startup
        pass

    def send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self):
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0 or length > 65536:
            return {}
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8"))
        except Exception:
            return {}

    def do_GET(self):
        parsed = urlparse(self.path)
        parts = [p for p in parsed.path.split("/") if p]

        if parts == ["api", "public-rooms"]:
            with ROOMS_LOCK:
                cleanup_old_rooms()
                open_list = []
                for r in ROOMS.values():
                    if r.get("isPublic") and r["phase"] == "lobby" and len(r["players"]) < MAX_PLAYERS:
                        open_list.append(
                            {
                                "code": r["code"],
                                "mapId": r.get("mapId", "official"),
                                "mapName": r.get("mapName", "Хроники Дракона"),
                                "diceCount": r["diceCount"],
                                "playerCount": len(r["players"]),
                                "maxPlayers": MAX_PLAYERS,
                                "hostName": r["players"][0]["name"] if r["players"] else "Хост",
                            }
                        )
                open_list.sort(key=lambda item: item["code"])
                return self.send_json(HTTPStatus.OK, {"rooms": open_list[:20]})

        if parts == ["api", "social"]:
            lang = "ru"
            if "lang=en" in parsed.query:
                lang = "en"
            elif "lang=uk" in parsed.query:
                lang = "uk"
            lang_channel = f"lang:{lang}"
            with SOCIAL_LOCK:
                return self.send_json(
                    HTTPStatus.OK,
                    {
                        "world": GLOBAL_CHAT["world"][-60:],
                        "langChannel": GLOBAL_CHAT[lang_channel][-60:],
                        "lang": lang,
                        "polls": [dict(p) for p in NEWS_POLLS],
                    },
                )

        if len(parts) == 3 and parts[0] == "api" and parts[1] == "rooms":
            code = parts[2].upper()
            with ROOMS_LOCK:
                room = ROOMS.get(code)
                if not room:
                    return self.send_json(HTTPStatus.NOT_FOUND, {"error": "Комната не найдена"})
                return self.send_json(HTTPStatus.OK, {"room": public_room_view(room)})

        return super().do_GET()

    def do_POST(self):
        global GLOBAL_CHAT_SEQ
        parsed = urlparse(self.path)
        parts = [p for p in parsed.path.split("/") if p]
        body = self.read_json_body()

        # POST /api/global-chat
        if parts == ["api", "global-chat"]:
            channel = str(body.get("channel") or "world")
            if channel not in GLOBAL_CHAT:
                return self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Неизвестный канал"})
            raw_text = str(body.get("text") or "").strip()
            text = " ".join(raw_text.splitlines())[:240]
            if not text:
                return self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Пустое сообщение"})
            name = str(body.get("name") or "Странник").strip()[:18] or "Странник"
            color = str(body.get("color") or "#eab308")[:16]
            with SOCIAL_LOCK:
                GLOBAL_CHAT_SEQ += 1
                msg = {
                    "id": GLOBAL_CHAT_SEQ,
                    "channel": channel,
                    "name": name,
                    "color": color,
                    "text": text,
                    "ts": int(time.time()),
                }
                GLOBAL_CHAT[channel].append(msg)
                if len(GLOBAL_CHAT[channel]) > 80:
                    GLOBAL_CHAT[channel] = GLOBAL_CHAT[channel][-80:]
                return self.send_json(
                    HTTPStatus.OK,
                    {"message": msg, "messages": GLOBAL_CHAT[channel][-60:]},
                )

        # POST /api/polls/<poll_id>/vote
        if len(parts) == 4 and parts[0] == "api" and parts[1] == "polls" and parts[3] == "vote":
            poll_id = parts[2]
            vote = body.get("vote")
            prev_vote = body.get("prevVote")
            if vote not in ("like", "dislike"):
                return self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid vote"})
            with SOCIAL_LOCK:
                poll = next((p for p in NEWS_POLLS if p["id"] == poll_id), None)
                if not poll:
                    return self.send_json(HTTPStatus.NOT_FOUND, {"error": "Опрос не найден"})
                if prev_vote == "like" and poll["likes"] > 0:
                    poll["likes"] -= 1
                elif prev_vote == "dislike" and poll["dislikes"] > 0:
                    poll["dislikes"] -= 1
                if vote != prev_vote:
                    if vote == "like":
                        poll["likes"] += 1
                    else:
                        poll["dislikes"] += 1
                    applied = vote
                else:
                    applied = None
                return self.send_json(
                    HTTPStatus.OK,
                    {"appliedVote": applied, "polls": [dict(p) for p in NEWS_POLLS]},
                )

        # POST /api/rooms -> create room
        if parts == ["api", "rooms"]:
            with ROOMS_LOCK:
                cleanup_old_rooms()
                custom_map_raw = body.get("customMap")
                requested_map_id = str(body.get("mapId") or "official")
                is_public = bool(body.get("isPublic", False))
                if custom_map_raw:
                    try:
                        custom_map, room_specials, finish_index = sanitize_custom_map(custom_map_raw)
                        map_id = custom_map["id"]
                        map_name = custom_map["name"]
                    except ValueError as err:
                        return self.send_json(HTTPStatus.BAD_REQUEST, {"error": str(err)})
                else:
                    if requested_map_id not in OFFICIAL_MAP_PRESETS:
                        requested_map_id = "official"
                    custom_map = None
                    map_id = requested_map_id
                    room_specials, finish_index, map_name = OFFICIAL_MAP_PRESETS[requested_map_id]

                code = make_room_code()
                dice_count = 1 if body.get("diceCount") == 1 else 2
                host_name = str(body.get("name") or DEFAULT_NAMES[0]).strip()[:18] or DEFAULT_NAMES[0]
                token = secrets.token_urlsafe(16)
                host_player = {
                    "id": 0,
                    "name": host_name,
                    "color": HERO_COLORS[0],
                    "isBot": False,
                    "token": token,
                    "index": 0,
                    "skipNextTurn": False,
                    "turnsTaken": 0,
                    "boostsHit": 0,
                    "trapsHit": 0,
                }
                room = {
                    "code": code,
                    "phase": "lobby",
                    "diceCount": dice_count,
                    "hostId": 0,
                    "players": [host_player],
                    "activePlayerIndex": 0,
                    "round": 1,
                    "winnerId": None,
                    "seq": 0,
                    "events": [],
                    "chat": [],
                    "chatSeq": 0,
                    "finishIndex": finish_index,
                    "specialTiles": room_specials,
                    "mapId": map_id,
                    "mapName": map_name,
                    "isPublic": is_public,
                    "customMap": custom_map,
                    "updatedAt": time.time(),
                }
                ROOMS[code] = room
                return self.send_json(
                    HTTPStatus.CREATED,
                    {
                        "roomCode": code,
                        "playerId": 0,
                        "playerToken": token,
                        "room": public_room_view(room),
                    },
                )

        # POST /api/rooms/<code>/<action>
        if len(parts) == 4 and parts[0] == "api" and parts[1] == "rooms":
            code = parts[2].upper()
            action = parts[3]

            with ROOMS_LOCK:
                room = ROOMS.get(code)
                if not room:
                    return self.send_json(HTTPStatus.NOT_FOUND, {"error": "Комната не найдена"})

                if action == "join":
                    token = body.get("token")
                    if token:
                        for p in room["players"]:
                            if p["token"] == token:
                                return self.send_json(
                                    HTTPStatus.OK,
                                    {
                                        "roomCode": code,
                                        "playerId": p["id"],
                                        "playerToken": token,
                                        "room": public_room_view(room),
                                    },
                                )

                    if room["phase"] != "lobby":
                        return self.send_json(HTTPStatus.CONFLICT, {"error": "Игра уже началась"})
                    if len(room["players"]) >= MAX_PLAYERS:
                        return self.send_json(HTTPStatus.CONFLICT, {"error": "В комнате уже 4 игрока"})

                    slot = len(room["players"])
                    name = str(body.get("name") or DEFAULT_NAMES[slot]).strip()[:18] or DEFAULT_NAMES[slot]
                    new_token = secrets.token_urlsafe(16)
                    player = {
                        "id": slot,
                        "name": name,
                        "color": HERO_COLORS[slot],
                        "isBot": False,
                        "token": new_token,
                        "index": 0,
                        "skipNextTurn": False,
                        "turnsTaken": 0,
                        "boostsHit": 0,
                        "trapsHit": 0,
                    }
                    room["players"].append(player)
                    room["updatedAt"] = time.time()
                    return self.send_json(
                        HTTPStatus.OK,
                        {
                            "roomCode": code,
                            "playerId": slot,
                            "playerToken": new_token,
                            "room": public_room_view(room),
                        },
                    )

                # All other actions require valid player token
                token = body.get("token")
                actor = next((p for p in room["players"] if p["token"] == token), None)
                if not actor:
                    return self.send_json(HTTPStatus.FORBIDDEN, {"error": "Нет доступа к комнате"})

                if action == "add-bot":
                    if actor["id"] != room["hostId"]:
                        return self.send_json(HTTPStatus.FORBIDDEN, {"error": "Только создатель может добавить бота"})
                    if room["phase"] != "lobby" or len(room["players"]) >= MAX_PLAYERS:
                        return self.send_json(HTTPStatus.CONFLICT, {"error": "Нельзя добавить бота"})
                    slot = len(room["players"])
                    bot = {
                        "id": slot,
                        "name": f"{DEFAULT_NAMES[slot]} (Бот)",
                        "color": HERO_COLORS[slot],
                        "isBot": True,
                        "token": f"bot-{secrets.token_hex(6)}",
                        "index": 0,
                        "skipNextTurn": False,
                        "turnsTaken": 0,
                        "boostsHit": 0,
                        "trapsHit": 0,
                    }
                    room["players"].append(bot)
                    room["updatedAt"] = time.time()
                    return self.send_json(HTTPStatus.OK, {"room": public_room_view(room)})

                if action == "start":
                    if actor["id"] != room["hostId"]:
                        return self.send_json(HTTPStatus.FORBIDDEN, {"error": "Только создатель запускает игру"})
                    if len(room["players"]) < 2:
                        return self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Нужно минимум 2 игрока (или добавьте бота)"})
                    room["phase"] = "playing"
                    room["activePlayerIndex"] = 0
                    room["round"] = 1
                    room["winnerId"] = None
                    room["seq"] = 0
                    room["events"] = []
                    for p in room["players"]:
                        p["index"] = 0
                        p["skipNextTurn"] = False
                        p["turnsTaken"] = 0
                        p["boostsHit"] = 0
                        p["trapsHit"] = 0
                    room["updatedAt"] = time.time()
                    return self.send_json(HTTPStatus.OK, {"room": public_room_view(room)})

                if action == "roll":
                    if room["phase"] != "playing":
                        return self.send_json(HTTPStatus.CONFLICT, {"error": "Игра сейчас не идёт"})
                    active = room["players"][room["activePlayerIndex"]]
                    if active["isBot"]:
                        if actor["id"] != room["hostId"]:
                            return self.send_json(HTTPStatus.FORBIDDEN, {"error": "Ход бота запускает хост"})
                    elif actor["id"] != active["id"]:
                        return self.send_json(HTTPStatus.FORBIDDEN, {"error": "Сейчас ход другого игрока"})

                    event = apply_turn(room, active)
                    return self.send_json(HTTPStatus.OK, {"event": event, "room": public_room_view(room)})

                if action == "chat":
                    raw_text = str(body.get("text") or "").strip()
                    text = " ".join(raw_text.splitlines())[:240]
                    if not text:
                        return self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Пустое сообщение"})
                    room["chatSeq"] += 1
                    msg = {
                        "id": room["chatSeq"],
                        "playerId": actor["id"],
                        "name": actor["name"],
                        "color": actor["color"],
                        "text": text,
                        "ts": int(time.time()),
                    }
                    room["chat"].append(msg)
                    if len(room["chat"]) > 100:
                        room["chat"] = room["chat"][-100:]
                    room["updatedAt"] = time.time()
                    return self.send_json(HTTPStatus.OK, {"message": msg, "room": public_room_view(room)})

                if action == "reset":
                    if actor["id"] != room["hostId"]:
                        return self.send_json(HTTPStatus.FORBIDDEN, {"error": "Только создатель может сбросить матч"})
                    room["phase"] = "lobby"
                    room["activePlayerIndex"] = 0
                    room["round"] = 1
                    room["winnerId"] = None
                    room["seq"] = 0
                    room["events"] = []
                    for p in room["players"]:
                        p["index"] = 0
                        p["skipNextTurn"] = False
                        p["turnsTaken"] = 0
                        p["boostsHit"] = 0
                        p["trapsHit"] = 0
                    room["updatedAt"] = time.time()
                    return self.send_json(HTTPStatus.OK, {"room": public_room_view(room)})

        return self.send_json(HTTPStatus.NOT_FOUND, {"error": "Неизвестный маршрут"})


if __name__ == "__main__":
    mimetypes.add_type("application/javascript", ".js")
    server = ThreadingHTTPServer(("0.0.0.0", PORT), GameRequestHandler)
    print(f"Хроники Дракона multiplayer server listening on http://0.0.0.0:{PORT}", flush=True)
    server.serve_forever()
