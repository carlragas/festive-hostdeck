import './env.js';
import express from 'express';
import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import { Server } from 'socket.io';
import {
  hashPassword,
  verifyPassword,
  signAdminToken,
  verifyAdminToken,
  requireAdmin,
} from './auth.js';
import { initStore, getDb, saveStore, generateId, GAME_MODES } from './store.js';
import {
  createRoom,
  getRoom,
  listRooms,
  deleteRoom,
  addOrReconnectPlayer,
  removePlayer,
  markSocketDisconnected,
  recordBuzz,
  openBuzzer,
  closeBuzzer,
  clearBuzzes,
  setRoomCategory,
  setRoomGameMode,
  setStageDisplay,
  setCoverAnimated,
  setCoverTheme,
  replayCoverIntro,
  setQuestionIndex,
  getCurrentQuestion,
  markTriviaQuestionUsed,
  resetUsedTriviaQuestions,
  adjustPlayerScore,
  selectJeopardyTile,
  returnJeopardyToBoard,
  switchJeopardySet,
  resetJeopardyBoard,
  setJeopardyAutoUnlock,
  submitPotGuess,
  removePotEntry,
  setPotActualAmount,
  setPotEntriesOpen,
  startPotReveal,
  finalizePotReveal,
  awardPotPrize,
  resetPotMoney,
  toggleHiddenTreasure,
  resetHiddenTreasures,
  getPublicRoomState,
  getAdminRoomState,
} from './rooms.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3001);

initStore();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

function getLocalLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

function broadcastRoomState(room) {
  if (!room) return;
  const publicState = getPublicRoomState(room);
  const adminState = getAdminRoomState(room);
  io.to(`room:${room.code}`).emit('room:state', publicState);
  io.to(`room:${room.code}:admin`).emit('room:admin-state', adminState);
}

// ---------- PUBLIC ENDPOINTS (NO LOGIN REQUIRED) ----------

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, app: 'Festive HostDeck', timestamp: new Date().toISOString() });
});

app.get('/api/network-info', (_req, res) => {
  res.json({
    lanIp: getLocalLanIp(),
    port: PORT,
    clientPort: process.env.NODE_ENV === 'production' ? PORT : 5173,
  });
});

app.get('/api/game-modes', (_req, res) => {
  res.json({ gameModes: GAME_MODES });
});

app.get('/api/rooms/:code/public', (req, res) => {
  const room = getRoom(req.params.code);
  if (!room) {
    return res.status(404).json({ error: 'Room not found. Double-check the room code!' });
  }
  res.json({ room: getPublicRoomState(room) });
});

// ---------- ADMIN AUTH ENDPOINTS ----------

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  const db = getDb();
  const admin = db.admins.find(
    (a) => a.username.toLowerCase() === String(username || '').trim().toLowerCase()
  );

  if (!admin || !verifyPassword(String(password || ''), admin.passwordHash)) {
    return res.status(401).json({ error: 'Invalid admin username or password.' });
  }

  const token = signAdminToken(admin);
  res.json({
    token,
    admin: {
      id: admin.id,
      username: admin.username,
      displayName: admin.displayName,
    },
  });
});

app.get('/api/auth/me', requireAdmin, (req, res) => {
  const db = getDb();
  const admin = db.admins.find((a) => a.id === req.admin.sub);
  if (!admin) {
    return res.status(401).json({ error: 'Admin account no longer exists.' });
  }
  res.json({
    admin: {
      id: admin.id,
      username: admin.username,
      displayName: admin.displayName,
    },
  });
});

app.get('/api/admin/accounts', requireAdmin, (_req, res) => {
  const db = getDb();
  res.json({
    admins: db.admins.map((a) => ({
      id: a.id,
      username: a.username,
      displayName: a.displayName,
      createdAt: a.createdAt,
    })),
  });
});

