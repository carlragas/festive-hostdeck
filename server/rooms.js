import crypto from 'node:crypto';
import { getDb, GAME_MODES } from './store.js';

const rooms = new Map();

const AVATARS = ['🎅', '🤶', '⛄', '🦌', '🎄', '🎁', '⭐', '🔔', '🧝', '🍪', '❄️', '🕯️'];

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[crypto.randomInt(0, chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

export function createRoom({
  name,
  gameMode = 'buzzer-trivia',
  categoryId,
  jeopardySetId,
  playMode = 'both',
  hostAdmin,
}) {
  const db = getDb();
  const mode = GAME_MODES.find((m) => m.id === gameMode) || GAME_MODES[0];
  const category =
    db.categories.find((c) => c.id === categoryId) || db.categories[0] || null;
  const jeopardySets = db.jeopardySets || [];
  const jeopardySet =
    jeopardySets.find((s) => s.id === jeopardySetId) || jeopardySets[0] || null;

  const code = generateRoomCode();
  const room = {
    code,
    name: (name || 'Christmas 2026 Party').trim(),
    gameMode: mode.id,
    playMode, // 'multiplayer' | 'host-driven' | 'both'
    categoryId: category ? category.id : null,
    hostAdminId: hostAdmin.sub,
    hostName: hostAdmin.displayName || hostAdmin.username,
    createdAt: new Date().toISOString(),
    // Live gameplay state
    currentQuestionIndex: 0,
    questionVisible: false,
    answerRevealed: false,
    hintVisible: false,
    buzzerOpen: false,
    buzzerOpenedAt: null, // high-res ms timestamp when buzzer opened
    buzzes: [], // [{ playerId, playerName, avatar, timestamp, deltaMs, reactionMs, order }]
    players: new Map(), // playerId -> { id, name, avatar, score, socketId, connected, isManual, joinedAt }
    // Holiday Jeopardy state
    jeopardy: {
      activeSetId: jeopardySet ? jeopardySet.id : null,
      usedTileIds: [],
      activeTile: null, // { categoryId, categoryTitle, questionId, value, prompt, answer, hint }
      autoUnlockOnSelect: false,
    },
  };

  rooms.set(code, room);
  return room;
}

export function getRoom(code) {
  if (!code) return null;
  return rooms.get(String(code).trim().toUpperCase()) || null;
}

export function listRooms() {
  return Array.from(rooms.values()).map((room) => {
    const category = getCategoryForRoom(room);
    const jSet = getJeopardySetForRoom(room);
    return {
      code: room.code,
      name: room.name,
      gameMode: room.gameMode,
      playMode: room.playMode,
      categoryId: room.categoryId,
      categoryName:
        room.gameMode === 'holiday-jeopardy'
          ? jSet
            ? jSet.name
            : 'Holiday Jeopardy'
          : category
            ? category.name
            : 'No Category',
      jeopardySetId: room.jeopardy?.activeSetId || null,
      playerCount: room.players.size,
      hostName: room.hostName,
      createdAt: room.createdAt,
    };
  });
}

export function deleteRoom(code) {
  const normalized = String(code || '').trim().toUpperCase();
  return rooms.delete(normalized);
}

export function getCategoryForRoom(room) {
  const db = getDb();
  return db.categories.find((c) => c.id === room.categoryId) || null;
}

export function getJeopardySetForRoom(room) {
  const db = getDb();
  const sets = db.jeopardySets || [];
  if (!room.jeopardy) {
    room.jeopardy = {
      activeSetId: sets[0]?.id || null,
      usedTileIds: [],
      activeTile: null,
      autoUnlockOnSelect: false,
    };
  }
  const found = sets.find((s) => s.id === room.jeopardy.activeSetId) || sets[0] || null;
  if (found && room.jeopardy.activeSetId !== found.id) {
    room.jeopardy.activeSetId = found.id;
  }
  return found;
}

export function selectJeopardyTile(room, { categoryId, questionId }) {
  if (room.gameMode !== 'holiday-jeopardy') {
    return { ok: false, error: 'Room is not in Holiday Jeopardy mode.' };
  }
  const set = getJeopardySetForRoom(room);
  if (!set) return { ok: false, error: 'No Jeopardy set configured.' };

  if (room.jeopardy.usedTileIds.includes(questionId)) {
    return { ok: false, error: 'This tile has already been played.' };
  }

  let matchedCat = null;
  let matchedQ = null;
  for (const cat of set.categories) {
    if (categoryId && cat.id !== categoryId) continue;
    const q = cat.questions.find((item) => item.id === questionId);
    if (q) {
      matchedCat = cat;
      matchedQ = q;
      break;
    }
  }

  if (!matchedCat || !matchedQ) {
    return { ok: false, error: 'Tile not found in active Jeopardy set.' };
  }

  room.jeopardy.activeTile = {
    categoryId: matchedCat.id,
    categoryTitle: matchedCat.title,
    isGolden: Boolean(matchedCat.isGolden),
    questionId: matchedQ.id,
    value: Number(matchedQ.value) || 100,
    prompt: matchedQ.prompt,
    answer: matchedQ.answer,
    hint: matchedQ.hint || '',
  };
  room.answerRevealed = false;
  room.hintVisible = false;
  room.buzzes = [];

  if (room.jeopardy.autoUnlockOnSelect) {
    openBuzzer(room, { clearExisting: true });
  } else {
    closeBuzzer(room);
  }

  return { ok: true, tile: room.jeopardy.activeTile };
}

export function returnJeopardyToBoard(room, { markUsed = true } = {}) {
  if (!room.jeopardy) return;
  if (markUsed && room.jeopardy.activeTile?.questionId) {
    const qId = room.jeopardy.activeTile.questionId;
    if (!room.jeopardy.usedTileIds.includes(qId)) {
      room.jeopardy.usedTileIds.push(qId);
    }
  }
  room.jeopardy.activeTile = null;
  room.answerRevealed = false;
  room.hintVisible = false;
  room.buzzes = [];
  room.buzzerOpen = false;
}

export function switchJeopardySet(room, setId) {
  const db = getDb();
  const target = (db.jeopardySets || []).find((s) => s.id === setId);
  if (!target) return false;
  if (!room.jeopardy) {
    room.jeopardy = {
      activeSetId: target.id,
      usedTileIds: [],
      activeTile: null,
      autoUnlockOnSelect: false,
    };
  } else {
    room.jeopardy.activeSetId = target.id;
    room.jeopardy.usedTileIds = [];
    room.jeopardy.activeTile = null;
  }
  room.answerRevealed = false;
  room.hintVisible = false;
  room.buzzes = [];
  room.buzzerOpen = false;
  return true;
}

export function resetJeopardyBoard(room) {
  if (!room.jeopardy) return;
  room.jeopardy.usedTileIds = [];
  room.jeopardy.activeTile = null;
  room.answerRevealed = false;
  room.hintVisible = false;
  room.buzzes = [];
  room.buzzerOpen = false;
}

export function setJeopardyAutoUnlock(room, enabled) {
  if (!room.jeopardy) return;
  room.jeopardy.autoUnlockOnSelect =
    enabled !== undefined ? Boolean(enabled) : !room.jeopardy.autoUnlockOnSelect;
}

export function getCurrentQuestion(room) {
  const category = getCategoryForRoom(room);
  if (!category || !category.questions.length) return null;
  const idx = Math.max(0, Math.min(room.currentQuestionIndex, category.questions.length - 1));
  return { question: category.questions[idx], index: idx, total: category.questions.length };
}

export function addOrReconnectPlayer(room, { playerId, name, avatar, socketId, isManual = false }) {
  const cleanName = String(name || '').trim().slice(0, 28);
  if (!cleanName) {
    return { error: 'Please enter a display name.' };
  }

  // Reconnect existing player by ID
  if (playerId && room.players.has(playerId)) {
    const existing = room.players.get(playerId);
    existing.socketId = socketId || existing.socketId;
    existing.connected = isManual ? true : Boolean(socketId);
    if (cleanName) existing.name = cleanName;
    if (avatar) existing.avatar = avatar;
    return { player: existing };
  }

  // Check duplicate name for a new join
  const duplicate = Array.from(room.players.values()).find(
    (p) => p.name.toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicate) {
    if (!duplicate.connected && !duplicate.isManual && socketId) {
      duplicate.socketId = socketId;
      duplicate.connected = true;
      return { player: duplicate };
    }
    return { error: `"${cleanName}" is already in this room. Pick another name!` };
  }

  const id = playerId || `p-${crypto.randomBytes(5).toString('hex')}`;
  const chosenAvatar = avatar || AVATARS[room.players.size % AVATARS.length];

  const player = {
    id,
    name: cleanName,
    avatar: chosenAvatar,
    score: 0,
    socketId: socketId || null,
    connected: true,
    isManual,
    joinedAt: Date.now(),
  };

  room.players.set(id, player);
  return { player };
}

export function removePlayer(room, playerId) {
  const removed = room.players.delete(playerId);
  if (removed) {
    room.buzzes = room.buzzes.filter((b) => b.playerId !== playerId);
    recomputeBuzzOrder(room);
  }
  return removed;
}

export function markSocketDisconnected(socketId) {
  const affectedRooms = [];
  for (const room of rooms.values()) {
    for (const player of room.players.values()) {
      if (player.socketId === socketId && !player.isManual) {
        player.connected = false;
        player.socketId = null;
        affectedRooms.push(room);
      }
    }
  }
  return affectedRooms;
}

function recomputeBuzzOrder(room) {
  room.buzzes.sort((a, b) => a.timestamp - b.timestamp);
  const firstTs = room.buzzes[0]?.timestamp ?? 0;
  room.buzzes.forEach((b, idx) => {
    b.order = idx + 1;
    b.deltaMs = idx === 0 ? 0 : Math.max(0, Math.round(b.timestamp - firstTs));
  });
}

export function recordBuzz(room, playerId) {
  if (!room.buzzerOpen) {
    return { ok: false, reason: 'Buzzer is currently locked.' };
  }
  const player = room.players.get(playerId);
  if (!player) {
    return { ok: false, reason: 'Player not found in room.' };
  }
  const already = room.buzzes.find((b) => b.playerId === playerId);
  if (already) {
    return { ok: false, reason: 'You already buzzed in!', buzz: already };
  }

  const now = Number(process.hrtime.bigint() / 1_000_000n);
  const reactionMs = room.buzzerOpenedAt ? Math.max(0, now - room.buzzerOpenedAt) : 0;

  const entry = {
    playerId: player.id,
    playerName: player.name,
    avatar: player.avatar,
    timestamp: now,
    wallTime: Date.now(),
    reactionMs,
    deltaMs: 0,
    order: room.buzzes.length + 1,
  };

  room.buzzes.push(entry);
  recomputeBuzzOrder(room);
  return { ok: true, buzz: entry, isFirst: entry.order === 1 };
}

export function openBuzzer(room, { clearExisting = true } = {}) {
  if (clearExisting) {
    room.buzzes = [];
  }
  room.buzzerOpen = true;
  room.buzzerOpenedAt = Number(process.hrtime.bigint() / 1_000_000n);
}

export function closeBuzzer(room) {
  room.buzzerOpen = false;
}

export function clearBuzzes(room) {
  room.buzzes = [];
  if (room.buzzerOpen) {
    room.buzzerOpenedAt = Number(process.hrtime.bigint() / 1_000_000n);
  }
}

export function setRoomCategory(room, categoryId) {
  const db = getDb();
  const category = db.categories.find((c) => c.id === categoryId);
  if (!category) return false;
  room.categoryId = category.id;
  room.currentQuestionIndex = 0;
  room.questionVisible = false;
  room.answerRevealed = false;
  room.hintVisible = false;
  room.buzzerOpen = false;
  room.buzzes = [];
  return true;
}

export function setRoomGameMode(room, gameMode) {
  const mode = GAME_MODES.find((m) => m.id === gameMode);
  if (!mode) return false;
  room.gameMode = mode.id;
  room.buzzerOpen = false;
  room.buzzes = [];
  return true;
}

export function setQuestionIndex(room, index) {
  const category = getCategoryForRoom(room);
  if (!category || !category.questions.length) return;
  const clamped = Math.max(0, Math.min(Number(index) || 0, category.questions.length - 1));
  room.currentQuestionIndex = clamped;
  room.answerRevealed = false;
  room.hintVisible = false;
  room.buzzes = [];
  room.buzzerOpen = false;
}

export function adjustPlayerScore(room, playerId, delta) {
  const player = room.players.get(playerId);
  if (!player) return null;
  player.score = Math.max(0, player.score + Number(delta || 0));
  return player;
}

function serializePlayers(room) {
  return Array.from(room.players.values())
    .map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      score: p.score,
      connected: p.connected,
      isManual: p.isManual,
    }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

function serializePublicJeopardy(room) {
  const set = getJeopardySetForRoom(room);
  const usedIds = room.jeopardy?.usedTileIds || [];
  const rawTile = room.jeopardy?.activeTile || null;

  const board = set
    ? set.categories.map((cat) => ({
        id: cat.id,
        title: cat.title,
        isGolden: Boolean(cat.isGolden),
        tiles: [...cat.questions]
          .sort((a, b) => Number(a.value) - Number(b.value))
          .map((q) => ({
            questionId: q.id,
            value: Number(q.value) || 100,
            used: usedIds.includes(q.id),
          })),
      }))
    : [];

  let activeTile = null;
  if (rawTile) {
    activeTile = {
      categoryId: rawTile.categoryId,
      categoryTitle: rawTile.categoryTitle,
      isGolden: Boolean(rawTile.isGolden),
      questionId: rawTile.questionId,
      value: rawTile.value,
      prompt: rawTile.prompt,
      hint: room.hintVisible ? rawTile.hint || '' : null,
      answer: room.answerRevealed ? rawTile.answer : null,
    };
  }

  return {
    activeSetId: set ? set.id : null,
    setName: set ? set.name : 'Holiday Jeopardy',
    setDescription: set ? set.description || '' : '',
    usedTileIds: usedIds,
    autoUnlockOnSelect: Boolean(room.jeopardy?.autoUnlockOnSelect),
    board,
    activeTile,
  };
}

/**
 * Public state sent to Players (Button View) and Stage/TV (Question View).
 * STRICTLY omits answers unless room.answerRevealed === true.
 */
export function getPublicRoomState(room) {
  const category = getCategoryForRoom(room);
  const current = getCurrentQuestion(room);

  let currentQuestion = null;
  if (current && room.questionVisible) {
    currentQuestion = {
      id: current.question.id,
      index: current.index,
      total: current.total,
      prompt: current.question.prompt,
      points: current.question.points || 100,
      hint: room.hintVisible ? current.question.hint || '' : null,
      answer: room.answerRevealed ? current.question.answer : null,
    };
  }

  return {
    code: room.code,
    name: room.name,
    gameMode: room.gameMode,
    playMode: room.playMode,
    hostName: room.hostName,
    category: category
      ? {
          id: category.id,
          name: category.name,
          description: category.description,
          color: category.color,
          totalQuestions: category.questions.length,
        }
      : null,
    currentQuestionIndex: current ? current.index : 0,
    totalQuestions: current ? current.total : 0,
    questionVisible: room.questionVisible,
    answerRevealed: room.answerRevealed,
    hintVisible: room.hintVisible,
    currentQuestion,
    jeopardy: serializePublicJeopardy(room),
    buzzerOpen: room.buzzerOpen,
    buzzes: room.buzzes.map((b) => ({
      playerId: b.playerId,
      playerName: b.playerName,
      avatar: b.avatar,
      order: b.order,
      deltaMs: b.deltaMs,
      reactionMs: b.reactionMs,
    })),
    players: serializePlayers(room),
  };
}

/**
 * Admin-only state: includes the full Answer Sheet for the current category
 * and full secret Jeopardy activeTile + set list.
 */
export function getAdminRoomState(room) {
  const publicState = getPublicRoomState(room);
  const category = getCategoryForRoom(room);
  const current = getCurrentQuestion(room);
  const db = getDb();
  const set = getJeopardySetForRoom(room);
  const usedIds = room.jeopardy?.usedTileIds || [];

  return {
    ...publicState,
    adminAnswerSheet: category
      ? category.questions.map((q, idx) => ({
          id: q.id,
          index: idx,
          prompt: q.prompt,
          answer: q.answer,
          hint: q.hint || '',
          points: q.points || 100,
        }))
      : [],
    adminCurrentQuestion: current
      ? {
          ...current.question,
          index: current.index,
          total: current.total,
        }
      : null,
    adminJeopardy: {
      sets: (db.jeopardySets || []).map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description || '',
      })),
      activeTile: room.jeopardy?.activeTile || null,
      board: set
        ? set.categories.map((cat) => ({
            id: cat.id,
            title: cat.title,
            isGolden: Boolean(cat.isGolden),
            tiles: [...cat.questions]
              .sort((a, b) => Number(a.value) - Number(b.value))
              .map((q) => ({
                questionId: q.id,
                value: Number(q.value) || 100,
                prompt: q.prompt,
                answer: q.answer,
                hint: q.hint || '',
                used: usedIds.includes(q.id),
              })),
          }))
        : [],
    },
  };
}
