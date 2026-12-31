import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Tv,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Coins,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Sparkles,
  UserPlus,
  Trash2,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import StageControlBar from './StageControlBar';
import { formatPesoExact, formatCloseness } from './PotMoneyStage';
import AvatarPicker from './AvatarPicker';
import { useConfirm } from '../context/ConfirmContext';

export default function PotMoneyAdminHost({
  room,
  emitAdmin,
  copied,
  onCopyJoinLink,
  soundOn,
  onToggleSound,
  onEndRoom,
}) {
  const pot = room.potMoney || {
    entriesOpen: true,
    status: 'collecting',
    hasActualAmount: false,
    actualAmount: null,
    entries: [],
    rankings: [],
  };
  const adminPot = room.adminPotMoney || { actualAmount: null, rankings: [] };

  const [actualInput, setActualInput] = useState(
    adminPot.actualAmount !== null ? String(adminPot.actualAmount) : ''
  );
  const [showSecret, setShowSecret] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [guestName, setGuestName] = useState('');
  const [guestGuess, setGuestGuess] = useState('');
  const [guestAvatar, setGuestAvatar] = useState('🎅');
  const [feedback, setFeedback] = useState('');
  const confirm = useConfirm();

  useEffect(() => {
    if (adminPot.actualAmount !== null && actualInput === '') {
      setActualInput(String(adminPot.actualAmount));
    }
  }, [adminPot.actualAmount, actualInput]);

  const flash = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 2800);
  };

  const handleSaveActual = (e) => {
    e.preventDefault();
    if (actualInput.trim() === '') return;
    emitAdmin('pot:admin-set-actual', { amount: Number(actualInput) });
    flash('Secret official Pot Money saved (hidden from TV)!');
  };

  const handleAddEntry = (e) => {
    e.preventDefault();
    if (!guestName.trim() || guestGuess.trim() === '') return;
    emitAdmin('pot:admin-add-entry', {
      name: guestName.trim(),
      avatar: guestAvatar,
      guess: Number(guestGuess),
    });
    setGuestName('');
    setGuestGuess('');
    flash(`Added guess for ${guestName.trim()}!`);
  };

  const canReveal =
    adminPot.actualAmount !== null &&
    (pot.entries || []).length > 0 &&
    pot.status !== 'revealing';

  const entries = pot.entries || [];
  const hostRankings = adminPot.rankings || [];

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
                  <Coins className="w-3 h-3" /> Pot Money
                </span>
              </div>
              <div className="text-xs text-emerald-300/80">
                Admin Host View • Secret Pot Total Hidden From TV Until Reveal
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

      {/* Prominent Mobile-First Centered Stage Screen Control */}
      <StageControlBar room={room} emitAdmin={emitAdmin} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT (7 cols): Secret Pot Amount + Find Closest Trigger + Manual Entry */}
        <div className="lg:col-span-7 space-y-5">
          {feedback && (
            <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/50 px-4 py-2.5 text-sm font-semibold text-emerald-100">
              {feedback}
            </div>
          )}

          {/* 1. SECRET OFFICIAL POT MONEY + BIG REVEAL TRIGGER */}
          <section className="festive-card rounded-3xl p-5 space-y-4 border-amber-300/35">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] uppercase tracking-widest font-bold text-amber-300">
                  Step 1 • Host Eyes Only
                </span>
                <h2 className="font-display text-xl font-bold text-white">
                  Secret Official Pot Money Total
                </h2>
              </div>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${adminPot.actualAmount !== null
                  ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200'
                  : 'bg-red-900/60 border border-red-500/40 text-red-200'
                  }`}
              >
                {adminPot.actualAmount !== null
                  ? showSecret
                    ? `Saved: ${formatPesoExact(adminPot.actualAmount)}`
                    : 'Saved (Hidden)'
                  : 'Not Set Yet'}
              </span>
            </div>

            <form onSubmit={handleSaveActual} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-display font-bold text-amber-300 text-lg">
                  ₱
                </span>
                <input
                  type={showSecret ? 'number' : 'password'}
                  step="any"
                  min="0"
                  inputMode="decimal"
                  value={actualInput}
                  onChange={(e) => setActualInput(e.target.value)}
                  placeholder="Enter exact pot money total..."
                  className="w-full pl-9 pr-11 py-3 rounded-2xl bg-emerald-950/85 border border-emerald-700 focus:border-amber-400 focus:outline-none text-white font-display text-lg"
                />
                <button
                  type="button"
                  onClick={() => setShowSecret((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-emerald-300 hover:text-amber-300 cursor-pointer"
                  title={showSecret ? 'Hide amount' : 'Show amount'}
                >
                  {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                type="submit"
                className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-sm cursor-pointer shrink-0"
              >
                Save Secret Pot
              </button>
            </form>

            {/* BIG FIND CLOSEST WINNER BUTTON */}
            <div className="pt-3 border-t border-emerald-800/70 space-y-3">
              <button
                type="button"
                disabled={!canReveal}
                onClick={() => emitAdmin('pot:admin-start-reveal')}
                className="w-full py-4 px-6 rounded-2xl font-display font-extrabold text-lg sm:text-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:brightness-110 active:scale-[0.99] text-emerald-950 shadow-lg shadow-amber-950/50 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-6 h-6" />
                {pot.status === 'revealing'
                  ? 'Spotlight Hovering on TV...'
                  : pot.status === 'revealed'
                    ? 'Replay Spotlight & Find Closest!'
                    : 'Find Closest Winner!'}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    emitAdmin('pot:admin-toggle-entries', { open: !pot.entriesOpen })
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition ${pot.entriesOpen
                    ? 'bg-emerald-800 hover:bg-emerald-700 text-emerald-100'
                    : 'bg-red-900/80 hover:bg-red-800 text-red-100'
                    }`}
                >
                  {pot.entriesOpen ? (
                    <>
                      <Unlock className="w-3.5 h-3.5" /> Guest Entries: OPEN
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" /> Guest Entries: LOCKED
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => emitAdmin('pot:admin-reset', { clearEntries: false })}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-xs font-semibold text-amber-200 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Back to Guesses
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await confirm({
                        title: 'Clear All Guesses & Pot Total?',
                        message:
                          'This will remove every submitted guess and reset the secret official pot amount.',
                        confirmText: 'Clear All',
                        variant: 'danger',
                      });
                      if (ok) {
                        emitAdmin('pot:admin-reset', { clearEntries: true });
                        setActualInput('');
                      }
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-800/70 text-xs font-semibold text-red-200 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear All
                  </button>
                </div>
              </div>

              {/* Quick Award Pot Prize to Universal Winnings Leaderboard once revealed */}
              {pot.status === 'revealed' && pot.rankings?.[0] && (
                <div className="rounded-2xl bg-amber-400/15 border border-amber-300/50 p-3.5 space-y-2">
                  <div className="text-xs font-bold text-amber-200">
                    Add Prize to {pot.rankings[0].avatar} {pot.rankings[0].name}&apos;s Progressive
                    Winnings:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[200, 500, 1000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          emitAdmin('pot:admin-award-prize', {
                            entryId: pot.rankings[0].id,
                            amount: amt,
                          });
                          flash(`Added +₱${amt.toLocaleString('en-PH')} to ${pot.rankings[0].name}!`);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-display font-bold text-xs cursor-pointer"
                      >
                        +₱{amt.toLocaleString('en-PH')}
                      </button>
                    ))}
                    {pot.actualAmount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          emitAdmin('pot:admin-award-prize', {
                            entryId: pot.rankings[0].id,
                            amount: pot.actualAmount,
                          });
                          flash(
                            `Added full pot (${formatPesoExact(pot.actualAmount)}) to ${pot.rankings[0].name}!`
                          );
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-display font-bold text-xs cursor-pointer"
                      >
                        +Full Pot ({formatPesoExact(pot.actualAmount)})
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 2. ADD MANUAL ENTRY FOR SOMEONE (e.g., Lolo/Lola without QR) */}
          <section className="festive-card rounded-3xl p-5 space-y-3">
            <div>
              <span className="text-[11px] uppercase tracking-widest font-bold text-amber-300">
                Step 2 • Host Entry
              </span>
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-amber-300" />
                Add a Guess for Someone
              </h2>
            </div>

            <form onSubmit={handleAddEntry} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  maxLength={32}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Guest Name (e.g. Lolo Jun)"
                  className="px-3.5 py-2.5 rounded-2xl bg-emerald-950/85 border border-emerald-700 focus:border-amber-400 focus:outline-none text-sm text-white"
                />
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-display font-bold text-amber-300">
                    ₱
                  </span>
                  <input
                    type="number"
                    required
                    step="any"
                    min="0"
                    inputMode="decimal"
                    value={guestGuess}
                    onChange={(e) => setGuestGuess(e.target.value)}
                    placeholder="Their Guess (e.g. 12500)"
                    className="w-full pl-8 pr-3.5 py-2.5 rounded-2xl bg-emerald-950/85 border border-emerald-700 focus:border-amber-400 focus:outline-none text-sm text-white font-display font-bold"
                  />
                </div>
              </div>

              <AvatarPicker value={guestAvatar} onChange={setGuestAvatar} />

              <button
                type="submit"
                className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-display font-bold text-sm cursor-pointer"
              >
                + Add / Update Entry
              </button>
            </form>
          </section>
        </div>

        {/* RIGHT (5 cols): ALL ENTRIES + OPTIONAL PRIVATE TOP-3 PEEK */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Private Top-3 Preview (Host Eyes Only) */}
          {hostRankings.length > 0 && (
            <div className="festive-card rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-amber-200 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-amber-300" />
                  Host-Only Top 3 Preview
                </h3>
                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-xs font-semibold text-amber-200 cursor-pointer"
                >
                  {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showPreview ? 'Hide' : 'Peek'}
                </button>
              </div>

              {showPreview ? (
                <ul className="space-y-2">
                  {hostRankings.slice(0, 3).map((r) => (
                    <li
                      key={r.id}
                      className="rounded-xl bg-emerald-950/80 border border-amber-300/30 px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-display font-bold text-amber-300 text-sm">
                          #{r.rank}
                        </span>
                        <span>{r.avatar}</span>
                        <span className="font-semibold text-sm text-white truncate">{r.name}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-display font-bold text-amber-300 text-sm">
                          {formatPesoExact(r.guess)}
                        </div>
                        <div className="text-[10px] text-emerald-300">{formatCloseness(r)}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-emerald-300/70">
                  Hidden so even you can stay surprised — tap Peek to verify who&apos;s closest.
                </p>
              )}
            </div>
          )}

          {/* Submitted Entries List */}
          <div className="festive-card rounded-3xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-amber-200">
                All Guesses ({entries.length})
              </h2>
              <span className="text-xs text-emerald-300/75">QR + Host entries</span>
            </div>

            {entries.length === 0 ? (
              <div className="text-center py-8 text-xs text-emerald-300/65">
                No guesses yet. Guests can scan the QR at <strong>/play/{room.code}</strong> or add
                entries on the left!
              </div>
            ) : (
              <ul className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {entries.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-2xl bg-emerald-950/75 border border-emerald-800 px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl shrink-0">{entry.avatar}</span>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-white truncate">
                          {entry.name}
                        </div>
                        <div className="text-[10px] text-emerald-400/80">
                          {entry.isManual ? 'Added by Host' : 'Joined via QR'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-display font-bold text-base text-amber-300">
                        {formatPesoExact(entry.guess)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          emitAdmin('pot:admin-remove-entry', { entryId: entry.id })
                        }
                        className="p-1.5 rounded-lg text-emerald-400 hover:text-red-300 cursor-pointer"
                        title="Remove Entry"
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