app.post('/api/admin/accounts', requireAdmin, (req, res) => {
  const { username, password, displayName } = req.body || {};
  const cleanUser = String(username || '').trim();
  const cleanPass = String(password || '');
  if (cleanUser.length < 3) {
    return res.status(400).json({ error: 'Username must be at least 3 characters.' });
  }
  if (cleanPass.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters.' });
  }

  const db = getDb();
  if (db.admins.some((a) => a.username.toLowerCase() === cleanUser.toLowerCase())) {
    return res.status(409).json({ error: 'That admin username already exists.' });
  }

  const newAdmin = {
    id: generateId('admin'),
    username: cleanUser,
    displayName: String(displayName || cleanUser).trim(),
    passwordHash: hashPassword(cleanPass),
    createdAt: new Date().toISOString(),
  };

  db.admins.push(newAdmin);
  saveStore();

  res.status(201).json({
    admin: {
      id: newAdmin.id,
      username: newAdmin.username,
      displayName: newAdmin.displayName,
      createdAt: newAdmin.createdAt,
    },
  });
});

app.put('/api/admin/password', requireAdmin, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const db = getDb();
  const admin = db.admins.find((a) => a.id === req.admin.sub);
  if (!admin || !verifyPassword(String(currentPassword || ''), admin.passwordHash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  if (String(newPassword || '').length < 4) {
    return res.status(400).json({ error: 'New password must be at least 4 characters.' });
  }
  admin.passwordHash = hashPassword(String(newPassword));
  saveStore();
  res.json({ ok: true });
});

// ---------- ADMIN-ONLY ANSWER SHEETS & CATEGORIES ----------

app.get('/api/admin/categories', requireAdmin, (_req, res) => {
  const db = getDb();
  res.json({ categories: db.categories });
});

app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const { name, description, color, compatibleModes } = req.body || {};
  const cleanName = String(name || '').trim();
  if (!cleanName) {
    return res.status(400).json({ error: 'Category name is required.' });
  }

  const db = getDb();
  const category = {
    id: generateId('cat'),
    name: cleanName,
    description: String(description || '').trim(),
    color: color || '#15803d',
    compatibleModes:
      Array.isArray(compatibleModes) && compatibleModes.length
        ? compatibleModes
        : ['buzzer-trivia', 'gimme-5'],
    questions: [],
  };

  db.categories.push(category);
  saveStore();
  res.status(201).json({ category });
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const category = db.categories.find((c) => c.id === req.params.id);
  if (!category) return res.status(404).json({ error: 'Category not found.' });

  const { name, description, color, compatibleModes } = req.body || {};
  if (name !== undefined) category.name = String(name).trim() || category.name;
  if (description !== undefined) category.description = String(description).trim();
  if (color !== undefined) category.color = color;
  if (Array.isArray(compatibleModes)) category.compatibleModes = compatibleModes;

  saveStore();
  res.json({ category });
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const idx = db.categories.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Category not found.' });
  db.categories.splice(idx, 1);
  saveStore();
  res.json({ ok: true });
});

app.post('/api/admin/categories/:id/questions', requireAdmin, (req, res) => {
  const db = getDb();
  const category = db.categories.find((c) => c.id === req.params.id);
  if (!category) return res.status(404).json({ error: 'Category not found.' });

  const { prompt, answer, hint, points } = req.body || {};
  if (!String(prompt || '').trim() || !String(answer || '').trim()) {
    return res.status(400).json({ error: 'Question prompt and answer are required.' });
  }

  const question = {
    id: generateId('q'),
    prompt: String(prompt).trim(),
    answer: String(answer).trim(),
    hint: String(hint || '').trim(),
    points: Math.max(10, Number(points) || 100),
  };

  category.questions.push(question);
  saveStore();
  res.status(201).json({ question, category });
});

