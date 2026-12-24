import { Gift, Volume2, VolumeX, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import { formatPeso } from './JeopardyStage';

export default function HiddenTreasuresStage({ room, soundOn, onToggleSound }) {
  const treasures = room.hiddenTreasures || [];
  const golden = treasures.filter((t) => t.tier === 'golden');
  const major = treasures.filter((t) => t.tier === 'major');
  const classic = treasures.filter((t) => t.tier === 'classic');

  const remainingTotal = treasures.filter((t) => !t.claimed).length;
  const remaining500 = golden.filter((t) => !t.claimed).length;
  const remaining300 = major.filter((t) => !t.claimed).length;
  const remaining100 = classic.filter((t) => !t.claimed).length;

  return (
    <div className="relative z-10 h-screen overflow-hidden flex flex-col p-3 sm:p-4 lg:p-5 max-w-[1600px] mx-auto gap-3">
      {/* Compact Stage Header */}
      <header className="festive-card rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-700 border border-yellow-200/70 flex items-center justify-center text-xl shrink-0">
            🎁
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                {room.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-[11px] font-bold text-amber-200 inline-flex items-center gap-1">
                <Gift className="w-3 h-3" />
                10 Hidden Treasures
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="px-4 py-1.5 rounded-xl bg-emerald-950/90 border border-amber-400/50 text-center flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span className="font-display text-base sm:text-lg font-bold text-amber-200">
              {remainingTotal} / {treasures.length || 10} Still Hidden
            </span>
          </div>
          <button
            onClick={onToggleSound}
            className="p-2 rounded-xl bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-700 text-amber-200 cursor-pointer"
            title={soundOn ? 'Mute Stage Sounds' : 'Unmute Stage Sounds'}
          >
            {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Prominent Party Rule Reminder Banner */}
      <div className="rounded-2xl px-4 py-2.5 bg-gradient-to-r from-red-900/80 via-amber-900/75 to-red-900/80 border-2 border-amber-300/65 flex flex-wrap items-center justify-center gap-2 text-center shrink-0 shadow-lg">
        <AlertTriangle className="w-5 h-5 text-yellow-300 shrink-0" />
        <span className="font-display text-sm sm:text-base lg:text-lg font-extrabold tracking-wide text-yellow-100 uppercase">
          Reminder: Maximum of 1 Card Per Person Only!
        </span>
        <span className="hidden md:inline text-xs sm:text-sm font-semibold text-amber-200/90">
          • Find a hidden treasure card around the venue &amp; bring it to the host to claim!
        </span>
      </div>

      {/* Jeopardy-Style 3-Tier Prize Board (Fits 16:9 TV with zero scrolling) */}
      <main className="flex-1 min-h-0 rounded-3xl p-3.5 sm:p-5 bg-gradient-to-b from-blue-950/80 via-slate-950/85 to-emerald-950/85 border-2 border-amber-400/35 shadow-2xl flex flex-col gap-3.5">
        {/* TIER 1: (1) ₱500 GOLDEN GRAND TREASURE */}
        <div className="flex-[1.25] min-h-0 flex flex-col gap-1.5">
          <div className="text-center text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.25em] text-yellow-200 shrink-0">
            ★ Grand Golden Treasure (1 Card) ★
          </div>
          <div className="flex-1 min-h-0 flex justify-center">
            {golden.map((tile) => (
              <div
                key={tile.id}
                className={`w-full max-w-xl rounded-3xl flex flex-col items-center justify-center text-center px-6 py-3 relative overflow-hidden ${
                  tile.claimed ? 'jeopardy-tile-used' : 'jeopardy-tile-golden'
                }`}
              >
                {tile.claimed ? (
                  <>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-xs font-bold uppercase tracking-widest mb-1">
                      <CheckCircle2 className="w-4 h-4" /> Found &amp; Claimed
                    </div>
                    <span className="font-display text-3xl sm:text-5xl font-bold text-slate-500/45 line-through">
                      {formatPeso(tile.value)}
                    </span>
                    {tile.claimedBy && (
                      <span className="text-sm sm:text-base font-bold text-amber-200/80 mt-1">
                        Claimed by {tile.claimedBy}
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <span className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.25em] text-yellow-100 drop-shadow">
                      ★ Golden Jackpot Card ★
                    </span>
                    <span className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]">
                      {formatPeso(tile.value)}
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* TIER 2: (3) ₱300 TREASURES */}
        <div className="flex-1 min-h-0 flex flex-col gap-1.5">
          <div className="text-center text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-amber-200/90 shrink-0">
            Major Treasures (3 Cards)
          </div>
          <div className="flex-1 min-h-0 grid grid-cols-3 gap-3 max-w-5xl w-full mx-auto">
            {major.map((tile) => (
              <div
                key={tile.id}
                className={`rounded-2xl flex flex-col items-center justify-center text-center px-3 py-2 relative overflow-hidden ${
                  tile.claimed ? 'jeopardy-tile-used' : 'jeopardy-tile'
                }`}
              >
                {tile.claimed ? (
                  <>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300/80 mb-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Claimed
                    </span>
                    <span className="font-display text-2xl sm:text-4xl font-bold text-slate-500/45 line-through">
                      {formatPeso(tile.value)}
                    </span>
                    {tile.claimedBy && (
                      <span className="text-xs font-semibold text-amber-200/75 truncate max-w-full mt-0.5">
                        {tile.claimedBy}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="font-display text-3xl sm:text-5xl font-bold text-amber-300 drop-shadow-[0_3px_6px_rgba(0,0,0,0.65)]">
                    {formatPeso(tile.value)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* TIER 3: (6) ₱100 TREASURES */}
        <div className="flex-1 min-h-0 flex flex-col gap-1.5">
          <div className="text-center text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-emerald-200/85 shrink-0">
            Classic Treasures (6 Cards)
          </div>
          <div className="flex-1 min-h-0 grid grid-cols-3 sm:grid-cols-6 gap-2.5 w-full">
            {classic.map((tile) => (
              <div
                key={tile.id}
                className={`rounded-2xl flex flex-col items-center justify-center text-center px-2 py-2 relative overflow-hidden ${
                  tile.claimed ? 'jeopardy-tile-used' : 'jeopardy-tile'
                }`}
              >
                {tile.claimed ? (
                  <>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300/80">
                      <CheckCircle2 className="w-3 h-3" /> Claimed
                    </span>
                    <span className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-slate-500/45 line-through">
                      {formatPeso(tile.value)}
                    </span>
                    {tile.claimedBy && (
                      <span className="text-[11px] font-semibold text-amber-200/75 truncate max-w-full">
                        {tile.claimedBy}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-amber-300 drop-shadow-[0_3px_6px_rgba(0,0,0,0.65)]">
                    {formatPeso(tile.value)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Live Breakdown */}
        <div className="pt-2 border-t border-emerald-800/60 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-semibold text-amber-200/90 shrink-0">
          <span>Still Unclaimed:</span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-yellow-200 font-bold">
            {remaining500}× ₱500 Golden
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-900/70 border border-amber-300/35 text-amber-200 font-bold">
            {remaining300}× ₱300
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-900/70 border border-amber-300/35 text-amber-200 font-bold">
            {remaining100}× ₱100
          </span>
        </div>
      </main>
    </div>
  );
}
