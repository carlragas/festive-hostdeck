import crypto from 'node:crypto';
import { getDb, GAME_MODES } from './store.js';

const rooms = new Map();

const AVATARS = [
  '🎅', '🤶', '⛄', '🦌', '🎄', '🎁', '⭐', '🔔', '🧝', '🍪', '❄️', '🕯️',
  '🍗', '🧀', '🎂', '🍩', '🍫', '☕', '🥂', '🎉', '🎊', '🎤', '🎸', '👑',
  '🐶', '🐱', '🐼', '🦊', '🐧', '🐻', '🦄', '🐸', '🦁', '🦋', '😎', '🤩',
];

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
    name: (name || 'Festive HostDeck Party').trim(),
    gameMode: mode.id,
    playMode, // 'multiplayer' | 'host-driven' | 'both'
    categoryId: category ? category.id : null,
    hostAdminId: hostAdmin.sub,
    hostName: hostAdmin.displayName || hostAdmin.username,
    createdAt: new Date().toISOString(),
    // Live gameplay state
    stageDisplay: 'cover', // 'cover' | 'pot-money' | 'hidden-treasures' | 'buzzer-trivia' | 'holiday-jeopardy'
    coverTheme: 'classic', // 'classic' (generic Merry Christmas) | optional custom preset
    coverAnimated: true,
    coverReplayTick: 0,
    currentQuestionIndex: 0,
    usedTriviaQuestionIds: [], // persists across category switches until reset or reverted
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
    // Guess the Pot Money state
    potMoney: {
      actualAmount: null, // STRICTLY ADMIN-ONLY until status === 'revealed'
      entriesOpen: true,
      status: 'collecting', // 'collecting' | 'revealing' | 'revealed'
      revealTick: 0,
      targetWinnerEntryId: null, // used only during 'revealing' so Stage lands on the true winner
      entries: [], // [{ id, playerId, name, avatar, guess, isManual, submittedAt }]
    },
    // 10 Hidden Treasures state
    hiddenTreasures: createDefaultHiddenTreasures(),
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
          : room.gameMode === 'pot-money'
            ? 'Guess the Pot Money'
            : room.gameMode === 'hidden-treasures'
              ? '10 Hidden Treasures'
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

// ---------- GUESS THE POT MONEY HELPERS ----------

function ensurePotMoney(room) {
  if (!room.potMoney) {
    room.potMoney = {
      actualAmount: null,
      entriesOpen: true,
      status: 'collecting',
      revealTick: 0,
      targetWinnerEntryId: null,
      entries: [],
    };
  }
  return room.potMoney;
}

export function computePotMoneyRankings(potMoney) {
  if (!potMoney || potMoney.actualAmount === null || !potMoney.entries.length) {
    return [];
  }
  const actual = Number(potMoney.actualAmount);
  return [...potMoney.entries]
    .map((e) => {
      const guess = Number(e.guess);
      const signedDiff = Number((guess - actual).toFixed(2));
      const diff = Math.abs(signedDiff);
      return {
        id: e.id,
        playerId: e.playerId || null,
        name: e.name,
        avatar: e.avatar,
        guess,
        diff,
        signedDiff,
        isExact: diff === 0,
        submittedAt: e.submittedAt,
      };
    })
    .sort((a, b) => a.diff - b.diff || a.submittedAt - b.submittedAt)
    .map((item, idx) => ({
      ...item,
      rank: idx + 1,
    }));
}

