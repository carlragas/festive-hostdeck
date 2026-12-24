import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Zap, Lock, Trophy, LogOut, Sparkles, CheckCircle2, Coins } from 'lucide-react';
import { getSocket } from '../lib/socket';
import { playBuzzSound, playUnlockSound } from '../lib/sound';
import { AVATARS } from '../lib/avatars';
import { formatPesoExact, formatCloseness } from '../components/PotMoneyStage';

export default function PlayerView() {
  const { code } = useParams();
  const roomCode = (code || '').toUpperCase();
  const location = useLocation();
  const navigate = useNavigate();

  const [player, setPlayer] = useState(null);
  const [room, setRoom] = useState(null);
  const [error, setError] = useState('');
  const [closedMessage, setClosedMessage] = useState('');
  const [joining, setJoining] = useState(false);

  // Quick join form when landing directly on /play/:code (e.g., via QR scan)
  const [nameInput, setNameInput] = useState(
    location.state?.name || localStorage.getItem('xmas2026_player_name') || ''
  );
  const [avatarInput, setAvatarInput] = useState(
    location.state?.avatar || localStorage.getItem('xmas2026_player_avatar') || '🎅'
  );
  const [pressedVisual, setPressedVisual] = useState(false);
  const [potGuessInput, setPotGuessInput] = useState('');
  const [potSubmitting, setPotSubmitting] = useState(false);
  const [potMessage, setPotMessage] = useState('');

  const playerRef = useRef(null);
  const roomRef = useRef(null);
  playerRef.current = player;
  roomRef.current = room;

  const sessionKey = `xmas2026_pid_${roomCode}`;

  const joinRoom = useCallback(
    (displayName, chosenAvatar, existingPlayerId) => {
      const socket = getSocket();
      setJoining(true);
      setError('');
      socket.emit(
        'player:join',
        {
          code: roomCode,
          name: displayName,
          avatar: chosenAvatar,
          playerId: existingPlayerId || sessionStorage.getItem(sessionKey) || undefined,
        },
        (res) => {
          setJoining(false);
          if (res?.error) {
            setError(res.error);
            return;
          }
          sessionStorage.setItem(sessionKey, res.player.id);
          localStorage.setItem('xmas2026_player_name', res.player.name);
          localStorage.setItem('xmas2026_player_avatar', res.player.avatar);
          setPlayer(res.player);
          setRoom(res.room);
        }
      );
    },
    [roomCode, sessionKey]
  );

  // Auto-join if navigated from HomeJoin or reconnecting in same tab
  useEffect(() => {
    const savedId = sessionStorage.getItem(sessionKey);
    if (location.state?.name) {
      joinRoom(location.state.name, location.state.avatar || avatarInput, savedId);
    } else if (savedId && nameInput) {
      joinRoom(nameInput, avatarInput, savedId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode]);

  // Socket listeners
  useEffect(() => {
    const socket = getSocket();

    const onRoomState = (nextRoom) => {
      if (nextRoom.code !== roomCode) return;
      setRoom(nextRoom);
      if (playerRef.current) {
        const updatedMe = nextRoom.players.find((p) => p.id === playerRef.current.id);
        if (updatedMe) setPlayer(updatedMe);
      }
    };

    const onBuzzerState = ({ open }) => {
      if (open) playUnlockSound();
    };

    const onBuzzerHit = ({ buzz, isFirst }) => {
      if (playerRef.current && buzz.playerId === playerRef.current.id) {
        playBuzzSound(isFirst);
      }
    };

    const onRoomClosed = () => {
      setClosedMessage('The host has ended this game room. Merry Christmas!');
    };

    const onReconnect = () => {
      const savedId = sessionStorage.getItem(sessionKey);
      if (playerRef.current && savedId) {
        joinRoom(playerRef.current.name, playerRef.current.avatar, savedId);
      }
    };

    socket.on('room:state', onRoomState);
    socket.on('buzzer:state', onBuzzerState);
    socket.on('buzzer:hit', onBuzzerHit);
    socket.on('room:closed', onRoomClosed);
    socket.on('connect', onReconnect);

    return () => {
      socket.off('room:state', onRoomState);
      socket.off('buzzer:state', onBuzzerState);
      socket.off('buzzer:hit', onBuzzerHit);
      socket.off('room:closed', onRoomClosed);
      socket.off('connect', onReconnect);
    };
  }, [roomCode, sessionKey, joinRoom]);

  const handleBuzz = useCallback(() => {
    const currentRoom = roomRef.current;
    const currentPlayer = playerRef.current;
    if (!currentRoom || !currentPlayer || !currentRoom.buzzerOpen) return;

    const alreadyBuzzed = currentRoom.buzzes.some((b) => b.playerId === currentPlayer.id);
    if (alreadyBuzzed) return;

    setPressedVisual(true);
    setTimeout(() => setPressedVisual(false), 180);

    if (navigator.vibrate) {
      navigator.vibrate(45);
    }

    const socket = getSocket();
    socket.emit('player:buzz', { code: roomCode, playerId: currentPlayer.id });
  }, [roomCode]);

  // Allow desktop spacebar to buzz!
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space' && playerRef.current && roomRef.current?.buzzerOpen) {
        e.preventDefault();
        handleBuzz();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBuzz]);

  if (closedMessage) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="festive-card rounded-3xl p-8 max-w-md w-full text-center space-y-4">
          <div className="text-5xl">🎄</div>
          <h2 className="font-display text-2xl font-bold text-amber-200">Game Ended</h2>
          <p className="text-emerald-100/85">{closedMessage}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 rounded-2xl bg-amber-400 text-emerald-950 font-bold cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  // If guest scanned QR directly and hasn't joined yet
  if (!player || !room) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="festive-card rounded-3xl p-6 sm:p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-bold tracking-widest mb-2">
              ROOM {roomCode}
            </span>
            <h1 className="font-display text-3xl font-bold text-white">Enter Your Name</h1>
            <p className="text-sm text-emerald-200/75 mt-1">
              No account needed — jump right into the game!
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              joinRoom(nameInput, avatarInput);
            }}
            className="space-y-4"
          >
            <input
              type="text"
              maxLength={28}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your Name / Team Name"
              className="w-full px-4 py-3 rounded-2xl bg-emerald-950/80 border border-emerald-700 focus:border-amber-400 focus:outline-none text-white"
            />
            <div className="grid grid-cols-6 gap-2 max-h-44 overflow-y-auto pr-1">
              {AVATARS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setAvatarInput(item)}
                  className={`text-2xl py-2 rounded-xl border transition cursor-pointer ${
                    avatarInput === item
                      ? 'bg-amber-400/25 border-amber-300 scale-105'
                      : 'bg-emerald-950/60 border-emerald-800'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            {error && (
              <div className="rounded-xl bg-red-950/80 border border-red-500/50 px-3 py-2 text-sm text-red-200">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={joining}
              className="w-full py-3.5 rounded-2xl font-display font-bold text-lg bg-gradient-to-r from-red-600 to-amber-500 text-white cursor-pointer disabled:opacity-60"
            >
              {joining ? 'Joining...' : 'Join Room'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const myBuzz = room.buzzes.find((b) => b.playerId === player.id);
  const firstBuzz = room.buzzes[0] || null;
  const iAmFirst = myBuzz?.order === 1;
  const canBuzz = room.buzzerOpen && !myBuzz;

  const myRank = room.players.findIndex((p) => p.id === player.id) + 1;
  const isJeopardy = room.gameMode === 'holiday-jeopardy';
  const isPotMoney = room.gameMode === 'pot-money';
  const isTreasures = room.gameMode === 'hidden-treasures';
  const treasures = room.hiddenTreasures || [];
  const activeJeopardyTile = isJeopardy ? room.jeopardy?.activeTile || null : null;
  const pot = room.potMoney || { entriesOpen: true, status: 'collecting', entries: [], rankings: [] };
  const myPotEntry = isPotMoney
    ? (pot.entries || []).find(
        (e) => e.playerId === player.id || e.name.toLowerCase() === player.name.toLowerCase()
      )
    : null;
  const myPotRanking = isPotMoney
    ? (pot.rankings || []).find(
        (r) => r.playerId === player.id || r.name.toLowerCase() === player.name.toLowerCase()
      )
    : null;

  const handleSubmitPotGuess = (e) => {
    e.preventDefault();
    if (potGuessInput.trim() === '') return;
    setPotSubmitting(true);
    setPotMessage('');
    const socket = getSocket();
    socket.emit(
      'pot:submit-guess',
      {
        code: roomCode,
        playerId: player.id,
        name: player.name,
        avatar: player.avatar,
        guess: Number(potGuessInput),
      },
      (res) => {
        setPotSubmitting(false);
        if (res?.error) {
          setPotMessage(res.error);
        } else {
          setPotMessage('Your guess is locked in! Watch the big screen!');
        }
      }
    );
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col justify-between p-4 max-w-lg mx-auto">
      {/* Top Player HUD */}
      <header className="festive-card rounded-2xl px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-3xl shrink-0">{player.avatar}</span>
          <div className="min-w-0">
            <div className="font-display font-bold text-white truncate">{player.name}</div>
            <div className="text-xs text-emerald-300/80 flex items-center gap-2">
              <span>Room {room.code}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                <Trophy className="w-3 h-3" />{' '}
                {isJeopardy
                  ? `Winnings: ₱${Number(player.score || 0).toLocaleString('en-PH')}`
                  : `${player.score} pts`}{' '}
                (#{myRank})
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => {
            sessionStorage.removeItem(sessionKey);
            navigate('/');
          }}
          title="Leave Room"
          className="p-2 rounded-xl bg-emerald-950/70 hover:bg-red-900/60 text-emerald-200 hover:text-white transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Active Category & Game Mode Banner */}
      <div className="mt-3 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-900/75 border border-amber-300/30 text-xs font-semibold text-amber-100">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>
            {isJeopardy
              ? room.jeopardy?.setName || 'Holiday Jeopardy'
              : isPotMoney
                ? 'Guess the Pot Money'
                : isTreasures
                  ? '10 Hidden Treasures'
                  : room.category?.name || 'Waiting for category...'}
          </span>
          <span className="text-emerald-400">•</span>
          <span className="uppercase tracking-wider text-emerald-200">
            {room.gameMode === 'buzzer-trivia'
              ? 'Buzzer Mode'
              : isJeopardy
                ? 'Jeopardy'
                : isPotMoney
                  ? 'Pot Money'
                  : isTreasures
                    ? 'Treasures'
                    : room.gameMode}
          </span>
        </div>
      </div>

      {/* Dynamic Game Area — switches automatically based on what Admin set */}
      {room.gameMode === 'buzzer-trivia' || isJeopardy ? (
        <main className="flex-1 flex flex-col items-center justify-center py-4 gap-5">
          {/* Question / Tile Preview Card */}
          {isJeopardy ? (
            activeJeopardyTile ? (
              <div className="w-full festive-card rounded-2xl p-4 text-center border-amber-300/40 bg-blue-950/60">
                <div className="flex items-center justify-center gap-2 mb-1.5">
                  <span className="text-[11px] uppercase tracking-widest font-bold text-amber-200">
                    {activeJeopardyTile.categoryTitle}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-display font-bold text-xs">
                    ₱{Number(activeJeopardyTile.value).toLocaleString('en-PH')}
                  </span>
                </div>
                <p className="text-base sm:text-lg font-semibold text-white leading-snug">
                  {activeJeopardyTile.prompt}
                </p>
                {activeJeopardyTile.hint && (
                  <p className="mt-2 text-xs text-amber-200/90 bg-amber-500/15 rounded-lg px-3 py-1.5 inline-block">
                    💡 Hint: {activeJeopardyTile.hint}
                  </p>
                )}
                {activeJeopardyTile.answer && (
                  <div className="mt-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-3 py-2 text-sm font-bold text-emerald-200">
                    Answer: {activeJeopardyTile.answer}
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full festive-card rounded-2xl p-5 text-center space-y-1.5">
                <div className="text-3xl">🎄</div>
                <p className="font-display text-lg font-bold text-amber-200">
                  Picking a category on the big screen...
                </p>
                <p className="text-xs text-emerald-200/75">
                  Get your finger ready! Anyone can buzz in once a tile opens.
                </p>
              </div>
            )
          ) : room.questionVisible && room.currentQuestion ? (
            <div className="w-full festive-card rounded-2xl p-4 text-center">
              <div className="text-[11px] uppercase tracking-widest font-bold text-amber-300/90 mb-1">
                ₱{room.currentQuestion.points} Pesos
              </div>
              <p className="text-base sm:text-lg font-semibold text-white leading-snug">
                {room.currentQuestion.prompt}
              </p>
              {room.currentQuestion.hint && (
                <p className="mt-2 text-xs text-amber-200/90 bg-amber-500/15 rounded-lg px-3 py-1.5 inline-block">
                  💡 Hint: {room.currentQuestion.hint}
                </p>
              )}
              {room.currentQuestion.answer && (
                <div className="mt-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-3 py-2 text-sm font-bold text-emerald-200">
                  Answer: {room.currentQuestion.answer}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center px-4">
              <p className="text-sm text-emerald-200/75">
                Watch the big screen & get your finger ready!
              </p>
            </div>
          )}

          {/* GIANT BUZZER BUTTON */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              disabled={!canBuzz}
              onPointerDown={handleBuzz}
              className={`buzzer-btn w-60 h-60 sm:w-68 sm:h-68 flex flex-col items-center justify-center text-center cursor-pointer ${
                iAmFirst
                  ? 'buzzer-btn-winner'
                  : canBuzz
                    ? `buzzer-btn-ready animate-pulse-glow ${pressedVisual ? 'pressed' : ''}`
                    : 'buzzer-btn-locked cursor-not-allowed'
              }`}
            >
              {iAmFirst ? (
                <>
                  <CheckCircle2 className="w-14 h-14 text-emerald-950 mb-1" />
                  <span className="font-display text-3xl font-bold text-emerald-950 tracking-wide">
                    YOU&apos;RE #1!
                  </span>
                  <span className="text-xs font-bold text-emerald-950/80 mt-1">
                    {myBuzz.reactionMs} ms
                  </span>
                </>
              ) : myBuzz ? (
                <>
                  <Zap className="w-12 h-12 text-amber-300 mb-1" />
                  <span className="font-display text-2xl font-bold text-white">
                    BUZZED #{myBuzz.order}
                  </span>
                  <span className="text-xs text-amber-200 mt-1">+{myBuzz.deltaMs} ms</span>
                </>
              ) : room.buzzerOpen ? (
                <>
                  <Zap className="w-14 h-14 text-amber-200 mb-1 drop-shadow" />
                  <span className="font-display text-4xl font-bold text-white tracking-wider drop-shadow">
                    BUZZ!
                  </span>
                  <span className="text-xs font-semibold text-amber-100/90 mt-1">
                    TAP OR PRESS SPACE
                  </span>
                </>
              ) : (
                <>
                  <Lock className="w-12 h-12 text-gray-300/70 mb-1.5" />
                  <span className="font-display text-2xl font-bold text-gray-200/90">
                    WAIT...
                  </span>
                  <span className="text-xs text-gray-300/70 mt-1">Buzzer Locked</span>
                </>
              )}
            </button>
          </div>

          {/* Live Winner Pill */}
          <div className="min-h-[44px] flex items-center justify-center w-full">
            {firstBuzz ? (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-400/20 border border-amber-300/40 text-sm font-semibold text-amber-100">
                <span>{firstBuzz.avatar}</span>
                <span>
                  {firstBuzz.playerId === player.id
                    ? 'You buzzed in first!'
                    : `${firstBuzz.playerName} buzzed in first!`}
                </span>
              </div>
            ) : room.buzzerOpen ? (
              <span className="text-xs font-semibold text-emerald-300 uppercase tracking-widest">
                Buzzer is LIVE — Be the fastest!
              </span>
            ) : (
              <span className="text-xs text-emerald-300/60">
                Waiting for {room.hostName} to unlock buzzers...
              </span>
            )}
          </div>
        </main>
      ) : isPotMoney ? (
        <main className="flex-1 flex flex-col items-center justify-center py-4 gap-4">
          {pot.status === 'revealed' && pot.actualAmount !== null ? (
            <div className="w-full festive-card rounded-3xl p-6 text-center space-y-4 border-amber-300/60">
              <div className="text-xs uppercase tracking-widest font-bold text-amber-300">
                Official Christmas Pot Total
              </div>
              <div className="font-display text-4xl font-extrabold text-amber-300">
                {formatPesoExact(pot.actualAmount)}
              </div>
              {pot.rankings?.[0] && (
                <div className="rounded-2xl bg-amber-400/20 border border-amber-300/60 p-4 space-y-1">
                  <div className="text-xs uppercase tracking-wider font-bold text-yellow-200">
                    🏆 Closest Winner
                  </div>
                  <div className="font-display text-2xl font-bold text-white">
                    {pot.rankings[0].avatar} {pot.rankings[0].name}
                  </div>
                  <div className="text-sm font-semibold text-amber-200">
                    Guessed {formatPesoExact(pot.rankings[0].guess)} •{' '}
                    {formatCloseness(pot.rankings[0])}
                  </div>
                </div>
              )}
              {myPotRanking && (
                <div className="rounded-xl bg-emerald-950/80 border border-emerald-700 p-3 text-sm text-emerald-100">
                  You placed <strong className="text-amber-300">#{myPotRanking.rank}</strong> with{' '}
                  <strong>{formatPesoExact(myPotRanking.guess)}</strong> —{' '}
                  {formatCloseness(myPotRanking)}
                </div>
              )}
            </div>
          ) : pot.status === 'revealing' ? (
            <div className="w-full festive-card rounded-3xl p-8 text-center space-y-3 border-amber-300/60 animate-pulse">
              <div className="text-5xl">✨💰✨</div>
              <h2 className="font-display text-2xl font-bold text-amber-200">
                Finding the Closest Guess!
              </h2>
              <p className="text-sm text-emerald-200/85">
                Look at the big screen — the spotlight is picking the winner!
              </p>
              {myPotEntry && (
                <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-950/80 border border-amber-300/40 text-sm font-bold text-amber-200">
                  Your Guess: {formatPesoExact(myPotEntry.guess)}
                </div>
              )}
            </div>
          ) : (
            <div className="w-full festive-card rounded-3xl p-6 space-y-4">
              <div className="text-center space-y-1">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-400/20 border border-amber-300/50 flex items-center justify-center text-2xl">
                  💰
                </div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Guess the Pot Money!
                </h2>
                <p className="text-xs text-emerald-200/80">
                  How much total cash do you think is in the Christmas party pot?
                </p>
              </div>

              {myPotEntry && (
                <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/50 px-4 py-3 text-center">
                  <div className="text-[11px] uppercase tracking-widest font-bold text-emerald-200">
                    Your Current Guess
                  </div>
                  <div className="font-display text-3xl font-extrabold text-amber-300">
                    {formatPesoExact(myPotEntry.guess)}
                  </div>
                </div>
              )}

              {pot.entriesOpen ? (
                <form onSubmit={handleSubmitPotGuess} className="space-y-3">
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display font-bold text-2xl text-amber-300">
                      ₱
                    </span>
                    <input
                      type="number"
                      required
                      step="any"
                      min="0"
                      inputMode="decimal"
                      value={potGuessInput}
                      onChange={(e) => setPotGuessInput(e.target.value)}
                      placeholder="Enter your guess (e.g. 15000)"
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-emerald-950/85 border border-emerald-700 focus:border-amber-400 focus:outline-none text-white font-display text-xl font-bold"
                    />
                  </div>
                  {potMessage && (
                    <div className="text-xs text-center font-semibold text-amber-200">
                      {potMessage}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={potSubmitting}
                    className="w-full py-3.5 rounded-2xl font-display font-bold text-lg bg-gradient-to-r from-amber-500 to-yellow-400 text-emerald-950 shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Coins className="w-5 h-5" />
                    {potSubmitting
                      ? 'Saving...'
                      : myPotEntry
                        ? 'Update My Guess'
                        : 'Submit My Guess'}
                  </button>
                </form>
              ) : (
                <div className="rounded-2xl bg-emerald-950/80 border border-emerald-800 p-4 text-center text-sm text-amber-200">
                  <Lock className="w-5 h-5 mx-auto mb-1 text-amber-300" />
                  Submissions are locked — watch the big screen for the reveal!
                </div>
              )}
            </div>
          )}
        </main>
      ) : isTreasures ? (
        <main className="flex-1 flex flex-col items-center justify-center py-4 gap-4">
          <div className="w-full festive-card rounded-3xl p-5 space-y-4 text-center">
            <div className="text-4xl">🎁</div>
            <h2 className="font-display text-2xl font-bold text-amber-200">
              10 Hidden Treasures
            </h2>
            <div className="rounded-2xl bg-red-950/70 border border-amber-300/50 px-3 py-2 text-xs font-extrabold text-yellow-200 uppercase tracking-wide">
              ⚠️ Reminder: Maximum of 1 Card Per Person Only!
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-xl bg-amber-400/20 border border-yellow-300/60 p-2.5">
                <div className="text-[10px] font-bold uppercase text-yellow-200">★ Golden</div>
                <div className="font-display text-xl font-extrabold text-white">₱500</div>
                <div className="text-[11px] text-amber-200">
                  {treasures.filter((t) => t.tier === 'golden' && !t.claimed).length} / 1 left
                </div>
              </div>
              <div className="rounded-xl bg-blue-950/80 border border-amber-300/35 p-2.5">
                <div className="text-[10px] font-bold uppercase text-amber-200">Major</div>
                <div className="font-display text-xl font-extrabold text-amber-300">₱300</div>
                <div className="text-[11px] text-emerald-200">
                  {treasures.filter((t) => t.tier === 'major' && !t.claimed).length} / 3 left
                </div>
              </div>
              <div className="rounded-xl bg-blue-950/80 border border-amber-300/35 p-2.5">
                <div className="text-[10px] font-bold uppercase text-emerald-200">Classic</div>
                <div className="font-display text-xl font-extrabold text-amber-300">₱100</div>
                <div className="text-[11px] text-emerald-200">
                  {treasures.filter((t) => t.tier === 'classic' && !t.claimed).length} / 6 left
                </div>
              </div>
            </div>
            <p className="text-xs text-emerald-200/80">
              Hunt around the venue and bring your hidden card to the host to claim!
            </p>
          </div>
        </main>
      ) : (
        <main className="flex-1 flex items-center justify-center">
          <div className="festive-card rounded-3xl p-6 text-center max-w-sm">
            <div className="text-4xl mb-2">🖐️</div>
            <h2 className="font-display text-2xl font-bold text-amber-200">
              {room.gameMode} Mode
            </h2>
            <p className="text-sm text-emerald-200/80 mt-2">
              This game mode is coming soon! Watch the host screen for updates.
            </p>
          </div>
        </main>
      )}

      {/* Footer */}
      <footer className="text-center text-[11px] text-emerald-300/50 pb-1">
        Christmas 2026 Games • {room.players.length} player{room.players.length === 1 ? '' : 's'} in
        room
      </footer>
    </div>
  );
}