app.put('/api/admin/categories/:catId/questions/:qId', requireAdmin, (req, res) => {
  const db = getDb();
  const category = db.categories.find((c) => c.id === req.params.catId);
  if (!category) return res.status(404).json({ error: 'Category not found.' });
  const q = category.questions.find((item) => item.id === req.params.qId);
  if (!q) return res.status(404).json({ error: 'Question not found.' });

  const { prompt, answer, hint, points } = req.body || {};
  if (prompt !== undefined) q.prompt = String(prompt).trim() || q.prompt;
  if (answer !== undefined) q.answer = String(answer).trim() || q.answer;
  if (hint !== undefined) q.hint = String(hint).trim();
  if (points !== undefined) q.points = Math.max(10, Number(points) || 100);

  saveStore();
  res.json({ question: q, category });
});

app.delete('/api/admin/categories/:catId/questions/:qId', requireAdmin, (req, res) => {
  const db = getDb();
  const category = db.categories.find((c) => c.id === req.params.catId);
  if (!category) return res.status(404).json({ error: 'Category not found.' });
  const idx = category.questions.findIndex((item) => item.id === req.params.qId);
  if (idx === -1) return res.status(404).json({ error: 'Question not found.' });
  category.questions.splice(idx, 1);
  saveStore();
  res.json({ ok: true });
});

// ---------- ADMIN-ONLY JEOPARDY SETS CRUD ----------

app.get('/api/admin/jeopardy-sets', requireAdmin, (_req, res) => {
  const db = getDb();
  res.json({ sets: db.jeopardySets || [] });
});

app.post('/api/admin/jeopardy-sets', requireAdmin, (req, res) => {
  const { name, description } = req.body || {};
  const cleanName = String(name || '').trim();
  if (!cleanName) {
    return res.status(400).json({ error: 'Jeopardy set name is required.' });
  }
  const db = getDb();
  if (!Array.isArray(db.jeopardySets)) db.jeopardySets = [];

  const setId = generateId('jeopardy-set');
  const standardValues = [50, 100, 200];
  const goldenValues = [50, 100, 200, 500];
  const categories = Array.from({ length: 5 }, (_, cIdx) => {
    const catId = generateId('jcat');
    const isGolden = cIdx === 2;
    const vals = isGolden ? goldenValues : standardValues;
    return {
      id: catId,
      title: isGolden ? 'Golden Category' : `Category ${cIdx + 1}`,
      isGolden,
      questions: vals.map((val) => ({
        id: generateId('jq'),
        value: val,
        prompt: `Sample ₱${val} question for ${isGolden ? 'Golden Category' : `Category ${cIdx + 1}`}`,
        answer: 'Sample Answer',
        hint: '',
      })),
    };
  });

  const newSet = {
    id: setId,
    name: cleanName,
    description: String(description || '').trim(),
    categories,
  };

  db.jeopardySets.push(newSet);
  saveStore();
  res.status(201).json({ set: newSet });
});

app.put('/api/admin/jeopardy-sets/:setId', requireAdmin, (req, res) => {
  const db = getDb();
  const set = (db.jeopardySets || []).find((s) => s.id === req.params.setId);
  if (!set) return res.status(404).json({ error: 'Jeopardy set not found.' });
  const { name, description } = req.body || {};
  if (name !== undefined) set.name = String(name).trim() || set.name;
  if (description !== undefined) set.description = String(description).trim();
  saveStore();
  res.json({ set });
});

app.delete('/api/admin/jeopardy-sets/:setId', requireAdmin, (req, res) => {
  const db = getDb();
  const sets = db.jeopardySets || [];
  if (sets.length <= 1) {
    return res.status(400).json({ error: 'You must keep at least one Jeopardy set.' });
  }
  const idx = sets.findIndex((s) => s.id === req.params.setId);
  if (idx === -1) return res.status(404).json({ error: 'Jeopardy set not found.' });
  sets.splice(idx, 1);
  saveStore();
  res.json({ ok: true });
});

