import {
  Tv,
  Sparkles,
  Zap,
  Grid3X3,
  Coins,
  Gift,
  RotateCcw,
  Image as ImageIcon,
  Play,
} from 'lucide-react';

const DISPLAY_OPTIONS = [
  { id: 'cover', label: 'Cover Page', sub: 'Welcome Screen', icon: Sparkles },
  { id: 'pot-money', label: 'Pot Money', sub: 'Closest Guess', icon: Coins },
  { id: 'hidden-treasures', label: '10 Hidden', sub: '₱500/₱300/₱100', icon: Gift },
  { id: 'buzzer-trivia', label: 'Classic Trivia', sub: 'Fastest Finger', icon: Zap },
  { id: 'holiday-jeopardy', label: 'Jeopardy', sub: '₱50–₱500 Board', icon: Grid3X3 },
];

export default function StageControlBar({ room, emitAdmin }) {
  const stageDisplay = room.stageDisplay || 'cover';
  const coverAnimated = room.coverAnimated !== false;
  const coverTheme = room.coverTheme || 'marquez';
  const themeLabel = coverTheme === 'lava' ? 'Lava' : 'Marquez';

  const liveLabel =
    stageDisplay === 'cover'
      ? `Cover (${themeLabel} • ${coverAnimated ? 'Animated' : 'Static'})`
      : stageDisplay === 'pot-money'
        ? 'Guess the Pot Money'
        : stageDisplay === 'hidden-treasures'
          ? '10 Hidden Treasures'
          : stageDisplay === 'buzzer-trivia'
            ? 'Classic Trivia'
            : 'Holiday Jeopardy';

  return (
    <section className="max-w-7xl w-full mx-auto px-4 pt-4">
      <div className="festive-card rounded-3xl p-4 sm:p-5 border-2 border-amber-400/35 bg-gradient-to-b from-emerald-900/80 via-emerald-950/90 to-emerald-950/95 shadow-xl space-y-4">
        {/* Centered Title & Prominent Live TV Status Pill */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] font-bold text-amber-300/90">
            <Tv className="w-4 h-4" />
            Stage Screen Control
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-sm font-display font-bold text-amber-100 shadow-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span>ON TV: {liveLabel}</span>
          </div>
        </div>

        {/* Thumb-Friendly Grid on Mobile, 5 Columns on Desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 max-w-4xl mx-auto">
          {DISPLAY_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = stageDisplay === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={opt.disabled}
                onClick={() =>
                  emitAdmin('stage:set-display', {
                    roomCode: room.code,
                    stageDisplay: opt.id,
                  })
                }
                className={`min-h-[64px] px-3 py-3 rounded-2xl border flex flex-col items-center justify-center gap-1 text-center transition active:scale-[0.98] ${
                  opt.disabled
                    ? 'bg-emerald-950/40 border-emerald-800/50 text-emerald-500/60 cursor-not-allowed'
                    : active
                      ? 'bg-gradient-to-b from-amber-300 to-amber-400 border-yellow-200 text-emerald-950 shadow-lg shadow-amber-500/25 cursor-pointer'
                      : 'bg-emerald-950/80 hover:bg-emerald-900/90 border-emerald-700/80 hover:border-amber-300/50 text-emerald-100 cursor-pointer'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    opt.disabled
                      ? 'text-emerald-600'
                      : active
                        ? 'text-emerald-950'
                        : 'text-amber-300'
                  }`}
                />
                <span className="font-display font-bold text-sm leading-tight">{opt.label}</span>
                <span
                  className={`text-[10px] font-semibold leading-none ${
                    opt.disabled
                      ? 'text-emerald-600'
                      : active
                        ? 'text-emerald-900/80'
                        : 'text-emerald-300/70'
                  }`}
                >
                  {opt.sub}
                </span>
              </button>
            );
          })}
        </div>

        {/* Centered Cover Page Controls: Family Theme (Marquez / Lava) + Mode (Static / Animated) */}
        <div className="pt-2 border-t border-emerald-800/70 flex flex-col md:flex-row items-center justify-center gap-3 max-w-3xl mx-auto">
          {/* Family Cover View Switcher */}
          <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-300/80 shrink-0">
              Cover View:
            </span>
            <div className="w-full sm:w-auto grid grid-cols-2 p-1 rounded-2xl bg-emerald-950/90 border border-emerald-700/80 gap-1">
              <button
                type="button"
                onClick={() =>
                  emitAdmin('stage:set-cover-theme', {
                    roomCode: room.code,
                    theme: 'marquez',
                  })
                }
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-display font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  coverTheme === 'marquez'
                    ? 'bg-amber-400 text-emerald-950 shadow'
                    : 'text-emerald-300/80 hover:text-white'
                }`}
              >
                🎄 Marquez
              </button>
              <button
                type="button"
                onClick={() =>
                  emitAdmin('stage:set-cover-theme', {
                    roomCode: room.code,
                    theme: 'lava',
                  })
                }
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-display font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  coverTheme === 'lava'
                    ? 'bg-amber-400 text-emerald-950 shadow'
                    : 'text-emerald-300/80 hover:text-white'
                }`}
              >
                🎄 Lava
              </button>
            </div>
          </div>

          {/* Animation Mode Switcher */}
          <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-300/80 shrink-0">
              Motion:
            </span>
            <div className="w-full sm:w-auto grid grid-cols-2 p-1 rounded-2xl bg-emerald-950/90 border border-emerald-700/80 gap-1">
              <button
                type="button"
                onClick={() =>
                  emitAdmin('stage:set-cover-animation', {
                    roomCode: room.code,
                    animated: false,
                  })
                }
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-display font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  !coverAnimated
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-emerald-300/80 hover:text-white'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                Static + Snow
              </button>
              <button
                type="button"
                onClick={() =>
                  emitAdmin('stage:set-cover-animation', {
                    roomCode: room.code,
                    animated: true,
                  })
                }
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-display font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  coverAnimated
                    ? 'bg-amber-400 text-emerald-950 shadow'
                    : 'text-emerald-300/80 hover:text-white'
                }`}
              >
                <Play className="w-4 h-4" />
                Animated
              </button>
            </div>

            {coverAnimated && (
              <button
                type="button"
                onClick={() =>
                  emitAdmin('stage:replay-cover-intro', {
                    roomCode: room.code,
                  })
                }
                className="w-full sm:w-auto min-h-[42px] px-3.5 py-2 rounded-2xl bg-emerald-900 hover:bg-emerald-800 border border-amber-300/40 text-amber-200 text-xs font-display font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
              >
                <RotateCcw className="w-4 h-4" />
                Replay
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
