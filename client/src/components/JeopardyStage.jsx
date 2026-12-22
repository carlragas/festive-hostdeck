import { Tv, Zap, Trophy, QrCode, Volume2, VolumeX, Sparkles, CheckCircle2, Grid3X3 } from 'lucide-react';
import QRCodeBox from './QRCodeBox';

const ROW_INDICES = [0, 1, 2, 3];

export function formatPeso(amount) {
  return `₱${Number(amount || 0).toLocaleString('en-PH')}`;
}

export default function JeopardyStage({
  room,
  joinUrl,
  showQr,
  onToggleQr,
  soundOn,
  onToggleSound,
  onSelectTile,
}) {
  const jeopardy = room.jeopardy || { board: [], activeTile: null, setName: 'Holiday Jeopardy' };
  const board = jeopardy.board || [];
  const activeTile = jeopardy.activeTile || null;
  const firstBuzz = room.buzzes[0] || null;
  const runnerUps = room.buzzes.slice(1, 5);

  const totalTiles = board.reduce((acc, cat) => acc + (cat.tiles?.length || 0), 0);
  const usedCount = (jeopardy.usedTileIds || []).length;

  return (
    <div className="relative z-10 h-screen overflow-hidden flex flex-col p-3 sm:p-4 lg:p-5 max-w-[1600px] mx-auto gap-3">
      {/* Compact Stage Header */}
      <header className="festive-card rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-800 to-indigo-950 border border-amber-300/60 flex items-center justify-center text-xl shrink-0">
            🎄
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                {room.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-900/90 border border-amber-300/50 text-[11px] font-bold text-amber-200 inline-flex items-center gap-1">
                <Grid3X3 className="w-3 h-3" />
                Holiday Jeopardy
              </span>
              <span className="hidden md:inline-block px-2.5 py-0.5 rounded-full bg-emerald-900/80 border border-emerald-600/50 text-[11px] font-semibold text-emerald-200">
                {jeopardy.setName} • {totalTiles - usedCount}/{totalTiles} tiles left
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="px-3.5 py-1 rounded-xl bg-emerald-950/90 border border-amber-400/50 text-center flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-widest text-amber-300/85 font-bold">
              Code
            </span>
            <span className="font-display text-xl font-bold tracking-[0.18em] text-white">
              {room.code}
            </span>
          </div>
          <button
            onClick={onToggleQr}
            className={`p-2 rounded-xl border transition cursor-pointer ${
              showQr
                ? 'bg-amber-400 text-emerald-950 border-amber-300'
                : 'bg-emerald-900/70 hover:bg-emerald-800 border-emerald-700 text-amber-200'
            }`}
            title="Toggle Join QR"
          >
            <QrCode className="w-5 h-5" />
          </button>
          <button
            onClick={onToggleSound}
            className="p-2 rounded-xl bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-700 text-amber-200 cursor-pointer"
            title={soundOn ? 'Mute Stage Sounds' : 'Unmute Stage Sounds'}
          >
            {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Main Content Area — Fits 16:9 TV without vertical scrolling */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* LEFT (9 cols): Either 5x4 Jeopardy Board OR Dramatic Active Tile Reveal */}
        <section className="lg:col-span-9 min-h-0 flex flex-col gap-3">
          {!activeTile ? (
            /* BOARD MODE: 5 Columns x 4 Value Rows */
            <div className="flex-1 min-h-0 rounded-3xl p-3 bg-gradient-to-b from-blue-950/80 via-slate-950/85 to-emerald-950/80 border-2 border-amber-400/35 shadow-2xl flex flex-col gap-2.5">
              {/* 5 Category Headers */}
              <div className="grid grid-cols-5 gap-2.5 shrink-0">
                {board.map((cat) => (
                  <div
                    key={cat.id}
                    className={`rounded-2xl px-2 py-2 shadow-lg flex flex-col items-center justify-center text-center min-h-[62px] lg:min-h-[72px] ${
                      cat.isGolden
                        ? 'bg-gradient-to-b from-amber-400 via-amber-500 to-yellow-700 border-2 border-yellow-200 shadow-amber-500/30'
                        : 'bg-gradient-to-b from-red-700 via-red-800 to-red-950 border-2 border-amber-300/60'
                    }`}
                  >
                    {cat.isGolden && (
                      <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-[0.2em] text-amber-950 bg-yellow-200/90 px-2 py-0.5 rounded-full mb-1">
                        ★ Golden Category
                      </span>
                    )}
                    <h2
                      className={`font-display font-bold text-xs sm:text-sm lg:text-base xl:text-lg leading-tight uppercase tracking-wide drop-shadow ${
                        cat.isGolden ? 'text-amber-950' : 'text-amber-100'
                      }`}
                    >
                      {cat.title}
                    </h2>
                  </div>
                ))}
              </div>

              {/* 4 Value Rows (₱50, ₱100, ₱200, plus ONE Golden ₱500 Jackpot!) */}
              <div className="flex-1 min-h-0 grid grid-rows-4 gap-2.5">
                {ROW_INDICES.map((rowIdx) => (
                  <div key={rowIdx} className="grid grid-cols-5 gap-2.5 min-h-0">
                    {board.map((cat) => {
                      const tile = (cat.tiles || [])[rowIdx];
                      if (!tile) {
                        return <div key={`${cat.id}-${rowIdx}`} aria-hidden="true" />;
                      }

                      const isJackpot = Number(tile.value) >= 500;

                      return (
                        <button
                          key={tile.questionId}
                          type="button"
                          disabled={tile.used}
                          onClick={() => onSelectTile(cat.id, tile.questionId)}
                          className={`rounded-2xl flex flex-col items-center justify-center relative overflow-hidden ${
                            tile.used
                              ? 'jeopardy-tile-used cursor-default'
                              : isJackpot
                                ? 'jeopardy-tile-golden cursor-pointer group'
                                : 'jeopardy-tile cursor-pointer group'
                          }`}
                        >
                          {tile.used ? (
                            <span className="font-display text-lg lg:text-2xl font-bold text-slate-500/40 line-through">
                              {formatPeso(tile.value)}
                            </span>
                          ) : (
                            <>
                              {isJackpot && (
                                <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-yellow-100 drop-shadow mb-0.5">
                                  ★ Golden Jackpot ★
                                </span>
                              )}
                              <span
                                className={`font-display text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold drop-shadow-[0_3px_6px_rgba(0,0,0,0.7)] transition ${
                                  isJackpot
                                    ? 'text-white group-hover:scale-105'
                                    : 'text-amber-300 group-hover:text-amber-200'
                                }`}
                              >
                                {formatPeso(tile.value)}
                              </span>
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              <div className="text-center text-[11px] text-amber-200/75 font-medium shrink-0">
                Tap or click any glowing tile on the board to open the question — answers stay secret on the Host device!
              </div>
            </div>
          ) : (
            /* QUESTION MODE: Full-Screen Dramatic Tile Reveal + Live Buzzer Banner */
            <>
              <div
                className={`flex-1 min-h-0 animate-tile-zoom rounded-3xl p-6 sm:p-8 lg:p-10 shadow-2xl flex flex-col items-center justify-center text-center relative overflow-hidden ${
                  Number(activeTile.value) >= 500
                    ? 'bg-gradient-to-br from-amber-900 via-yellow-950 to-slate-950 border-2 border-yellow-300'
                    : 'bg-gradient-to-br from-blue-950 via-indigo-950 to-slate-950 border-2 border-amber-300/70'
                }`}
              >
                {/* Top Badges */}
                <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
                  <span
                    className={`px-4 py-1.5 rounded-full font-display font-bold text-sm sm:text-base uppercase tracking-wider ${
                      activeTile.isGolden
                        ? 'bg-amber-400/25 border border-yellow-300 text-yellow-200'
                        : 'bg-red-700/80 border border-amber-300/50 text-amber-100'
                    }`}
                  >
                    {activeTile.isGolden ? `★ ${activeTile.categoryTitle}` : activeTile.categoryTitle}
                  </span>
                  <span className="px-5 py-1.5 rounded-full bg-amber-400 text-slate-950 font-display font-extrabold text-lg sm:text-2xl shadow-lg">
                    {Number(activeTile.value) >= 500
                      ? `★ ${formatPeso(activeTile.value)} JACKPOT`
                      : formatPeso(activeTile.value)}
                  </span>
                </div>

                {/* Big Readable Question Prompt */}
                <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight max-w-4xl drop-shadow">
                  {activeTile.prompt}
                </h2>

                {/* Optional Hint */}
                {activeTile.hint && (
                  <div className="mt-5 inline-block px-5 py-2.5 rounded-2xl bg-amber-400/20 border border-amber-300/45 text-amber-200 text-base sm:text-xl font-semibold">
                    💡 Hint: {activeTile.hint}
                  </div>
                )}

                {/* Official Answer Reveal */}
                {activeTile.answer && (
                  <div className="mt-6 px-6 py-4 rounded-2xl bg-emerald-500/25 border-2 border-emerald-300/80 shadow-xl max-w-3xl w-full">
                    <div className="text-xs uppercase tracking-widest font-bold text-emerald-200 mb-1 flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Official Answer
                    </div>
                    <div className="font-display text-2xl sm:text-4xl font-bold text-white">
                      {activeTile.answer}
                    </div>
                  </div>
                )}

                {/* Back to Board indicator */}
                <div className="absolute bottom-3 right-4 text-[11px] font-semibold text-blue-200/60 inline-flex items-center gap-1.5">
                  <Tv className="w-3.5 h-3.5" />
                  Host controls Return to Board
                </div>
              </div>

              {/* Live Buzzer Banner */}
              <div
                className={`rounded-2xl px-5 py-3.5 border transition-all shrink-0 ${
                  firstBuzz
                    ? 'bg-gradient-to-r from-amber-500/25 via-red-600/25 to-amber-500/25 border-amber-300 shadow-lg'
                    : room.buzzerOpen
                      ? 'bg-red-950/75 border-red-400/70 animate-pulse-glow'
                      : 'festive-card border-emerald-800/70'
                }`}
              >
                {firstBuzz ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="text-4xl">{firstBuzz.avatar}</div>
                      <div>
                        <div className="text-[11px] uppercase tracking-widest font-bold text-amber-300 flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5 fill-amber-300" /> First to Buzz!
                        </div>
                        <div className="font-display text-2xl sm:text-3xl font-bold text-white">
                          {firstBuzz.playerName}
                        </div>
                      </div>
                    </div>
                    {runnerUps.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {runnerUps.map((b) => (
                          <div
                            key={b.playerId}
                            className="px-3 py-1 rounded-xl bg-emerald-950/85 border border-emerald-700/70 text-xs text-emerald-100"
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
                  <div className="flex items-center justify-center gap-2.5 py-0.5">
                    <Sparkles
                      className={`w-5 h-5 ${room.buzzerOpen ? 'text-amber-300' : 'text-emerald-500'}`}
                    />
                    <span
                      className={`font-display text-lg sm:text-xl font-bold ${
                        room.buzzerOpen ? 'text-amber-200' : 'text-emerald-300/75'
                      }`}
                    >
                      {room.buzzerOpen
                        ? 'BUZZERS OPEN — HIT YOUR PHONE BUTTON NOW!'
                        : 'Read the question... Waiting for Host to unlock buzzers'}
                    </span>
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        {/* RIGHT (3 cols): Compact Winnings Leaderboard (₱) + Toggleable QR */}
        <aside className="lg:col-span-3 min-h-0 flex flex-col gap-3">
          {showQr && joinUrl && (
            <div className="festive-card rounded-2xl p-3.5 flex flex-col items-center text-center gap-2 shrink-0">
              <div className="text-[10px] uppercase tracking-widest font-bold text-amber-300">
                Scan to Buzz on Phone
              </div>
              <QRCodeBox url={joinUrl} size={124} />
              <div className="text-[10px] text-emerald-200/80 break-all bg-emerald-950/70 px-2.5 py-1 rounded-lg border border-emerald-800 w-full">
                {joinUrl}
              </div>
            </div>
          )}

          <div className="flex-1 min-h-0 festive-card rounded-2xl p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2.5 shrink-0">
              <h3 className="font-display text-base sm:text-lg font-bold text-amber-200 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-300" />
                Winnings
              </h3>
              <span className="text-[11px] text-emerald-300/75 font-semibold">
                {room.players.length} {room.players.length === 1 ? 'player' : 'players'}
              </span>
            </div>

            {room.players.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-xs text-emerald-300/60 text-center py-4">
                Scan QR or enter {room.code} to join!
              </div>
            ) : (
              <ul className="space-y-1.5 overflow-y-auto flex-1 min-h-0 pr-1">
                {room.players.map((p, idx) => (
                  <li
                    key={p.id}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
                      idx === 0 && p.score > 0
                        ? 'bg-amber-400/20 border-amber-300/55'
                        : 'bg-emerald-950/65 border-emerald-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[11px] font-bold text-emerald-400 w-4">
                        #{idx + 1}
                      </span>
                      <span className="text-lg shrink-0">{p.avatar}</span>
                      <span className="font-semibold text-sm text-white truncate">{p.name}</span>
                    </div>
                    <span className="font-display font-bold text-amber-300 text-base shrink-0 ml-2">
                      {formatPeso(p.score)}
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