app.put('/api/admin/jeopardy-sets/:setId/categories/:catId', requireAdmin, (req, res) => {
  const db = getDb();
  const set = (db.jeopardySets || []).find((s) => s.id === req.params.setId);
  if (!set) return res.status(404).json({ error: 'Jeopardy set not found.' });
  const cat = set.categories.find((c) => c.id === req.params.catId);
  if (!cat) return res.status(404).json({ error: 'Category not found.' });
  const { title, isGolden } = req.body || {};
  if (title !== undefined) cat.title = String(title).trim() || cat.title;
  if (isGolden === true) {
    // Make this the sole Golden Category (₱500 once per board; standard categories have ₱50/₱100/₱200 only)
    let movedJackpot = null;
    for (const c of set.categories) {
      if (c.id !== cat.id) {
        c.isGolden = false;
        const idx500 = (c.questions || []).findIndex((q) => Number(q.value) === 500);
        if (idx500 !== -1) {
          if (!movedJackpot) movedJackpot = c.questions[idx500];
          c.questions.splice(idx500, 1);
        }
      }
    }
    cat.isGolden = true;
    if (!Array.isArray(cat.questions)) cat.questions = [];
    if (!cat.questions.some((q) => Number(q.value) === 500)) {
      cat.questions.push(
        movedJackpot || {
          id: generateId('jq'),
          value: 500,
          prompt: `Golden ₱500 Jackpot question for ${cat.title}`,
          answer: 'Sample Answer',
          hint: '',
        }
      );
    }
  }
  saveStore();
  res.json({ category: cat, set });
});

app.put(
  '/api/admin/jeopardy-sets/:setId/categories/:catId/questions/:qId',
  requireAdmin,
  (req, res) => {
    const db = getDb();
    const set = (db.jeopardySets || []).find((s) => s.id === req.params.setId);
    if (!set) return res.status(404).json({ error: 'Jeopardy set not found.' });
    const cat = set.categories.find((c) => c.id === req.params.catId);
    if (!cat) return res.status(404).json({ error: 'Category not found.' });
    const q = cat.questions.find((item) => item.id === req.params.qId);
    if (!q) return res.status(404).json({ error: 'Question not found.' });

    const { prompt, answer, hint, value } = req.body || {};
    if (prompt !== undefined) q.prompt = String(prompt).trim() || q.prompt;
    if (answer !== undefined) q.answer = String(answer).trim() || q.answer;
    if (hint !== undefined) q.hint = String(hint).trim();
    if (value !== undefined && [50, 100, 200, 500].includes(Number(value))) {
      q.value = Number(value);
    }
    saveStore();
    res.json({ question: q, set });
  }
);

// ---------- ADMIN-ONLY LIVE ROOM MANAGEMENT ----------

app.get('/api/admin/rooms', requireAdmin, (_req, res) => {
  res.json({ rooms: listRooms() });
});

app.post('/api/admin/rooms', requireAdmin, (req, res) => {
  const { name, gameMode, categoryId, jeopardySetId, playMode } = req.body || {};
  const room = createRoom({
    name,
    gameMode,
    categoryId,
    jeopardySetId,
    playMode,
    hostAdmin: req.admin,
  });
  res.status(201).json({ room: getAdminRoomState(room) });
});

app.get('/api/admin/rooms/:code', requireAdmin, (req, res) => {
  const room = getRoom(req.params.code);
  if (!room) return res.status(404).json({ error: 'Room not found.' });
  res.json({ room: getAdminRoomState(room) });
});

app.delete('/api/admin/rooms/:code', requireAdmin, (req, res) => {
  const room = getRoom(req.params.code);
  if (!room) return res.status(404).json({ error: 'Room not found.' });
  io.to(`room:${room.code}`).emit('room:closed', { code: room.code });
  deleteRoom(room.code);
  res.json({ ok: true });
});

// ---------- SOCKET.IO REAL-TIME ENGINE ----------

