import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Tv,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Gift,
  CheckCircle2,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import StageControlBar from './StageControlBar';
import { formatPeso } from './JeopardyStage';
import { useConfirm } from '../context/ConfirmContext';

export default function HiddenTreasuresAdminHost({
  room,
  emitAdmin,
  copied,
  onCopyJoinLink,
  soundOn,
  onToggleSound,
  onEndRoom,
}) {
  const treasures = room.hiddenTreasures || [];
  const golden = treasures.filter((t) => t.tier === 'golden');
  const major = treasures.filter((t) => t.tier === 'major');
  const classic = treasures.filter((t) => t.tier === 'classic');

  const [finderName, setFinderName] = useState('');
  const confirm = useConfirm();

  const remainingTotal = treasures.filter((t) => !t.claimed).length;

  const handleToggleTile = (tile) => {
    const nextClaimed = !tile.claimed;
    emitAdmin('treasures:toggle', {
      tileId: tile.id,
      claimed: nextClaimed,
      claimedBy: nextClaimed ? finderName.trim() : '',
    });
    if (nextClaimed && finderName.trim()) {
      setFinderName('');
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* Slim Sticky Top Header */}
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
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-[11px] font-bold text-amber-200 inline-flex items-center gap-1">
                  <Gift className="w-3 h-3" /> 10 Hidden Treasures
                </span>
              </div>
              <div className="text-xs text-emerald-300/80">
                Tap any card below to tick it off as Found / Claimed on TV
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
              title="Toggle Host Sound"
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

      {/* Mobile-First Centered Stage Screen Control */}
      <StageControlBar room={room} emitAdmin={emitAdmin} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 space-y-5">
        <section className="festive-card rounded-3xl p-5 space-y-5">
          {/* Header & Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-amber-200 flex items-center gap-2">
                <Gift className="w-5 h-5 text-amber-300" />
                10 Hidden Treasures Tracker
              </h2>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                <strong>{remainingTotal}</strong> of {treasures.length || 10} cards still hidden
                around the venue. Tap any card to tick off (or tap again to undo).
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                const ok = await confirm({
                  title: 'Reset All 10 Hidden Treasures?',
                  message: 'This will mark all 10 prize cards back to unclaimed on the Stage TV.',
                  confirmText: 'Reset All 10',
                  variant: 'warning',
                });
                if (ok) emitAdmin('treasures:reset');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-xs font-bold text-amber-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All 10 Cards
            </button>
          </div>

          {/* Rule Reminder */}
          <div className="rounded-2xl bg-red-950/60 border border-amber-300/40 px-4 py-2.5 flex items-center gap-2 text-xs font-bold text-amber-200">
            <AlertTriangle className="w-4 h-4 text-yellow-300 shrink-0" />
            <span>Reminder shown on TV: MAXIMUM OF 1 CARD PER PERSON ONLY!</span>
          </div>

          {/* Optional Finder Name Input (auto-adds card ₱ value to their universal Winnings!) */}
          <div className="space-y-2">
            <label className="block text-[11px] uppercase tracking-wider font-bold text-amber-200/90">
              Finder&apos;s Name (Optional — adds card ₱ directly to their progressive Winnings!)
            </label>
            <input
              type="text"
              maxLength={28}
              value={finderName}
              onChange={(e) => setFinderName(e.target.value)}
              placeholder="e.g. Tita Nene (or tap a joined player below)"
              className="w-full px-4 py-2.5 rounded-2xl bg-emerald-950/85 border border-emerald-700 focus:border-amber-400 focus:outline-none text-sm text-white"
            />
            {(room.players || []).length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {room.players.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setFinderName(p.name)}
                    className={`px-2.5 py-1 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                      finderName.toLowerCase() === p.name.toLowerCase()
                        ? 'bg-amber-400 text-emerald-950 border-amber-300'
                        : 'bg-emerald-950/70 border-emerald-800 text-emerald-100 hover:border-amber-300/50'
                    }`}
                  >
                    {p.avatar} {p.name} ({formatPeso(p.score)})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* TIER 1: (1) ₱500 GOLDEN */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-widest text-yellow-200">
              ★ Golden Treasure (1 Card)
            </div>
            {golden.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => handleToggleTile(tile)}
                className={`w-full py-5 px-4 rounded-2xl flex flex-col items-center justify-center gap-1 cursor-pointer transition active:scale-[0.98] ${
                  tile.claimed ? 'jeopardy-tile-used' : 'jeopardy-tile-golden'
                }`}
              >
                <span
                  className={`font-display text-3xl sm:text-4xl font-extrabold ${
                    tile.claimed ? 'text-slate-500 line-through' : 'text-white'
                  }`}
                >
                  ★ {formatPeso(tile.value)} GOLDEN
                </span>
                <span className="text-xs font-bold text-emerald-200 flex items-center gap-1">
                  {tile.claimed ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                      Claimed{tile.claimedBy ? ` by ${tile.claimedBy}` : ''} (tap to undo)
                    </>
                  ) : (
                    <span className="text-yellow-100/90">Still Hidden — Tap to Mark Claimed</span>
                  )}
                </span>
              </button>
            ))}
          </div>

          {/* TIER 2: (3) ₱300 */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-widest text-amber-200">
              Major Treasures (3 Cards — ₱300 each)
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {major.map((tile, idx) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleToggleTile(tile)}
                  className={`py-4 px-2 rounded-2xl flex flex-col items-center justify-center gap-1 cursor-pointer transition active:scale-[0.97] ${
                    tile.claimed ? 'jeopardy-tile-used' : 'jeopardy-tile'
                  }`}
                >
                  <span
                    className={`font-display text-2xl sm:text-3xl font-bold ${
                      tile.claimed ? 'text-slate-500 line-through' : 'text-amber-300'
                    }`}
                  >
                    {formatPeso(tile.value)}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-200/85 truncate max-w-full">
                    {tile.claimed
                      ? tile.claimedBy
                        ? `✓ ${tile.claimedBy}`
                        : '✓ Claimed'
                      : `Card #${idx + 1}`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* TIER 3: (6) ₱100 */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-widest text-emerald-200">
              Classic Treasures (6 Cards — ₱100 each)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {classic.map((tile, idx) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleToggleTile(tile)}
                  className={`py-3.5 px-2 rounded-2xl flex flex-col items-center justify-center gap-1 cursor-pointer transition active:scale-[0.97] ${
                    tile.claimed ? 'jeopardy-tile-used' : 'jeopardy-tile'
                  }`}
                >
                  <span
                    className={`font-display text-2xl font-bold ${
                      tile.claimed ? 'text-slate-500 line-through' : 'text-amber-300'
                    }`}
                  >
                    {formatPeso(tile.value)}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-200/85 truncate max-w-full">
                    {tile.claimed
                      ? tile.claimedBy
                        ? `✓ ${tile.claimedBy}`
                        : '✓ Claimed'
                      : `Card #${idx + 1}`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
