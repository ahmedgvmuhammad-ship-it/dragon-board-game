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
    114: {"type": "red", "delta": -10, "target": 104, "title": "Пламя Древнего Дракона"},
    61: {"type": "cyan", "delta": 0, "extraTurn": True, "title": "Часы Феи Времени (2× Ход)"},
    46: {"type": "black", "delta": 0, "skipTurn": True, "title": "Паутина Теневого Паука"},
    83: {"type": "black", "delta": 0, "skipTurn": True, "title": "Взгляд Каменной Горгульи"},
}

ROOMS = {}
ROOMS_LOCK = threading.Lock()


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

    from_index = player["index"]
    landed_index = min(FINISH_INDEX, from_index + total_roll)
    final_index = landed_index
    extra_turn = False
    won = landed_index >= FINISH_INDEX
    special_info = None

    if not won and landed_index in SPECIAL_TILES:
        sp = SPECIAL_TILES[landed_index]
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

        if len(parts) == 3 and parts[0] == "api" and parts[1] == "rooms":
            code = parts[2].upper()
            with ROOMS_LOCK:
                room = ROOMS.get(code)
                if not room:
                    return self.send_json(HTTPStatus.NOT_FOUND, {"error": "Комната не найдена"})
                return self.send_json(HTTPStatus.OK, {"room": public_room_view(room)})

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        parts = [p for p in parsed.path.split("/") if p]
        body = self.read_json_body()

        # POST /api/rooms -> create room
        if parts == ["api", "rooms"]:
            with ROOMS_LOCK:
                cleanup_old_rooms()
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
