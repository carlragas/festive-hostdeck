import {
  Zap,
  Lock,
  RotateCcw,
  Tv,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  Copy,
  Check,
  UserPlus,
  Volume2,
  VolumeX,
  Grid3X3,
  Undo2,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPeso } from './JeopardyStage';
import StageControlBar from './StageControlBar';
import { useConfirm } from '../context/ConfirmContext';

const ROW_INDICES = [0, 1, 2, 3];

export default function JeopardyAdminHost({
  room,
  emitAdmin,
  copied,
  onCopyJoinLink,
  soundOn,
  onToggleSound,
  onEndRoom,
  manualName,
  setManualName,
  onAddManualPlayer,
}) {
  const adminJeopardy = room.adminJeopardy || { sets: [], activeTile: null, board: [] };
  const publicJeopardy = room.jeopardy || {};
  const activeTile = adminJeopardy.activeTile || null;
  const sets = adminJeopardy.sets || [];
  const board = adminJeopardy.board || [];
  const firstBuzz = room.buzzes[0] || null;
  const confirm = useConfirm();

  const totalTiles = board.reduce((sum, cat) => sum + (cat.tiles?.length || 0), 0);
  const usedCount = (publicJeopardy.usedTileIds || []).length;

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
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-bold text-lg text-white">{room.name}</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-400 text-emerald-950 font-display font-bold text-sm tracking-widest">
                  {room.code}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-900/90 border border-amber-300/40 text-[11px] font-bold text-amber-200 inline-flex items-center gap-1">
                  <Grid3X3 className="w-3 h-3" /> Holiday Jeopardy
                </span>
              </div>
              <div className="text-xs text-emerald-300/80">
                Admin Host View • Secret Answers Synced Automatically
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Set Switcher */}
            <select
              value={publicJeopardy.activeSetId || ''}
              onChange={async (e) => {
                const nextSetId = e.target.value;
                if (usedCount > 0) {
                  const ok = await confirm({
                    title: 'Switch Jeopardy Set?',
                    message:
                      'Switching sets will reset the current board tiles for the newly selected set.',
                    confirmText: 'Switch Set',
                    variant: 'warning',
                  });
                  if (!ok) return;
                }
                emitAdmin('jeopardy:switch-set', { setId: nextSetId });
              }}
              className="text-xs font-semibold px-3 py-2 rounded-xl bg-blue-950 border border-amber-300/40 text-amber-100 focus:border-amber-400 focus:outline-none"
              title="Switch Jeopardy Party Set"
            >
              {sets.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <button
              onClick={async () => {
                const ok = await confirm({
                  title: 'Reset Jeopardy Board?',
                  message: 'All used tiles on this board will be reopened for play.',
                  confirmText: 'Reset Board',
                  variant: 'warning',
                });
                if (ok) emitAdmin('jeopardy:reset-board');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-amber-200 cursor-pointer"
              title="Reset Board Tiles"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Board
            </button>

            <button
              onClick={onCopyJoinLink}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-emerald-100 cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-300" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? 'Copied!' : 'Join Link'}
            </button>

            <Link
              to={`/stage/${room.code}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 transition"
            >
              <Tv className="w-4 h-4" />
              Open Stage View
            </Link>

            <button
              onClick={onToggleSound}
              className="p-2 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-amber-200 cursor-pointer"
              title="Toggle Host Buzz Sound"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={onEndRoom}
              className="text-xs font-semibold px-3 py-2 rounded-xl bg-red-900/70 hover:bg-red-800 text-red-100 cursor-pointer"
            >
              End Room
            </button>
          </div>
        </div>
      </header>

      {/* Prominent Mobile-First Centered Stage Screen Control */}
      <StageControlBar room={room} emitAdmin={emitAdmin} />

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT + CENTER (8 cols): Active Tile Answer Sheet, Buzzer Monitor, Mini Board */}
        <div className="lg:col-span-8 space-y-5">
          {/* 1. ACTIVE TILE & SECRET ANSWER CARD */}
          <section className="festive-card rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] uppercase tracking-widest font-bold text-amber-300">
                  Admin-Only Active Tile & Secret Answer
                </span>
                <h2 className="font-display text-xl font-bold text-white">
                  {activeTile
                    ? `${activeTile.categoryTitle} — ${formatPeso(activeTile.value)}`
                    : 'Viewing Jeopardy Board (Waiting for Tile Selection)'}
                </h2>
              </div>

              {/* Auto-Unlock Toggle */}
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-200 bg-emerald-950/80 border border-emerald-700/80 px-3 py-1.5 rounded-xl cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(publicJeopardy.autoUnlockOnSelect)}
                  onChange={(e) =>
                    emitAdmin('jeopardy:toggle-auto-unlock', { enabled: e.target.checked })
                  }
                  className="accent-amber-400"
                />
                Auto-unlock buzzer on tile tap
              </label>
            </div>

            {activeTile ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-blue-950/70 border border-amber-300/40 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-display font-bold text-sm">
                      {formatPeso(activeTile.value)}
                    </span>
                    <span className="text-xs font-semibold text-blue-200">
                      {room.answerRevealed ? 'Answer Revealed on Stage' : 'Answer Hidden from Stage'}
                    </span>
                  </div>

                  <p className="text-lg font-semibold text-white leading-snug">
                    {activeTile.prompt}
                  </p>

                  {/* SECRET ANSWER BOX */}
                  <div className="rounded-xl bg-amber-400/20 border-2 border-amber-300/70 p-3.5">
                    <div className="text-[11px] uppercase tracking-widest font-bold text-amber-300 mb-0.5">
                      Secret Answer (Host Eyes Only Until Revealed)
                    </div>
                    <div className="font-display text-2xl font-bold text-white">
                      {activeTile.answer}
                    </div>
                    {activeTile.hint && (
                      <div className="text-xs text-amber-200/90 mt-1.5">
                        💡 Hint: {activeTile.hint}
                      </div>
                    )}
                  </div>
                </div>

                {/* Tile Action Buttons */}
                <div className="flex flex-wrap gap-2.5">
                  {activeTile.hint && (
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
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {room.answerRevealed ? 'Answer Revealed' : 'Reveal Answer'}
                  </button>

                  <button
                    onClick={() => emitAdmin('jeopardy:return-to-board', { markUsed: true })}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-display font-bold text-sm cursor-pointer"
                  >
                    <Grid3X3 className="w-4 h-4" />
                    Return to Board (Mark Used)
                  </button>

                  <button
                    onClick={() => emitAdmin('jeopardy:return-to-board', { markUsed: false })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-700 text-emerald-200 font-semibold text-xs cursor-pointer"
                    title="Return to board without disabling this tile (in case it was tapped by accident)"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    Undo / Keep Tile Open
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-emerald-950/70 border border-dashed border-amber-300/30 p-6 text-center space-y-1.5">
                <p className="text-sm font-semibold text-amber-200">
                  Tap any tile on the Stage View (TV/laptop) OR click one in the mini-board below.
                </p>
                <p className="text-xs text-emerald-300/75">
                  The secret answer & hint will instantly appear right here the moment a tile opens!
                </p>
              </div>
            )}
          </section>

          {/* 2. BUZZER MONITOR + QUICK WINNINGS CONTROLS */}
          <section className="festive-card rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-amber-200 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-300" />
                  Buzzer Monitor & Quick Winnings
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
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600/85 hover:bg-red-600 text-white font-display font-bold text-sm cursor-pointer"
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

            {room.buzzes.length === 0 ? (
              <div className="rounded-2xl bg-emerald-950/70 border border-dashed border-emerald-700 py-6 text-center text-sm text-emerald-300/70">
                {room.buzzerOpen
                  ? 'Waiting for the first player to buzz in...'
                  : 'Open buzzers after reading the question (or enable auto-unlock above).'}
              </div>
            ) : (
              <div className="space-y-2.5">
                {room.buzzes.map((b) => {
                  const isFirst = b.order === 1;
                  const val = activeTile?.value || 100;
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

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          onClick={() =>
                            emitAdmin('jeopardy:award-winnings', {
                              playerId: b.playerId,
                              delta: val,
                              outcome: 'correct',
                              revealAnswer: true,
                            })
                          }
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-xs cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Correct (+{formatPeso(val)})
                        </button>

                        <button
                          onClick={() =>
                            emitAdmin('jeopardy:award-winnings', {
                              playerId: b.playerId,
                              delta: 0,
                              outcome: 'wrong',
                              reopenBuzzer: true,
                            })
                          }
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 font-bold text-xs cursor-pointer"
                          title="Clear buzzes and re-open buzzer so another player can steal"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Wrong (Re-open)
                        </button>

                        <button
                          onClick={() =>
                            emitAdmin('jeopardy:award-winnings', {
                              playerId: b.playerId,
                              delta: -val,
                              outcome: 'wrong',
                              reopenBuzzer: true,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-red-900/80 hover:bg-red-800 text-red-100 font-bold text-xs cursor-pointer"
                          title="Deduct tile value and re-open buzzer for steal"
                        >
                          Wrong (-{formatPeso(val)})
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 3. MINI INTERACTIVE JEOPARDY BOARD PREVIEW */}
          <section className="festive-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-amber-200 flex items-center gap-2">
                <Grid3X3 className="w-4 h-4" />
                Mini Board Control ({totalTiles - usedCount}/{totalTiles} remaining)
              </h3>
              <span className="text-xs text-emerald-300/75">
                Click any tile here to open it on Stage
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {board.map((cat) => (
                <div
                  key={cat.id}
                  className={`rounded-xl px-2 py-2 text-center flex items-center justify-center min-h-[42px] ${
                    cat.isGolden
                      ? 'bg-amber-500/30 border border-yellow-300/70'
                      : 'bg-red-900/60 border border-amber-300/35'
                  }`}
                >
                  <span className="text-[11px] font-bold text-amber-100 leading-tight line-clamp-2">
                    {cat.isGolden ? `★ ${cat.title}` : cat.title}
                  </span>
                </div>
              ))}

              {ROW_INDICES.map((rowIdx) =>
                board.map((cat) => {
                  const tile = (cat.tiles || [])[rowIdx];
                  if (!tile) {
                    return <div key={`${cat.id}-${rowIdx}`} aria-hidden="true" />;
                  }
                  const isCurrent = activeTile?.questionId === tile.questionId;
                  const isJackpot = Number(tile.value) >= 500;
                  return (
                    <button
                      key={tile.questionId}
                      type="button"
                      disabled={tile.used}
                      onClick={() =>
                        emitAdmin('jeopardy:select-tile', {
                          categoryId: cat.id,
                          questionId: tile.questionId,
                        })
                      }
                      className={`py-2.5 px-1 rounded-xl font-display font-bold text-sm transition ${
                        isCurrent
                          ? 'bg-amber-400 text-slate-950 ring-2 ring-white cursor-pointer'
                          : tile.used
                            ? 'bg-slate-900/40 border border-slate-800 text-slate-600 line-through cursor-not-allowed'
                            : isJackpot
                              ? 'bg-gradient-to-b from-amber-500 to-yellow-700 hover:brightness-110 border border-yellow-200 text-white cursor-pointer'
                              : 'bg-blue-950/90 hover:bg-blue-900 border border-amber-300/35 text-amber-300 cursor-pointer'
                      }`}
                    >
                      {isJackpot ? `★ ${formatPeso(tile.value)}` : formatPeso(tile.value)}
                    </button>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* RIGHT (4 cols): WINNINGS LEADERBOARD (₱) */}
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

            {/* Add Manual Team/Player */}
            <form onSubmit={onAddManualPlayer} className="flex gap-2">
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
              <ul className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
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
                        {formatPeso(p.score)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1">
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          onClick={() =>
                            emitAdmin('admin:adjust-score', { playerId: p.id, delta: -50 })
                          }
                          className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg bg-red-950/80 hover:bg-red-900 text-red-200 text-[11px] font-bold cursor-pointer"
                        >
                          <Minus className="w-3 h-3" /> ₱50
                        </button>
                        {[50, 100, 200, 500].map((amt) => (
                          <button
                            key={amt}
                            onClick={() =>
                              emitAdmin('admin:adjust-score', { playerId: p.id, delta: amt })
                            }
                            className="inline-flex items-center px-2 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-emerald-100 text-[11px] font-bold cursor-pointer"
                          >
                            +₱{amt}
                          </button>
                        ))}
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
