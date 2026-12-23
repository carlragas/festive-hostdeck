import { useEffect, useState, useRef } from 'react';
import { Coins, Trophy, QrCode, Volume2, VolumeX, Lock, Sparkles, Medal } from 'lucide-react';
import QRCodeBox from './QRCodeBox';
import { playTickSound, playFanfareSound } from '../lib/sound';

export function formatPesoExact(amount) {
  const num = Number(amount || 0);
  const hasDecimals = Math.abs(num % 1) > 0.001;
  return `₱${num.toLocaleString('en-PH', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCloseness(item) {
  if (!item) return '';
  if (item.isExact || item.diff === 0) return 'EXACT MATCH! 🎯';
  const dir = item.signedDiff > 0 ? 'over' : 'under';
  return `Only ${formatPesoExact(item.diff)} off (${dir})`;
}

export default function PotMoneyStage({
  room,
  joinUrl,
  showQr,
  onToggleQr,
  soundOn,
  onToggleSound,
}) {
  const pot = room.potMoney || {
    entriesOpen: true,
    status: 'collecting',
    revealTick: 0,
    hasActualAmount: false,
    actualAmount: null,
    targetWinnerEntryId: null,
    rankings: [],
    entries: [],
  };

  const entries = pot.entries || [];
  const rankings = pot.rankings || [];
  const [hoveredEntryId, setHoveredEntryId] = useState(null);

  const soundRef = useRef(soundOn);
  const prevStatusRef = useRef(pot.status);
  soundRef.current = soundOn;

  // Play victory fanfare when transitioning into 'revealed'
  useEffect(() => {
    if (pot.status === 'revealed' && prevStatusRef.current !== 'revealed' && soundRef.current) {
      playFanfareSound();
    }
    prevStatusRef.current = pot.status;
  }, [pot.status]);

  // Dramatic decelerating spotlight hover animation across all names during 'revealing'
  useEffect(() => {
    if (pot.status !== 'revealing' || entries.length === 0) {
      setHoveredEntryId(null);
      return;
    }

    let cancelled = false;
    const timers = [];

    // Build a suspenseful ~4.55s sequence of steps that slows down & lands on targetWinnerEntryId
    const intervals = [
      70, 70, 75, 75, 80, 80, 85, 90, 95, 100,
      110, 120, 135, 150, 170, 195, 225, 265, 315, 380, 460,
    ];

    const winnerIdx = Math.max(
      0,
      entries.findIndex((e) => e.id === pot.targetWinnerEntryId)
    );
    const n = entries.length;
    const totalSteps = intervals.length;
    // Choose start index so that after (totalSteps - 1) increments we land squarely on winnerIdx
    const startIdx = ((winnerIdx - (totalSteps - 1)) % n + n) % n;

    let elapsed = 0;
    intervals.forEach((stepMs, step) => {
      const idx = n === 1 ? 0 : (startIdx + step) % n;
      const entryId = entries[idx].id;
      const t = setTimeout(() => {
        if (cancelled) return;
        setHoveredEntryId(entryId);
        if (soundRef.current) {
          // Pitch rises gently as tension builds
          const pitch = 440 + Math.round((step / totalSteps) * 320);
          playTickSound(pitch);
        }
      }, elapsed);
      timers.push(t);
      elapsed += stepMs;
    });

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [pot.status, pot.revealTick, pot.targetWinnerEntryId, entries]);

  const first = rankings[0] || null;
  const second = rankings[1] || null;
  const third = rankings[2] || null;

  return (
    <div className="relative z-10 h-screen overflow-hidden flex flex-col p-3 sm:p-4 lg:p-5 max-w-[1600px] mx-auto gap-3">
      {/* Compact Stage Header */}
      <header className="festive-card rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-700 border border-yellow-200/70 flex items-center justify-center text-xl shrink-0">
            💰
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                {room.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-[11px] font-bold text-amber-200 inline-flex items-center gap-1">
                <Coins className="w-3 h-3" />
                Guess the Pot Money
              </span>
              <span className="hidden md:inline-block px-2.5 py-0.5 rounded-full bg-emerald-900/80 border border-emerald-600/50 text-[11px] font-semibold text-emerald-200">
                {entries.length} {entries.length === 1 ? 'guess' : 'guesses'} entered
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

      {/* Main Content */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT / MAIN AREA */}
        <section
          className={`${
            showQr && pot.status !== 'revealed' ? 'lg:col-span-9' : 'lg:col-span-12'
          } min-h-0 flex flex-col gap-3`}
        >
          {pot.status === 'revealed' && first ? (
            /* REVEALED PODIUM VIEW: Official Pot + 1st, 2nd & 3rd Closest Placers */
            <div className="flex-1 min-h-0 animate-tile-zoom rounded-3xl p-5 sm:p-7 bg-gradient-to-b from-emerald-950/95 via-[#07261b] to-slate-950/95 border-2 border-amber-300/70 shadow-2xl flex flex-col justify-between gap-4 overflow-hidden">
              {/* Official Pot Money Banner */}
              <div className="text-center space-y-1 shrink-0">
                <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-400/20 border border-amber-300/50 text-xs font-extrabold uppercase tracking-[0.22em] text-amber-200">
                  <Sparkles className="w-3.5 h-3.5" /> Official Christmas Pot Money Total
                </div>
                <div className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold text-amber-300 drop-shadow-[0_4px_20px_rgba(251,191,36,0.45)]">
                  {formatPesoExact(pot.actualAmount)}
                </div>
              </div>

              {/* #1 CLOSEST WINNER HERO CARD */}
              <div className="max-w-3xl w-full mx-auto rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-amber-500/25 via-yellow-400/25 to-amber-500/25 border-2 border-yellow-300 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-amber-400 text-emerald-950 flex items-center justify-center text-4xl sm:text-5xl shadow-lg shrink-0">
                    {first.avatar}
                  </div>
                  <div className="text-center sm:text-left">
                    <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-extrabold text-yellow-200">
                      <Trophy className="w-4 h-4 text-yellow-300" />
                      1st Place — Closest Winner!
                    </div>
                    <div className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
                      {first.name}
                    </div>
                  </div>
                </div>

                <div className="text-center sm:text-right shrink-0">
                  <div className="text-xs uppercase tracking-wider text-amber-200/80 font-semibold">
                    Guessed
                  </div>
                  <div className="font-display text-3xl sm:text-4xl font-extrabold text-amber-300">
                    {formatPesoExact(first.guess)}
                  </div>
                  <div className="mt-1 inline-block px-3 py-1 rounded-full bg-emerald-500/30 border border-emerald-300/60 text-xs sm:text-sm font-bold text-emerald-100">
                    {formatCloseness(first)}
                  </div>
                </div>
              </div>

              {/* 2ND & 3RD PLACERS */}
              <div className="max-w-4xl w-full mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3.5 shrink-0">
                {second ? (
                  <div className="rounded-2xl p-4 bg-emerald-950/85 border border-slate-300/45 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-slate-200/20 border border-slate-200/50 flex items-center justify-center text-2xl shrink-0">
                        {second.avatar}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] uppercase tracking-widest font-bold text-slate-200 flex items-center gap-1">
                          <Medal className="w-3.5 h-3.5 text-slate-200" /> 2nd Place
                        </div>
                        <div className="font-display text-xl sm:text-2xl font-bold text-white truncate">
                          {second.name}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-display text-xl sm:text-2xl font-bold text-amber-200">
                        {formatPesoExact(second.guess)}
                      </div>
                      <div className="text-xs font-semibold text-emerald-300">
                        {formatCloseness(second)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div />
                )}

                {third ? (
                  <div className="rounded-2xl p-4 bg-emerald-950/85 border border-amber-600/55 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-amber-700/25 border border-amber-500/50 flex items-center justify-center text-2xl shrink-0">
                        {third.avatar}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] uppercase tracking-widest font-bold text-amber-300 flex items-center gap-1">
                          <Medal className="w-3.5 h-3.5 text-amber-400" /> 3rd Place
                        </div>
                        <div className="font-display text-xl sm:text-2xl font-bold text-white truncate">
                          {third.name}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-display text-xl sm:text-2xl font-bold text-amber-200">
                        {formatPesoExact(third.guess)}
                      </div>
                      <div className="text-xs font-semibold text-emerald-300">
                        {formatCloseness(third)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div />
                )}
              </div>
            </div>
          ) : (
            /* COLLECTING & REVEALING SPOTLIGHT VIEW */
            <div className="flex-1 min-h-0 festive-card rounded-3xl p-4 sm:p-6 flex flex-col gap-4 overflow-hidden">
              {/* Top Pot Vault Banner */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-emerald-800/70 shrink-0">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-amber-200">
                    {pot.status === 'revealing'
                      ? '✨ Finding the Closest Guess...'
                      : 'How Much Is in the Christmas Pot?'}
                  </h2>
                  <p className="text-xs sm:text-sm text-emerald-200/80">
                    {pot.status === 'revealing'
                      ? 'Drumroll please! Watch the spotlight...'
                      : pot.entriesOpen
                        ? 'Scan the QR code to enter your guess, or tell the host!'
                        : 'Entries are locked! Get ready for the big reveal...'}
                  </p>
                </div>

                <div
                  className={`px-4 py-2 rounded-2xl border flex items-center gap-2.5 ${
                    pot.status === 'revealing'
                      ? 'bg-amber-400/25 border-yellow-300 animate-pulse'
                      : pot.hasActualAmount
                        ? 'bg-emerald-900/80 border-amber-300/50'
                        : 'bg-emerald-950/75 border-emerald-700'
                  }`}
                >
                  <Lock className="w-4 h-4 text-amber-300" />
                  <div>
                    <div className="text-[10px] uppercase tracking-widest font-bold text-amber-300/90">
                      Secret Pot Total
                    </div>
                    <div className="font-display text-lg font-bold text-white tracking-wider">
                      {pot.hasActualAmount ? '₱ ???,??? (Locked)' : 'Not set yet'}
                    </div>
                  </div>
                </div>
              </div>

              {/* All Guesses Grid (Spotlight bounces across these cards during 'revealing'!) */}
              {entries.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
                  <div className="text-6xl">💰</div>
                  <div className="font-display text-2xl font-bold text-amber-200">
                    Waiting for Guesses...
                  </div>
                  <p className="text-sm text-emerald-200/75 max-w-md">
                    Guests can scan the QR code or enter room code{' '}
                    <strong className="text-white tracking-widest">{room.code}</strong> to submit
                    their pot money guess!
                  </p>
                </div>
              ) : (
                <div className="flex-1 min-h-0 overflow-y-auto pr-1">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 p-1">
                    {entries.map((entry) => {
                      const isSpotlight = pot.status === 'revealing' && hoveredEntryId === entry.id;
                      const isDimmed = pot.status === 'revealing' && !isSpotlight;
                      return (
                        <div
                          key={entry.id}
                          className={`rounded-2xl p-3.5 border transition-transform duration-75 will-change-transform flex flex-col items-center text-center gap-1.5 ${
                            isSpotlight
                              ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-yellow-500 border-white scale-105 z-10'
                              : isDimmed
                                ? 'bg-emerald-950/60 border-emerald-800/50 opacity-50'
                                : 'bg-emerald-950/85 border-emerald-700/80'
                          }`}
                        >
                          <div className="text-3xl">{entry.avatar}</div>
                          <div
                            className={`font-display font-bold text-base truncate w-full ${
                              isSpotlight ? 'text-emerald-950' : 'text-white'
                            }`}
                          >
                            {entry.name}
                          </div>
                          <div
                            className={`font-display font-extrabold text-xl ${
                              isSpotlight ? 'text-emerald-950' : 'text-amber-300'
                            }`}
                          >
                            {formatPesoExact(entry.guess)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* RIGHT: Toggleable QR Join Card (hidden automatically when podium is revealed for max TV impact) */}
        {showQr && joinUrl && pot.status !== 'revealed' && (
          <aside className="lg:col-span-3 min-h-0 flex flex-col justify-center">
            <div className="festive-card rounded-3xl p-5 flex flex-col items-center text-center gap-3">
              <div className="text-xs uppercase tracking-widest font-bold text-amber-300">
                Scan to Enter Your Guess
              </div>
              <QRCodeBox url={joinUrl} size={172} />
              <div className="text-xs text-emerald-200/80 break-all bg-emerald-950/70 px-3 py-1.5 rounded-xl border border-emerald-800 w-full">
                {joinUrl}
              </div>
              <p className="text-xs text-emerald-300/75">
                No login needed — just enter your name and your ₱ guess!
              </p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

