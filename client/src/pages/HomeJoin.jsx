import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, ArrowRight, Tv } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { AVATARS } from '../lib/avatars';

export default function HomeJoin() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [code, setCode] = useState((searchParams.get('code') || '').toUpperCase());
  const [name, setName] = useState(() => localStorage.getItem('xmas2026_player_name') || '');
  const [avatar, setAvatar] = useState(() => localStorage.getItem('xmas2026_player_avatar') || '🎅');
  const [error, setError] = useState('');
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    const paramCode = searchParams.get('code');
    if (paramCode) setCode(paramCode.toUpperCase());
  }, [searchParams]);

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    const cleanCode = code.trim().toUpperCase();
    const cleanName = name.trim();
    if (cleanCode.length < 3) {
      setError('Enter the 4-character room code shown on the screen.');
      return;
    }
    if (!cleanName) {
      setError('Enter your name or team name to join.');
      return;
    }

    setJoining(true);
    try {
      await apiRequest(`/api/rooms/${cleanCode}/public`);
      localStorage.setItem('xmas2026_player_name', cleanName);
      localStorage.setItem('xmas2026_player_avatar', avatar);
      navigate(`/play/${cleanCode}`, {
        state: { name: cleanName, avatar },
      });
    } catch (err) {
      setError(err.message || 'Could not find that room.');
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="w-full max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">🎄</span>
          <span className="font-display font-bold text-lg tracking-wide text-amber-200">
            Christmas 2026 Games
          </span>
        </div>
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-full bg-emerald-900/70 hover:bg-emerald-800/80 border border-amber-300/25 text-amber-100 transition"
        >
          <ShieldCheck className="w-4 h-4 text-amber-300" />
          Admin Host
        </Link>
      </header>

      {/* Main Join Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md festive-card rounded-3xl p-6 sm:p-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/25 border border-red-400/35 text-red-200 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              No Login Needed for Guests
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
              Join the Party!
            </h1>
            <p className="text-emerald-200/80 text-sm mt-1.5">
              Enter the room code from the host screen to jump straight in.
            </p>
          </div>

          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-1.5">
                Room Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. X7K2"
                className="w-full text-center font-display text-2xl tracking-[0.28em] uppercase px-4 py-3 rounded-2xl bg-emerald-950/80 border border-emerald-700/70 focus:border-amber-400 focus:outline-none text-white placeholder:text-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-1.5">
                Your Name / Team Name
              </label>
              <input
                type="text"
                maxLength={28}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tita Marites / Team Rudolph"
                className="w-full px-4 py-3 rounded-2xl bg-emerald-950/80 border border-emerald-700/70 focus:border-amber-400 focus:outline-none text-white placeholder:text-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-2">
                Pick Your Avatar ({AVATARS.length} icons)
              </label>
              <div className="grid grid-cols-6 gap-2 max-h-44 overflow-y-auto pr-1">
                {AVATARS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setAvatar(item)}
                    className={`text-2xl py-2 rounded-xl border transition cursor-pointer ${
                      avatar === item
                        ? 'bg-amber-400/25 border-amber-300 scale-105 shadow-md'
                        : 'bg-emerald-950/60 border-emerald-800/70 hover:bg-emerald-900/60'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-red-950/80 border border-red-500/50 px-3.5 py-2.5 text-sm text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={joining}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-display font-bold text-lg bg-gradient-to-r from-red-600 via-red-500 to-amber-500 hover:brightness-110 active:scale-[0.99] text-white shadow-lg shadow-red-950/50 transition cursor-pointer disabled:opacity-60"
            >
              {joining ? 'Joining Room...' : 'Join Live Game'}
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          {code.trim().length >= 3 && (
            <div className="mt-5 pt-4 border-t border-emerald-800/60 text-center">
              <Link
                to={`/stage/${code.trim().toUpperCase()}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-amber-300 transition"
              >
                <Tv className="w-4 h-4" />
                Open Big-Screen Question View for {code.trim().toUpperCase()}
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