export function submitPotGuess(room, { playerId = null, name, avatar, guess, isManual = false }) {
  const pm = ensurePotMoney(room);
  if (!isManual && !pm.entriesOpen) {
    return { error: 'Submissions are currently locked by the host.' };
  }
  if (!isManual && pm.status !== 'collecting') {
    return { error: 'The reveal has already started!' };
  }

  const parsedGuess = Number(guess);
  if (!Number.isFinite(parsedGuess) || parsedGuess < 0) {
    return { error: 'Please enter a valid Peso amount.' };
  }
  const roundedGuess = Math.round(parsedGuess * 100) / 100;

  let cleanName = String(name || '').trim().slice(0, 32);
  let chosenAvatar = avatar;

  if (playerId && room.players.has(playerId)) {
    const p = room.players.get(playerId);
    cleanName = cleanName || p.name;
    chosenAvatar = chosenAvatar || p.avatar;
  }

  if (!cleanName) {
    return { error: 'Please enter a name.' };
  }

  // Update existing entry if same playerId or same name (case-insensitive)
  const existing = pm.entries.find(
    (e) =>
      (playerId && e.playerId === playerId) ||
      e.name.toLowerCase() === cleanName.toLowerCase()
  );

  if (existing) {
    existing.name = cleanName;
    existing.guess = roundedGuess;
    if (chosenAvatar) existing.avatar = chosenAvatar;
    existing.submittedAt = Date.now();
    return { ok: true, entry: existing, updated: true };
  }

  const entry = {
    id: `pot-${crypto.randomBytes(5).toString('hex')}`,
    playerId: playerId || null,
    name: cleanName,
    avatar: chosenAvatar || AVATARS[pm.entries.length % AVATARS.length],
    guess: roundedGuess,
    isManual: Boolean(isManual),
    submittedAt: Date.now(),
  };

  pm.entries.push(entry);
  return { ok: true, entry, updated: false };
}

export function removePotEntry(room, entryId) {
  const pm = ensurePotMoney(room);
  const before = pm.entries.length;
  pm.entries = pm.entries.filter((e) => e.id !== entryId);
  return pm.entries.length !== before;
}

export function setPotActualAmount(room, amount) {
  const pm = ensurePotMoney(room);
  if (amount === null || amount === '' || amount === undefined) {
    pm.actualAmount = null;
    return { ok: true };
  }
  const parsed = Number(amount);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { error: 'Please enter a valid Peso amount for the official pot.' };
  }
  pm.actualAmount = Math.round(parsed * 100) / 100;
  return { ok: true, actualAmount: pm.actualAmount };
}

export function setPotEntriesOpen(room, open) {
  const pm = ensurePotMoney(room);
  pm.entriesOpen = open !== undefined ? Boolean(open) : !pm.entriesOpen;
}

export function startPotReveal(room) {
  const pm = ensurePotMoney(room);
  if (pm.actualAmount === null) {
    return { error: 'Enter the secret official Pot Money total first!' };
  }
  if (pm.entries.length === 0) {
    return { error: 'Add at least one guess before finding the closest winner!' };
  }
  const rankings = computePotMoneyRankings(pm);
  pm.entriesOpen = false;
  pm.status = 'revealing';
  pm.revealTick = (pm.revealTick || 0) + 1;
  pm.targetWinnerEntryId = rankings[0]?.id || null;
  return { ok: true, winnerEntryId: pm.targetWinnerEntryId, revealTick: pm.revealTick };
}

export function finalizePotReveal(room) {
  const pm = ensurePotMoney(room);
  if (pm.actualAmount === null || pm.entries.length === 0) return false;
  pm.status = 'revealed';
  return true;
}

export function resetPotMoney(room, { clearEntries = false } = {}) {
  const pm = ensurePotMoney(room);
  pm.status = 'collecting';
  pm.entriesOpen = true;
  pm.targetWinnerEntryId = null;
  if (clearEntries) {
    pm.entries = [];
    pm.actualAmount = null;
  }
}

// ---------- 10 HIDDEN TREASURES HELPERS ----------

function createDefaultHiddenTreasures() {
  return [
    { id: 'ht-500-1', value: 500, tier: 'golden', label: 'Golden Treasure', claimed: false, claimedBy: '' },
    { id: 'ht-300-1', value: 300, tier: 'major', label: '₱300 Card #1', claimed: false, claimedBy: '' },
    { id: 'ht-300-2', value: 300, tier: 'major', label: '₱300 Card #2', claimed: false, claimedBy: '' },
    { id: 'ht-300-3', value: 300, tier: 'major', label: '₱300 Card #3', claimed: false, claimedBy: '' },
    { id: 'ht-100-1', value: 100, tier: 'classic', label: '₱100 Card #1', claimed: false, claimedBy: '' },
    { id: 'ht-100-2', value: 100, tier: 'classic', label: '₱100 Card #2', claimed: false, claimedBy: '' },
    { id: 'ht-100-3', value: 100, tier: 'classic', label: '₱100 Card #3', claimed: false, claimedBy: '' },
    { id: 'ht-100-4', value: 100, tier: 'classic', label: '₱100 Card #4', claimed: false, claimedBy: '' },
    { id: 'ht-100-5', value: 100, tier: 'classic', label: '₱100 Card #5', claimed: false, claimedBy: '' },
    { id: 'ht-100-6', value: 100, tier: 'classic', label: '₱100 Card #6', claimed: false, claimedBy: '' },
  ];
}

