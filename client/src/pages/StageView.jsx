import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Tv, Zap, Trophy, QrCode, Volume2, VolumeX, Sparkles, CheckCircle2 } from 'lucide-react';
import { getSocket } from '../lib/socket';
import { apiRequest } from '../lib/api';
import {
  playBuzzSound,
  playRevealSound,
  playUnlockSound,
  playTileSelectSound,
  playCorrectSound,
  playWrongSound,
} from '../lib/sound';
import QRCodeBox from '../components/QRCodeBox';
import JeopardyStage from '../components/JeopardyStage';
import CoverPage from '../components/CoverPage';
import PotMoneyStage from '../components/PotMoneyStage';
import HiddenTreasuresStage from '../components/HiddenTreasuresStage';

export default function StageView() {
  const { code } = useParams();
  const roomCode = (code || '').toUpperCase();

  const [room, setRoom] = useState(null);
  const [error, setError] = useState('');
  const [joinUrl, setJoinUrl] = useState('');
  const [showQr, setShowQr] = useState(true);
  const [soundOn, setSoundOn] = useState(true);

  const soundRef = useRef(true);
  const prevAnswerRef = useRef(false);
  soundRef.current = soundOn;

  useEffect(() => {
    apiRequest('/api/network-info')
      .then((info) => {
        const host =
          window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
            ? info.lanIp
            : window.location.hostname;
        const port = window.location.port || info.clientPort;
        const portSuffix = port && port !== '80' && port !== '443' ? `:${port}` : '';
        setJoinUrl(`${window.location.protocol}//${host}${portSuffix}/play/${roomCode}`);
      })
      .catch(() => {
        setJoinUrl(`${window.location.origin}/play/${roomCode}`);
      });
  }, [roomCode]);

  useEffect(() => {
    const socket = getSocket();

    const connectStage = () => {
      socket.emit('stage:join', { code: roomCode }, (res) => {
        if (res?.error) {
          setError(res.error);
        } else {
          setError('');
          setRoom(res.room);
          prevAnswerRef.current = Boolean(res.room?.answerRevealed);
        }
      });
    };

    connectStage();

    const onRoomState = (nextRoom) => {
      if (nextRoom.code !== roomCode) return;
      if (nextRoom.answerRevealed && !prevAnswerRef.current && soundRef.current) {
        playRevealSound();
      }
      prevAnswerRef.current = Boolean(nextRoom.answerRevealed);
      setRoom(nextRoom);
    };

    const onBuzzerHit = ({ isFirst }) => {
      if (soundRef.current) playBuzzSound(isFirst);
    };

    const onBuzzerState = ({ open }) => {
      if (open && soundRef.current) playUnlockSound();
    };

    const onTileSelected = () => {
      if (soundRef.current) playTileSelectSound();
    };

    const onJeopardyOutcome = ({ outcome }) => {
      if (!soundRef.current) return;
      if (outcome === 'correct') playCorrectSound();
      else if (outcome === 'wrong') playWrongSound();
    };

    const onTreasureClaimed = () => {
      if (soundRef.current) playCorrectSound();
    };

    const onClosed = () => {
      setError('This game room has been closed by the host.');
    };

    socket.on('room:state', onRoomState);
    socket.on('buzzer:hit', onBuzzerHit);
    socket.on('buzzer:state', onBuzzerState);
    socket.on('jeopardy:tile-selected', onTileSelected);
    socket.on('jeopardy:outcome', onJeopardyOutcome);
    socket.on('treasures:claimed', onTreasureClaimed);
    socket.on('room:closed', onClosed);
    socket.on('connect', connectStage);

    return () => {
      socket.off('room:state', onRoomState);
      socket.off('buzzer:hit', onBuzzerHit);
      socket.off('buzzer:state', onBuzzerState);
      socket.off('jeopardy:tile-selected', onTileSelected);
      socket.off('jeopardy:outcome', onJeopardyOutcome);
      socket.off('treasures:claimed', onTreasureClaimed);
      socket.off('room:closed', onClosed);
      socket.off('connect', connectStage);
    };
  }, [roomCode]);

  if (error) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <div className="festive-card rounded-3xl p-8 max-w-md text-center space-y-4">
          <div className="text-5xl">📺</div>
          <h1 className="font-display text-2xl font-bold text-amber-200">Stage View</h1>
          <p className="text-red-200">{error}</p>
          <Link
            to="/"
            className="inline-block px-5 py-2.5 rounded-xl bg-amber-400 text-emerald-950 font-bold"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center">
        <div className="text-amber-200 font-display text-xl animate-pulse">
          Connecting to Stage {roomCode}...
        </div>
      </div>
    );
  }

  const activeStageDisplay = room.stageDisplay || room.gameMode;

  if (activeStageDisplay === 'cover') {
    return (
      <div key="stage-cover" className="stage-crossfade">
        <CoverPage
          theme={room.coverTheme || 'classic'}
          animated={room.coverAnimated !== false}
          replayTick={room.coverReplayTick || 0}
        />
      </div>
    );
  }

  if (activeStageDisplay === 'hidden-treasures' || room.gameMode === 'hidden-treasures') {
    return (
      <div key="stage-treasures" className="stage-crossfade">
        <HiddenTreasuresStage
          room={room}
          soundOn={soundOn}
          onToggleSound={() => setSoundOn((v) => !v)}
        />
      </div>
    );
  }

  if (activeStageDisplay === 'pot-money' || room.gameMode === 'pot-money') {
    return (
      <div key="stage-pot-money" className="stage-crossfade">
        <PotMoneyStage
          room={room}
          joinUrl={joinUrl}
          showQr={showQr}
          onToggleQr={() => setShowQr((v) => !v)}
          soundOn={soundOn}
          onToggleSound={() => setSoundOn((v) => !v)}
        />
      </div>
    );
  }

  if (activeStageDisplay === 'holiday-jeopardy' || room.gameMode === 'holiday-jeopardy') {
    const handleSelectTile = (categoryId, questionId) => {
      const socket = getSocket();
      socket.emit('jeopardy:select-tile', {
        code: roomCode,
        categoryId,
        questionId,
      });
    };

    return (
      <div key="stage-jeopardy" className="stage-crossfade">
        <JeopardyStage
          room={room}
          joinUrl={joinUrl}
          showQr={showQr}
          onToggleQr={() => setShowQr((v) => !v)}
          soundOn={soundOn}
          onToggleSound={() => setSoundOn((v) => !v)}
          onSelectTile={handleSelectTile}
        />
      </div>
    );
  }

  const firstBuzz = room.buzzes[0] || null;
  const runnerUps = room.buzzes.slice(1, 5);

  return (
    <div
      key="stage-buzzer"
      className="stage-crossfade relative z-10 min-h-screen flex flex-col p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto gap-6"
    >
      {/* Stage Header */}
      <header className="festive-card rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-red-600/30 border border-amber-300/40 flex items-center justify-center text-2xl">
            🎄
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                {room.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-800/90 border border-emerald-500/40 text-xs font-semibold text-emerald-100">
                <Tv className="w-3 h-3 inline mr-1" />
                Question View
              </span>
            </div>
            <p className="text-xs sm:text-sm text-amber-200/90 font-medium">
              Category: <span className="font-bold">{room.category?.name || 'Not selected'}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-1.5 rounded-2xl bg-emerald-950/90 border border-amber-400/40 text-center">
            <div className="text-[10px] uppercase tracking-widest text-amber-300/80 font-bold">
              Room Code
            </div>
            <div className="font-display text-2xl font-bold tracking-[0.2em] text-white">
              {room.code}
            </div>
          </div>
          <button
            onClick={() => setShowQr((v) => !v)}
            className="p-2.5 rounded-xl bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-700 text-amber-200 cursor-pointer"
            title="Toggle Join QR"
          >
            <QrCode className="w-5 h-5" />
          </button>
          <button
            onClick={() => setSoundOn((v) => !v)}
            className="p-2.5 rounded-xl bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-700 text-amber-200 cursor-pointer"
            title={soundOn ? 'Mute Stage Sounds' : 'Unmute Stage Sounds'}
          >
            {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Main Grid: Question Stage + Right Sidebar (Leaderboard & QR) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Main Question & Buzzer Stage */}
        <section className="lg:col-span-8 flex flex-col gap-5">
          {/* Question Display */}
          <div className="flex-1 festive-card rounded-3xl p-6 sm:p-10 flex flex-col items-center justify-center text-center relative overflow-hidden">
            {room.questionVisible && room.currentQuestion ? (
              <div className="w-full max-w-3xl space-y-6">
                <div className="flex items-center justify-center gap-3">
                  <span className="px-5 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 font-display font-bold text-base sm:text-lg tracking-wide">
                    ₱{room.currentQuestion.points} Pesos
                  </span>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
                  {room.currentQuestion.prompt}
                </h2>

                {room.currentQuestion.hint && (
                  <div className="inline-block px-5 py-2.5 rounded-2xl bg-amber-400/15 border border-amber-300/35 text-amber-200 text-lg font-medium">
                    💡 Hint: {room.currentQuestion.hint}
                  </div>
                )}

                {room.currentQuestion.answer && (
                  <div className="mt-4 p-5 rounded-2xl bg-emerald-500/25 border-2 border-emerald-300/70 shadow-lg">
                    <div className="text-xs uppercase tracking-widest font-bold text-emerald-200 mb-1 flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Official Answer
                    </div>
                    <div className="font-display text-2xl sm:text-4xl font-bold text-white">
                      {room.currentQuestion.answer}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4 max-w-lg">
                <div className="text-6xl">🎁</div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-amber-200">
                  Get Ready for Festive HostDeck!
                </h2>
                <p className="text-emerald-200/85 text-lg">
                  Scan the QR code or enter room code{' '}
                  <span className="font-display font-bold text-white tracking-widest">
                    {room.code}
                  </span>{' '}
                  on your phone — no login needed!
                </p>
                {room.players.length > 0 && (
                  <div className="pt-3 flex flex-wrap items-center justify-center gap-2">
                    {room.players.map((p) => (
                      <span
                        key={p.id}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-900/80 border border-emerald-600/50 text-sm font-semibold text-white"
                      >
                        <span>{p.avatar}</span>
                        <span>{p.name}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Live Buzzer Banner */}
          <div
            className={`rounded-3xl p-5 border transition-all ${
              firstBuzz
                ? 'bg-gradient-to-r from-amber-500/25 via-red-600/25 to-amber-500/25 border-amber-300 shadow-lg shadow-amber-950/40'
                : room.buzzerOpen
                  ? 'bg-red-950/60 border-red-400/60 animate-pulse-glow'
                  : 'festive-card border-emerald-800/70'
            }`}
          >
            {firstBuzz ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="text-5xl">{firstBuzz.avatar}</div>
                  <div>
                    <div className="text-xs uppercase tracking-widest font-bold text-amber-300 flex items-center gap-1.5">
                      <Zap className="w-4 h-4 fill-amber-300" /> First to Buzz!
                    </div>
                    <div className="font-display text-3xl sm:text-4xl font-bold text-white">
                      {firstBuzz.playerName}
                    </div>
                  </div>
                </div>
                {runnerUps.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {runnerUps.map((b) => (
                      <div
                        key={b.playerId}
                        className="px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-700/70 text-xs text-emerald-100"
                      >
                        <span className="font-bold text-amber-300">#{b.order}</span> {b.avatar}{' '}
                        {b.playerName}{' '}
                        <span className="text-emerald-400">(+{b.deltaMs}ms)</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center gap-3 py-1">
                <Sparkles
                  className={`w-5 h-5 ${room.buzzerOpen ? 'text-amber-300' : 'text-emerald-500'}`}
                />
                <span
                  className={`font-display text-xl font-bold ${
                    room.buzzerOpen ? 'text-amber-200' : 'text-emerald-300/70'
                  }`}
                >
                  {room.buzzerOpen
                    ? 'BUZZERS ARE OPEN — HIT YOUR BUTTON NOW!'
                    : 'Buzzers are currently locked'}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Right: QR Join Card + Live Scoreboard */}
        <aside className="lg:col-span-4 flex flex-col gap-5">
          {showQr && joinUrl && (
            <div className="festive-card rounded-3xl p-5 flex flex-col items-center text-center gap-3">
              <div className="text-xs uppercase tracking-widest font-bold text-amber-300">
                Scan to Join on Phone
              </div>
              <QRCodeBox url={joinUrl} size={156} />
              <div className="text-xs text-emerald-200/80 break-all bg-emerald-950/70 px-3 py-1.5 rounded-xl border border-emerald-800 w-full">
                {joinUrl}
              </div>
            </div>
          )}

          <div className="flex-1 festive-card rounded-3xl p-5 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-bold text-amber-200 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-300" />
                Winnings
              </h3>
              <span className="text-xs text-emerald-300/75">
                {room.players.length} {room.players.length === 1 ? 'player' : 'players'}
              </span>
            </div>

            {room.players.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-sm text-emerald-300/60 text-center py-6">
                Waiting for players to join...
              </div>
            ) : (
              <ul className="space-y-2 overflow-y-auto max-h-[380px] pr-1">
                {room.players.map((p, idx) => (
                  <li
                    key={p.id}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl border ${
                      idx === 0 && p.score > 0
                        ? 'bg-amber-400/15 border-amber-300/45'
                        : 'bg-emerald-950/60 border-emerald-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-bold text-emerald-400 w-5">#{idx + 1}</span>
                      <span className="text-xl">{p.avatar}</span>
                      <span className="font-semibold text-white truncate">{p.name}</span>
                    </div>
                    <span className="font-display font-bold text-amber-300 text-lg shrink-0">
                      ₱{Number(p.score || 0).toLocaleString('en-PH')}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