io.on('connection', (socket) => {
  // 1. Guest joins as a player (NO LOGIN NEEDED)
  socket.on('player:join', ({ code, name, avatar, playerId }, cb = () => {}) => {
    const room = getRoom(code);
    if (!room) {
      return cb({ error: 'Room not found. Check the 4-character room code!' });
    }
    const result = addOrReconnectPlayer(room, {
      playerId,
      name,
      avatar,
      socketId: socket.id,
      isManual: false,
    });
    if (result.error) {
      return cb({ error: result.error });
    }

    socket.data.role = 'player';
    socket.data.roomCode = room.code;
    socket.data.playerId = result.player.id;
    socket.join(`room:${room.code}`);

    broadcastRoomState(room);
    cb({ ok: true, player: result.player, room: getPublicRoomState(room) });
  });

  // 2. Player presses the BUZZER!
  socket.on('player:buzz', ({ code, playerId }, cb = () => {}) => {
    const room = getRoom(code || socket.data.roomCode);
    if (!room) return cb({ error: 'Room not found.' });
    const pid = playerId || socket.data.playerId;
    const result = recordBuzz(room, pid);
    if (!result.ok) {
      return cb({ error: result.reason, buzz: result.buzz || null });
    }

    // Notify everyone immediately of the buzz event for instant sound/UI feedback
    io.to(`room:${room.code}`).emit('buzzer:hit', {
      buzz: result.buzz,
      isFirst: result.isFirst,
    });
    io.to(`room:${room.code}:admin`).emit('buzzer:hit', {
      buzz: result.buzz,
      isFirst: result.isFirst,
    });

    broadcastRoomState(room);
    cb({ ok: true, buzz: result.buzz, isFirst: result.isFirst });
  });

  // 3. Stage / Question View (TV / Projector — NO LOGIN NEEDED, NEVER receives hidden answers)
  socket.on('stage:join', ({ code }, cb = () => {}) => {
    const room = getRoom(code);
    if (!room) return cb({ error: 'Room not found.' });
    socket.data.role = 'stage';
    socket.data.roomCode = room.code;
    socket.join(`room:${room.code}`);
    cb({ ok: true, room: getPublicRoomState(room) });
  });

  // 4. Admin Host connects (REQUIRES VALID ADMIN JWT)
  socket.on('admin:join', ({ code, token }, cb = () => {}) => {
    const admin = verifyAdminToken(token);
    if (!admin) return cb({ error: 'Unauthorized: Admin login required.' });

    const room = getRoom(code);
    if (!room) return cb({ error: 'Room not found.' });

    socket.data.role = 'admin';
    socket.data.admin = admin;
    socket.data.roomCode = room.code;
    socket.join(`room:${room.code}:admin`);

    cb({ ok: true, room: getAdminRoomState(room) });
  });

  // Helper to authorize admin socket actions
  function withAdminRoom(payload, cb, handler) {
    const admin = socket.data.admin || verifyAdminToken(payload?.token);
    if (!admin) return cb({ error: 'Unauthorized: Admin login required.' });
    const room = getRoom(payload?.code || payload?.roomCode || socket.data.roomCode);
    if (!room) return cb({ error: 'Room not found.' });
    handler(room, admin);
    broadcastRoomState(room);
    cb({ ok: true, room: getAdminRoomState(room) });
  }

  socket.on('admin:buzzer-open', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      openBuzzer(room, { clearExisting: payload?.clearExisting !== false });
      io.to(`room:${room.code}`).emit('buzzer:state', { open: true });
    });
  });

  socket.on('admin:buzzer-close', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      closeBuzzer(room);
      io.to(`room:${room.code}`).emit('buzzer:state', { open: false });
    });
  });

  socket.on('admin:buzzer-clear', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      clearBuzzes(room);
    });
  });

  socket.on('admin:set-question', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      setQuestionIndex(room, payload.index);
      if (payload.autoShow !== undefined) {
        room.questionVisible = Boolean(payload.autoShow);
      }
    });
  });

  socket.on('admin:toggle-question', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      room.questionVisible =
        payload.visible !== undefined ? Boolean(payload.visible) : !room.questionVisible;
    });
  });

  socket.on('admin:toggle-answer', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      room.answerRevealed =
        payload.revealed !== undefined ? Boolean(payload.revealed) : !room.answerRevealed;
      if (room.answerRevealed) {
        room.questionVisible = true;
        room.buzzerOpen = false;
      }
      // Track done/used status for Classic Trivia (revealing marks done; un-revealing reverts it)
      if (room.gameMode === 'buzzer-trivia') {
        const current = getCurrentQuestion(room);
        if (current?.question?.id) {
          markTriviaQuestionUsed(room, current.question.id, room.answerRevealed);
        }
      }
    });
  });

  socket.on('admin:toggle-trivia-used', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      const targetId = payload?.questionId || getCurrentQuestion(room)?.question?.id;
      if (targetId) {
        markTriviaQuestionUsed(room, targetId, Boolean(payload?.used));
        if (!payload?.used) {
          const current = getCurrentQuestion(room);
          if (current?.question?.id === targetId) {
            room.answerRevealed = false;
          }
        }
      }
    });
  });

  socket.on('admin:reset-used-trivia', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      resetUsedTriviaQuestions(room);
      room.answerRevealed = false;
    });
  });

  socket.on('admin:toggle-hint', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      room.hintVisible =
        payload.visible !== undefined ? Boolean(payload.visible) : !room.hintVisible;
    });
  });

  socket.on('admin:set-category', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      setRoomCategory(room, payload.categoryId);
    });
  });

  socket.on('admin:set-mode', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      setRoomGameMode(room, payload.gameMode);
    });
  });

  // ---------- STAGE DISPLAY & HOLIDAY COVER CONTROLS (ADMIN-ONLY) ----------

  socket.on('stage:set-display', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      setStageDisplay(room, payload?.stageDisplay);
    });
  });

  socket.on('stage:set-cover-animation', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      setCoverAnimated(room, payload?.animated);
    });
  });

  socket.on('stage:set-cover-theme', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      setCoverTheme(room, payload?.theme);
    });
  });

  socket.on('stage:replay-cover-intro', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      replayCoverIntro(room);
    });
  });

  socket.on('admin:adjust-score', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      adjustPlayerScore(room, payload.playerId, payload.delta);
    });
  });

  // For single-screen / host-driven mode: add a manual player or team
  socket.on('admin:add-manual-player', (payload, cb = () => {}) => {
    const admin = socket.data.admin || verifyAdminToken(payload?.token);
    if (!admin) return cb({ error: 'Unauthorized.' });
    const room = getRoom(payload?.code || socket.data.roomCode);
    if (!room) return cb({ error: 'Room not found.' });
    const res = addOrReconnectPlayer(room, {
      name: payload.name,
      avatar: payload.avatar,
      isManual: true,
    });
    if (res.error) return cb({ error: res.error });
    broadcastRoomState(room);
    cb({ ok: true, player: res.player, room: getAdminRoomState(room) });
  });

  socket.on('admin:remove-player', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      removePlayer(room, payload.playerId);
    });
  });

  // ---------- HOLIDAY JEOPARDY REAL-TIME EVENTS ----------

  // Select a tile: allowed from Stage View (TV/laptop tap) OR Admin Host View
  socket.on('jeopardy:select-tile', (payload, cb = () => {}) => {
    const code = payload?.code || socket.data.roomCode;
    const room = getRoom(code);
    if (!room) return cb({ error: 'Room not found.' });

    const isStageInRoom =
      socket.data.role === 'stage' && socket.data.roomCode === room.code;
    const isAdmin = Boolean(socket.data.admin || verifyAdminToken(payload?.token));
    if (!isStageInRoom && !isAdmin) {
      return cb({ error: 'Only Stage View or an Admin Host can select a Jeopardy tile.' });
    }

    const result = selectJeopardyTile(room, {
      categoryId: payload?.categoryId,
      questionId: payload?.questionId,
    });
    if (!result.ok) {
      return cb({ error: result.error });
    }

    io.to(`room:${room.code}`).emit('jeopardy:tile-selected', {
      questionId: result.tile.questionId,
      value: result.tile.value,
      categoryTitle: result.tile.categoryTitle,
    });
    io.to(`room:${room.code}:admin`).emit('jeopardy:tile-selected', {
      questionId: result.tile.questionId,
      value: result.tile.value,
      categoryTitle: result.tile.categoryTitle,
    });

    if (room.buzzerOpen) {
      io.to(`room:${room.code}`).emit('buzzer:state', { open: true });
    }

    broadcastRoomState(room);
    cb({
      ok: true,
      room: isAdmin ? getAdminRoomState(room) : getPublicRoomState(room),
    });
  });

  // Return to board (marks tile used by default; pass markUsed: false to undo accidental tap)
  socket.on('jeopardy:return-to-board', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      returnJeopardyToBoard(room, { markUsed: payload?.markUsed !== false });
    });
  });

  // Award or deduct Peso winnings + optional reveal or re-open buzzer for steals
  socket.on('jeopardy:award-winnings', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      const { playerId, delta = 0, outcome = 'correct', reopenBuzzer = false, revealAnswer = false } =
        payload || {};
      if (playerId && Number(delta) !== 0) {
        adjustPlayerScore(room, playerId, Number(delta));
      }
      if (outcome === 'correct') {
        closeBuzzer(room);
        if (revealAnswer) {
          room.answerRevealed = true;
        }
      } else if (outcome === 'wrong' && reopenBuzzer) {
        openBuzzer(room, { clearExisting: true });
        io.to(`room:${room.code}`).emit('buzzer:state', { open: true });
      }
      io.to(`room:${room.code}`).emit('jeopardy:outcome', {
        outcome,
        playerId,
        delta: Number(delta),
      });
      io.to(`room:${room.code}:admin`).emit('jeopardy:outcome', {
        outcome,
        playerId,
        delta: Number(delta),
      });
    });
  });

  socket.on('jeopardy:switch-set', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      switchJeopardySet(room, payload?.setId);
    });
  });

  socket.on('jeopardy:reset-board', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      resetJeopardyBoard(room);
    });
  });

  socket.on('jeopardy:toggle-auto-unlock', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      setJeopardyAutoUnlock(room, payload?.enabled);
    });
  });

  // ---------- GUESS THE POT MONEY REAL-TIME EVENTS ----------

  // Guest submits or updates their own Pot Money guess (no admin login needed)
  socket.on('pot:submit-guess', (payload, cb = () => {}) => {
    const code = payload?.code || socket.data.roomCode;
    const room = getRoom(code);
    if (!room) return cb({ error: 'Room not found.' });
    const res = submitPotGuess(room, {
      playerId: payload?.playerId || socket.data.playerId || null,
      name: payload?.name,
      avatar: payload?.avatar,
      guess: payload?.guess,
      isManual: false,
    });
    if (res.error) return cb({ error: res.error });
    broadcastRoomState(room);
    cb({ ok: true, entry: res.entry, room: getPublicRoomState(room) });
  });

  // Admin manually adds or updates an entry for any guest
  socket.on('pot:admin-add-entry', (payload, cb = () => {}) => {
    const admin = socket.data.admin || verifyAdminToken(payload?.token);
    if (!admin) return cb({ error: 'Unauthorized: Admin login required.' });
    const room = getRoom(payload?.code || payload?.roomCode || socket.data.roomCode);
    if (!room) return cb({ error: 'Room not found.' });
    const res = submitPotGuess(room, {
      name: payload?.name,
      avatar: payload?.avatar,
      guess: payload?.guess,
      isManual: true,
    });
    if (res.error) return cb({ error: res.error });
    broadcastRoomState(room);
    cb({ ok: true, entry: res.entry, room: getAdminRoomState(room) });
  });

  socket.on('pot:admin-remove-entry', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      removePotEntry(room, payload?.entryId);
    });
  });

  socket.on('pot:admin-set-actual', (payload, cb = () => {}) => {
    const admin = socket.data.admin || verifyAdminToken(payload?.token);
    if (!admin) return cb({ error: 'Unauthorized: Admin login required.' });
    const room = getRoom(payload?.code || payload?.roomCode || socket.data.roomCode);
    if (!room) return cb({ error: 'Room not found.' });
    const res = setPotActualAmount(room, payload?.amount);
    if (res.error) return cb({ error: res.error });
    broadcastRoomState(room);
    cb({ ok: true, room: getAdminRoomState(room) });
  });

  socket.on('pot:admin-toggle-entries', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      setPotEntriesOpen(room, payload?.open);
    });
  });

  // Start the dramatic spotlight hover animation -> auto-reveals winner + 2nd + 3rd after 4.8s
  socket.on('pot:admin-start-reveal', (payload, cb = () => {}) => {
    const admin = socket.data.admin || verifyAdminToken(payload?.token);
    if (!admin) return cb({ error: 'Unauthorized: Admin login required.' });
    const room = getRoom(payload?.code || payload?.roomCode || socket.data.roomCode);
    if (!room) return cb({ error: 'Room not found.' });

    const res = startPotReveal(room);
    if (res.error) return cb({ error: res.error });

    const expectedTick = res.revealTick;
    broadcastRoomState(room);
    cb({ ok: true, room: getAdminRoomState(room) });

    // After 4.8s of suspenseful name-hover animation on Stage, reveal official pot & podium!
    setTimeout(() => {
      const liveRoom = getRoom(room.code);
      if (
        liveRoom &&
        liveRoom.potMoney?.status === 'revealing' &&
        liveRoom.potMoney?.revealTick === expectedTick
      ) {
        finalizePotReveal(liveRoom);
        io.to(`room:${liveRoom.code}`).emit('pot:revealed', { revealTick: expectedTick });
        io.to(`room:${liveRoom.code}:admin`).emit('pot:revealed', { revealTick: expectedTick });
        broadcastRoomState(liveRoom);
      }
    }, 4800);
  });

  socket.on('pot:admin-finalize-now', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      finalizePotReveal(room);
      io.to(`room:${room.code}`).emit('pot:revealed', {
        revealTick: room.potMoney?.revealTick || 0,
      });
    });
  });

  socket.on('pot:admin-reset', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      resetPotMoney(room, { clearEntries: Boolean(payload?.clearEntries) });
    });
  });

  socket.on('pot:admin-award-prize', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      awardPotPrize(room, {
        entryId: payload?.entryId,
        amount: payload?.amount,
      });
    });
  });

  // ---------- 10 HIDDEN TREASURES REAL-TIME EVENTS ----------

  socket.on('treasures:toggle', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      const updated = toggleHiddenTreasure(room, {
        tileId: payload?.tileId,
        claimed: payload?.claimed,
        claimedBy: payload?.claimedBy,
        playerId: payload?.playerId,
      });
      if (updated?.claimed) {
        io.to(`room:${room.code}`).emit('treasures:claimed', {
          tileId: updated.id,
          value: updated.value,
        });
      }
    });
  });

  socket.on('treasures:reset', (payload, cb = () => {}) => {
    withAdminRoom(payload, cb, (room) => {
      resetHiddenTreasures(room);
    });
  });

  socket.on('disconnect', () => {
    const affected = markSocketDisconnected(socket.id);
    for (const room of affected) {
      broadcastRoomState(room);
    }
  });
});

// Serve built client in production
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

server.listen(PORT, '0.0.0.0', () => {
  const lanIp = getLocalLanIp();
  console.log(`\n🎄 Festive HostDeck Server running!`);
  console.log(`   Local:   http://localhost:${PORT}`);
  console.log(`   Network: http://${lanIp}:${PORT}\n`);
});
