import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { ShieldCheck, Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(username, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-4 py-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-200 hover:text-amber-300 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Guest Join
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md festive-card rounded-3xl p-6 sm:p-8">
          <div className="text-center mb-6">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center mb-3">
              <ShieldCheck className="w-8 h-8 text-amber-300" />
            </div>
            <h1 className="font-display text-3xl font-bold text-white">Admin Sign In</h1>
            <p className="text-sm text-emerald-200/80 mt-1">
              Restricted to game hosts for Answer Sheets and Live Room controls.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-1.5">
                Admin Username
              </label>
              <input
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-emerald-950/80 border border-emerald-700 focus:border-amber-400 focus:outline-none text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-1.5">
                Password
              </label>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-4 py-3 rounded-2xl bg-emerald-950/80 border border-emerald-700 focus:border-amber-400 focus:outline-none text-white"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-950/80 border border-red-500/50 px-3.5 py-2.5 text-sm text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-display font-bold text-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:brightness-110 text-emerald-950 shadow-lg transition cursor-pointer disabled:opacity-60"
            >
              <Lock className="w-4 h-4" />
              {submitting ? 'Signing In...' : 'Sign In as Admin'}
            </button>
          </form>

          <p className="text-center text-xs text-emerald-300/60 mt-5">
            Default local host login: <code className="text-amber-200">admin</code> /{' '}
            <code className="text-amber-200">christmas2026</code>
          </p>
        </div>
      </main>
    </div>
  );
}