function ensureHiddenTreasures(room) {
  if (!Array.isArray(room.hiddenTreasures) || room.hiddenTreasures.length === 0) {
    room.hiddenTreasures = createDefaultHiddenTreasures();
  }
  return room.hiddenTreasures;
}

export function toggleHiddenTreasure(room, { tileId, claimed, claimedBy, playerId }) {
  const list = ensureHiddenTreasures(room);
  const item = list.find((t) => t.id === tileId);
  if (!item) return null;

  const wasClaimed = Boolean(item.claimed);
  const nextClaimed = claimed !== undefined ? Boolean(claimed) : !wasClaimed;

  // If unclaiming a card that previously awarded Winnings to a player, reverse that award cleanly
  if (wasClaimed && !nextClaimed && item.claimedByPlayerId) {
    adjustPlayerScore(room, item.claimedByPlayerId, -Number(item.value || 0));
    item.claimedByPlayerId = null;
  }

  item.claimed = nextClaimed;

  if (nextClaimed) {
    const cleanName = String(claimedBy || '').trim().slice(0, 28);
    let targetPlayer = null;
    if (playerId && room.players.has(playerId)) {
      targetPlayer = room.players.get(playerId);
    } else if (cleanName) {
      targetPlayer = Array.from(room.players.values()).find(
        (p) => p.name.toLowerCase() === cleanName.toLowerCase()
      );
      if (!targetPlayer) {
        const added = addOrReconnectPlayer(room, { name: cleanName, isManual: true });
        if (added.player) targetPlayer = added.player;
      }
    }

    if (targetPlayer) {
      item.claimedBy = targetPlayer.name;
      if (!wasClaimed || item.claimedByPlayerId !== targetPlayer.id) {
        if (wasClaimed && item.claimedByPlayerId) {
          adjustPlayerScore(room, item.claimedByPlayerId, -Number(item.value || 0));
        }
        adjustPlayerScore(room, targetPlayer.id, Number(item.value || 0));
        item.claimedByPlayerId = targetPlayer.id;
      }
    } else {
      item.claimedBy = cleanName;
      item.claimedByPlayerId = null;
    }
  } else {
    item.claimedBy = '';
    item.claimedByPlayerId = null;
  }

  return item;
}

export function awardPotPrize(room, { entryId, amount }) {
  const pm = ensurePotMoney(room);
  const entry = pm.entries.find((e) => e.id === entryId);
  const prize = Number(amount || 0);
  if (!entry || !Number.isFinite(prize) || prize === 0) return null;

  let targetPlayer = null;
  if (entry.playerId && room.players.has(entry.playerId)) {
    targetPlayer = room.players.get(entry.playerId);
  } else {
    targetPlayer = Array.from(room.players.values()).find(
      (p) => p.name.toLowerCase() === entry.name.toLowerCase()
    );
    if (!targetPlayer) {
      const added = addOrReconnectPlayer(room, {
        name: entry.name,
        avatar: entry.avatar,
        isManual: true,
      });
      if (added.player) targetPlayer = added.player;
    }
  }
  if (!targetPlayer) return null;
  entry.playerId = targetPlayer.id;
  adjustPlayerScore(room, targetPlayer.id, prize);
  return targetPlayer;
}

