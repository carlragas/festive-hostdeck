import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Zap,
  Lock,
  RotateCcw,
  Tv,
  Eye,
  EyeOff,
  CheckCircle2,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  Copy,
  Check,
  UserPlus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getSocket } from '../lib/socket';
import { apiRequest, getAdminToken } from '../lib/api';
import { playBuzzSound } from '../lib/sound';
import { useConfirm } from '../context/ConfirmContext';
import JeopardyAdminHost from '../components/JeopardyAdminHost';
import PotMoneyAdminHost from '../components/PotMoneyAdminHost';
import HiddenTreasuresAdminHost from '../components/HiddenTreasuresAdminHost';
import StageControlBar from '../components/StageControlBar';

export default function AdminHostView() {
  const { code } = useParams();
  const roomCode = (code || '').toUpperCase();
  const navigate = useNavigate();
  const confirm = useConfirm();

  const [room, setRoom] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [manualName, setManualName] = useState('');
  const [soundOn, setSoundOn] = useState(true);

  const soundRef = useRef(true);
  soundRef.current = soundOn;

  useEffect(() => {
    apiRequest('/api/admin/categories', { auth: true })
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const socket = getSocket();
    const token = getAdminToken();

    const joinAsAdmin = () => {
      socket.emit('admin:join', { code: roomCode, token }, (res) => {
        if (res?.error) {
          setError(res.error);
        } else {
          setError('');
          setRoom(res.room);
        }
      });
    };

    joinAsAdmin();

    const onAdminState = (nextRoom) => {
      if (nextRoom.code !== roomCode) return;
      setRoom(nextRoom);
    };

    const onBuzzerHit = ({ isFirst }) => {
      if (soundRef.current) playBuzzSound(isFirst);
    };

    socket.on('room:admin-state', onAdminState);
    socket.on('buzzer:hit', onBuzzerHit);
    socket.on('connect', joinAsAdmin);

    return () => {
      socket.off('room:admin-state', onAdminState);
      socket.off('buzzer:hit', onBuzzerHit);
      socket.off('connect', joinAsAdmin);
    };
  }, [roomCode]);

  const emitAdmin = (event, payload = {}) => {
    const socket = getSocket();
    socket.emit(event, { code: roomCode, token: getAdminToken(), ...payload });
  };

  const handleCopyJoinLink = async () => {
    const url = `${window.location.origin}/play/${roomCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleAddManualPlayer = (e) => {
    e.preventDefault();
    if (!manualName.trim()) return;
    emitAdmin('admin:add-manual-player', { name: manualName.trim() });
    setManualName('');
  };

  const handleEndRoom = async () => {
    const ok = await confirm({
      title: `End Live Room ${roomCode}?`,
      message: 'This will disconnect all joined players and close the Stage View.',
      confirmText: 'End Room',
      variant: 'danger',
    });
    if (!ok) return;
    try {
      await apiRequest(`/api/admin/rooms/${roomCode}`, { method: 'DELETE', auth: true });
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    }
  };

  if (error) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="festive-card rounded-3xl p-8 max-w-md text-center space-y-4">
          <h2 className="font-display text-2xl font-bold text-red-300">Host View Error</h2>
          <p className="text-sm text-emerald-100">{error}</p>
          <Link
            to="/admin"
            className="inline-block px-5 py-2.5 rounded-xl bg-amber-400 text-emerald-950 font-bold text-sm"
          >
            Back to Admin Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center">
        <div className="text-amber-200 font-display text-xl animate-pulse">
          Loading Admin Host Panel ({roomCode})...
        </div>
      </div>
    );
  }

  if (room.gameMode === 'hidden-treasures') {
    return (
      <HiddenTreasuresAdminHost
        room={room}
        emitAdmin={emitAdmin}
        copied={copied}
        onCopyJoinLink={handleCopyJoinLink}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((v) => !v)}
        onEndRoom={handleEndRoom}
      />
    );
  }

  if (room.gameMode === 'pot-money') {
    return (
      <PotMoneyAdminHost
        room={room}
        emitAdmin={emitAdmin}
        copied={copied}
        onCopyJoinLink={handleCopyJoinLink}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((v) => !v)}
        onEndRoom={handleEndRoom}
      />
    );
  }

  if (room.gameMode === 'holiday-jeopardy') {
    return (
      <JeopardyAdminHost
        room={room}
        emitAdmin={emitAdmin}
        copied={copied}
        onCopyJoinLink={handleCopyJoinLink}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((v) => !v)}
        onEndRoom={handleEndRoom}
        manualName={manualName}
        setManualName={setManualName}
        onAddManualPlayer={handleAddManualPlayer}
      />
    );
  }

  const currentQ = room.adminCurrentQuestion;
  const answerSheet = room.adminAnswerSheet || [];
  const firstBuzz = room.buzzes[0] || null;
  const defaultPoints = currentQ?.points || 100;

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* Top Control Header */}
      <header className="border-b border-emerald-800/80 bg-emerald-950/95 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/admin"
              className="p-2 rounded-xl bg-emerald-900/70 hover:bg-emerald-800 text-emerald-200"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-lg text-white">{room.name}</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-400 text-emerald-950 font-display font-bold text-sm tracking-widest">
                  {room.code}
                </span>
              </div>
              <div className="text-xs text-emerald-300/80">
                Admin Control View • Private Answer Sheet Enabled
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live Category Switcher */}
            <select
              value={room.category?.id || ''}
              onChange={(e) => emitAdmin('admin:set-category', { categoryId: e.target.value })}
              className="text-xs font-semibold px-3 py-2 rounded-xl bg-emerald-900 border border-emerald-700 text-white focus:border-amber-400 focus:outline-none"
              title="Switch active category for all players"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  Category: {c.name}
                </option>
              ))}
            </select>

            <button
              onClick={handleCopyJoinLink}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-emerald-100 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied Link!' : 'Copy Join Link'}
            </button>

            <Link
              to={`/stage/${room.code}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 transition"
            >
              <Tv className="w-4 h-4" />
              Open Question Stage View
            </Link>

            <button
              onClick={() => setSoundOn((v) => !v)}
              className="p-2 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-amber-200 cursor-pointer"
              title="Toggle Host Buzz Sound"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={handleEndRoom}
              className="text-xs font-semibold px-3 py-2 rounded-xl bg-red-900/70 hover:bg-red-800 text-red-100 cursor-pointer"
            >
              End Room
            </button>
          </div>
        </div>
      </header>

      {/* Prominent Mobile-First Centered Stage Screen Control */}
      <StageControlBar room={room} emitAdmin={emitAdmin} />

      {/* Main 3-Panel Host Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT + CENTER (8 cols): Buzzer Monitor + Question/Answer Sheet Control */}
        <div className="lg:col-span-8 space-y-5">
          {/* 1. WHO PRESSED FIRST — BUZZER MONITOR */}
          <section className="festive-card rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-amber-200 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-300" />
                  Buzzer Monitor — Who Pressed First
                </h2>
                <p className="text-xs text-emerald-300/75">
                  Status:{' '}
                  <strong className={room.buzzerOpen ? 'text-emerald-300' : 'text-red-300'}>
                    {room.buzzerOpen ? 'OPEN (Players can buzz)' : 'LOCKED'}
                  </strong>
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => emitAdmin('admin:buzzer-open', { clearExisting: true })}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-500 hover:brightness-110 text-emerald-950 font-display font-bold text-sm shadow cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  Open Buzzers
                </button>
                <button
                  onClick={() => emitAdmin('admin:buzzer-close')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600/80 hover:bg-red-600 text-white font-display font-bold text-sm cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  Lock
                </button>
                <button
                  onClick={() => emitAdmin('admin:buzzer-clear')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-emerald-100 font-semibold text-sm cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Clear
                </button>
              </div>
            </div>

            {/* Buzz Queue Display */}
            {room.buzzes.length === 0 ? (
              <div className="rounded-2xl bg-emerald-950/70 border border-dashed border-emerald-700 py-7 text-center text-sm text-emerald-300/70">
                {room.buzzerOpen
                  ? 'Waiting for the first player to press their buzzer...'
                  : 'No buzzes yet. Click "Open Buzzers" when ready!'}
              </div>
            ) : (
              <div className="space-y-2.5">
                {room.buzzes.map((b) => {
                  const isFirst = b.order === 1;
                  return (
                    <div
                      key={b.playerId}
                      className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl border ${
                        isFirst
                          ? 'bg-gradient-to-r from-amber-400/25 to-red-500/20 border-amber-300 shadow-md'
                          : 'bg-emerald-950/70 border-emerald-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm ${
                            isFirst
                              ? 'bg-amber-400 text-emerald-950'
                              : 'bg-emerald-900 text-emerald-200'
                          }`}
                        >
                          #{b.order}
                        </span>
                        <span className="text-2xl">{b.avatar}</span>
                        <div>
                          <div className="font-display font-bold text-lg text-white">
                            {b.playerName}
                          </div>
                          <div className="text-xs text-amber-200/85">
                            {isFirst
                              ? `FIRST! (${b.reactionMs} ms after unlock)`
                              : `+${b.deltaMs} ms behind #1`}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            emitAdmin('admin:adjust-score', {
                              playerId: b.playerId,
                              delta: defaultPoints,
                            })
                          }
                          className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs cursor-pointer"
                        >
                          Award +₱{defaultPoints}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. CURRENT QUESTION + PRIVATE ANSWER SHEET */}
          <section className="festive-card rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] uppercase tracking-widest font-bold text-amber-300">
                  Admin-Only Private Answer Sheet
                </span>
                <h2 className="font-display text-xl font-bold text-white">
                  {room.category?.name || 'No Category'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={!currentQ || currentQ.index <= 0}
                  onClick={() =>
                    emitAdmin('admin:set-question', {
                      index: (currentQ?.index || 0) - 1,
                      autoShow: room.questionVisible,
                    })
                  }
                  className="p-2 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-sm font-bold text-amber-200 px-2">
                  {currentQ ? `Q ${currentQ.index + 1} / ${currentQ.total}` : '0 / 0'}
                </span>
                <button
                  disabled={!currentQ || currentQ.index >= currentQ.total - 1}
                  onClick={() =>
                    emitAdmin('admin:set-question', {
                      index: (currentQ?.index || 0) + 1,
                      autoShow: room.questionVisible,
                    })
                  }
                  className="p-2 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {currentQ ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-emerald-950/85 border border-emerald-700/80 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-amber-300">
                        Question {currentQ.index + 1} ({currentQ.points} pts)
                      </span>
                      {currentQ.used && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-bold text-[10px] uppercase tracking-wider">
                          <Check className="w-3 h-3" /> Done
                        </span>
                      )}
                    </div>
                    <span className="text-emerald-300/80">
                      Stage: {room.questionVisible ? 'Visible' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-lg font-semibold text-white leading-snug">{currentQ.prompt}</p>

                  {/* PRIVATE ANSWER BOX */}
                  <div className="rounded-xl bg-amber-400/15 border border-amber-300/50 p-3.5">
                    <div className="text-[11px] uppercase tracking-widest font-bold text-amber-300 mb-0.5">
                      Official Answer (Hidden from Guests Until Revealed)
                    </div>
                    <div className="font-display text-xl font-bold text-white">
                      {currentQ.answer}
                    </div>
                    {currentQ.hint && (
                      <div className="text-xs text-amber-200/85 mt-1">Hint: {currentQ.hint}</div>
                    )}
                  </div>
                </div>

                {/* Stage Visibility Controls */}
                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={() => emitAdmin('admin:toggle-question')}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer transition ${
                      room.questionVisible
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-900 hover:bg-emerald-800 border border-emerald-600 text-emerald-100'
                    }`}
                  >
                    {room.questionVisible ? (
                      <>
                        <EyeOff className="w-4 h-4" /> Hide Question
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" /> Show Question on Stage
                      </>
                    )}
                  </button>

                  {currentQ.hint && (
                    <button
                      onClick={() => emitAdmin('admin:toggle-hint')}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer transition ${
                        room.hintVisible
                          ? 'bg-amber-500 text-emerald-950'
                          : 'bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-amber-200'
                      }`}
                    >
                      <Lightbulb className="w-4 h-4" />
                      {room.hintVisible ? 'Hide Hint' : 'Show Hint'}
                    </button>
                  )}

                  <button
                    onClick={() => emitAdmin('admin:toggle-answer')}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer transition ${
                      room.answerRevealed
                        ? 'bg-amber-400 text-emerald-950'
                        : 'bg-red-600/80 hover:bg-red-600 text-white'
                    }`}
                    title={
                      room.answerRevealed
                        ? 'Click again to hide answer and revert Done status'
                        : 'Reveal answer on Stage and mark question as Done'
                    }
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {room.answerRevealed ? 'Answer Revealed (Revert Done)' : 'Reveal Answer on Stage'}
                  </button>

                  {currentQ.used && !room.answerRevealed && (
                    <button
                      onClick={() =>
                        emitAdmin('admin:toggle-trivia-used', {
                          questionId: currentQ.id,
                          used: false,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 border border-amber-300/40 text-amber-200 font-bold text-xs cursor-pointer transition"
                      title="Unmark this question as Done"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Revert Done
                    </button>
                  )}
                </div>

                {/* Full Category Answer Sheet Quick-Jump List */}
                <div className="pt-2 border-t border-emerald-800/70">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-300/75">
                      All Questions in This Category ({answerSheet.filter((q) => q.used).length}/
                      {answerSheet.length} done)
                    </div>
                    {(room.usedTriviaQuestionIds?.length || 0) > 0 && (
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await confirm({
                            title: 'Reset All Used Trivia Questions?',
                            message: `This will clear the Done status on all ${room.usedTriviaQuestionIds.length} played questions across every category.`,
                            confirmText: 'Reset All Used',
                            variant: 'warning',
                          });
                          if (ok) emitAdmin('admin:reset-used-trivia');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-[11px] font-bold text-amber-200 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Reset All Used ({room.usedTriviaQuestionIds.length})
                      </button>
                    )}
                  </div>
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {answerSheet.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          emitAdmin('admin:set-question', {
                            index: item.index,
                            autoShow: room.questionVisible,
                          })
                        }
                        className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition cursor-pointer ${
                          item.index === currentQ.index
                            ? 'bg-amber-400/20 border-amber-300 text-white'
                            : item.used
                              ? 'bg-slate-950/60 border-emerald-900/50 text-emerald-400/55 opacity-55 hover:opacity-80'
                              : 'bg-emerald-950/50 border-emerald-800/70 text-emerald-200 hover:bg-emerald-900/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div
                            className={`font-semibold truncate ${
                              item.used ? 'line-through' : ''
                            }`}
                          >
                            Q{item.index + 1}: {item.prompt}
                          </div>
                          {item.used && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-300">
                              <Check className="w-2.5 h-2.5" /> Done
                            </span>
                          )}
                        </div>
                        <div className="text-emerald-300/90 truncate mt-0.5">
                          Ans: <span className="font-bold">{item.answer}</span> ({item.points} pts)
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-sm text-emerald-300/70 py-6 text-center">
                This category has no questions yet. Add questions in the Answer Sheets tab!
              </div>
            )}
          </section>
        </div>

        {/* RIGHT (4 cols): PLAYERS & HOST-DRIVEN SCOREBOARD */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="festive-card rounded-3xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-amber-200">
                Winnings ({room.players.length})
              </h2>
              {firstBuzz && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 font-bold">
                  #1: {firstBuzz.playerName}
                </span>
              )}
            </div>

            {/* Add Manual Player/Team (Host-Driven Mode Support) */}
            <form onSubmit={handleAddManualPlayer} className="flex gap-2">
              <input
                type="text"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="Add team/player manually..."
                className="flex-1 px-3 py-2 rounded-xl bg-emerald-950/80 border border-emerald-700 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                title="Add team or player for single-screen/host-driven play"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Add
              </button>
            </form>

            {room.players.length === 0 ? (
              <div className="text-center py-8 text-xs text-emerald-300/65">
                Guests can join at <strong>/play/{room.code}</strong> with no login, or add teams
                manually above!
              </div>
            ) : (
              <ul className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                {room.players.map((p, idx) => (
                  <li
                    key={p.id}
                    className="rounded-2xl bg-emerald-950/75 border border-emerald-800 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-bold text-emerald-400">#{idx + 1}</span>
                        <span className="text-xl">{p.avatar}</span>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-white truncate">{p.name}</div>
                          <div className="text-[10px] text-emerald-400/80">
                            {p.isManual
                              ? 'Host-managed team'
                              : p.connected
                                ? 'Connected'
                                : 'Offline'}
                          </div>
                        </div>
                      </div>
                      <span className="font-display font-bold text-lg text-amber-300 shrink-0">
                        ₱{Number(p.score || 0).toLocaleString('en-PH')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            emitAdmin('admin:adjust-score', { playerId: p.id, delta: -50 })
                          }
                          className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg bg-red-950/80 hover:bg-red-900 text-red-200 text-xs font-bold cursor-pointer"
                        >
                          <Minus className="w-3 h-3" /> ₱50
                        </button>
                        <button
                          onClick={() =>
                            emitAdmin('admin:adjust-score', { playerId: p.id, delta: 50 })
                          }
                          className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-emerald-100 text-xs font-bold cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> ₱50
                        </button>
                        <button
                          onClick={() =>
                            emitAdmin('admin:adjust-score', {
                              playerId: p.id,
                              delta: defaultPoints,
                            })
                          }
                          className="px-2 py-1 rounded-lg bg-amber-400/25 hover:bg-amber-400/35 text-amber-200 text-xs font-bold cursor-pointer"
                        >
                          +₱{defaultPoints}
                        </button>
                      </div>
                      <button
                        onClick={() => emitAdmin('admin:remove-player', { playerId: p.id })}
                        className="p-1.5 rounded-lg text-emerald-400 hover:text-red-300 cursor-pointer"
                        title="Remove Player"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