export function resetHiddenTreasures(room) {
  room.hiddenTreasures = createDefaultHiddenTreasures();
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

const VALID_STAGE_DISPLAYS = [
  'cover',
  'pot-money',
  'hidden-treasures',
  'buzzer-trivia',
  'holiday-jeopardy',
];

export function setStageDisplay(room, stageDisplay) {
  if (!VALID_STAGE_DISPLAYS.includes(stageDisplay)) return false;
  const prevDisplay = room.stageDisplay;
  room.stageDisplay = stageDisplay;
  if (stageDisplay === 'cover') {
    if (prevDisplay !== 'cover') {
      room.coverReplayTick = (room.coverReplayTick || 0) + 1;
    }
  } else {
    // Sync active game mode without resetting players, scores/winnings, or Jeopardy progress
    const mode = GAME_MODES.find((m) => m.id === stageDisplay);
    if (mode && room.gameMode !== mode.id) {
      room.gameMode = mode.id;
      room.buzzerOpen = false;
      room.buzzes = [];
    }
  }
  return true;
}

export function setCoverAnimated(room, animated) {
  room.coverAnimated = Boolean(animated);
}

export function setCoverTheme(room, theme) {
  const clean = String(theme || '').trim().toLowerCase();
  if (!clean) return false;
  room.coverTheme = clean;
  return true;
}

export function replayCoverIntro(room) {
  room.coverReplayTick = (room.coverReplayTick || 0) + 1;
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

export function markTriviaQuestionUsed(room, questionId, used = true) {
  if (!questionId) return;
  if (!Array.isArray(room.usedTriviaQuestionIds)) {
    room.usedTriviaQuestionIds = [];
  }
  if (used) {
    if (!room.usedTriviaQuestionIds.includes(questionId)) {
      room.usedTriviaQuestionIds.push(questionId);
    }
  } else {
    room.usedTriviaQuestionIds = room.usedTriviaQuestionIds.filter((id) => id !== questionId);
  }
}

export function resetUsedTriviaQuestions(room) {
  room.usedTriviaQuestionIds = [];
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

function serializePublicPotMoney(room) {
  const pm = ensurePotMoney(room);
  const isRevealed = pm.status === 'revealed';
  return {
    entriesOpen: pm.entriesOpen,
    status: pm.status, // 'collecting' | 'revealing' | 'revealed'
    revealTick: pm.revealTick || 0,
    hasActualAmount: pm.actualAmount !== null,
    targetWinnerEntryId: pm.status === 'revealing' || isRevealed ? pm.targetWinnerEntryId : null,
    // STRICTLY omit actualAmount and rankings until status === 'revealed'!
    actualAmount: isRevealed ? pm.actualAmount : null,
    rankings: isRevealed ? computePotMoneyRankings(pm) : [],
    entries: pm.entries.map((e) => ({
      id: e.id,
      playerId: e.playerId,
      name: e.name,
      avatar: e.avatar,
      guess: e.guess,
      isManual: e.isManual,
    })),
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
    stageDisplay: room.stageDisplay || 'cover',
    coverTheme: room.coverTheme || 'classic',
    coverAnimated: room.coverAnimated !== false,
    coverReplayTick: room.coverReplayTick || 0,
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
    potMoney: serializePublicPotMoney(room),
    hiddenTreasures: ensureHiddenTreasures(room).map((t) => ({
      id: t.id,
      value: t.value,
      tier: t.tier,
      label: t.label,
      claimed: Boolean(t.claimed),
      claimedBy: t.claimedBy || '',
    })),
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

  const usedTriviaIds = Array.isArray(room.usedTriviaQuestionIds)
    ? room.usedTriviaQuestionIds
    : [];

  return {
    ...publicState,
    usedTriviaQuestionIds: usedTriviaIds,
    adminAnswerSheet: category
      ? category.questions.map((q, idx) => ({
          id: q.id,
          index: idx,
          prompt: q.prompt,
          answer: q.answer,
          hint: q.hint || '',
          points: q.points || 100,
          used: usedTriviaIds.includes(q.id),
        }))
      : [],
    adminCurrentQuestion: current
      ? {
          ...current.question,
          index: current.index,
          total: current.total,
          used: usedTriviaIds.includes(current.question.id),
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
    adminPotMoney: {
      actualAmount: room.potMoney?.actualAmount ?? null,
      rankings: computePotMoneyRankings(room.potMoney),
    },
  };
}
