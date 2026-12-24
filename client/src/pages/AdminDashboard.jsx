import { useEffect, useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  LogOut,
  Play,
  BookOpen,
  Users,
  Plus,
  Trash2,
  Tv,
  Zap,
  Hand,
  Grid3X3,
  Coins,
  Gift,
  Edit3,
  Check,
  X,
  Sparkles,
  QrCode,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../context/ConfirmContext';
import { apiRequest } from '../lib/api';
import JeopardySetsManager from '../components/JeopardySetsManager';
import { AdminPhoneQrCard, AdminPhoneQrModal } from '../components/AdminPhoneQr';

const COLOR_PRESETS = ['#dc2626', '#15803d', '#d97706', '#2563eb', '#9333ea', '#0f766e'];

export default function AdminDashboard() {
  const { admin, logout } = useAuth();
  const confirm = useConfirm();
  const navigate = useNavigate();

  const [tab, setTab] = useState('host'); // 'host' | 'sheets' | 'jeopardy' | 'accounts'
  const [gameModes, setGameModes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [jeopardySets, setJeopardySets] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [showPhoneQr, setShowPhoneQr] = useState(false);

  // Create Room Form
  const [roomName, setRoomName] = useState('Christmas 2026 Party');
  const [selectedMode, setSelectedMode] = useState('pot-money');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedJeopardySetId, setSelectedJeopardySetId] = useState('');
  const [playMode, setPlayMode] = useState('both');
  const [creatingRoom, setCreatingRoom] = useState(false);

  // Answer Sheet Manager State
  const [activeCatId, setActiveCatId] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatColor, setNewCatColor] = useState('#dc2626');
  const [newQ, setNewQ] = useState({ prompt: '', answer: '', hint: '', points: 100 });
  const [editingQId, setEditingQId] = useState(null);
  const [editQData, setEditQData] = useState({ prompt: '', answer: '', hint: '', points: 100 });

  // Admin Account Form
  const [newAdmin, setNewAdmin] = useState({ username: '', displayName: '', password: '' });

  const loadData = useCallback(async () => {
    try {
      const [modesRes, catsRes, jSetsRes, roomsRes, accRes] = await Promise.all([
        apiRequest('/api/game-modes'),
        apiRequest('/api/admin/categories', { auth: true }),
        apiRequest('/api/admin/jeopardy-sets', { auth: true }),
        apiRequest('/api/admin/rooms', { auth: true }),
        apiRequest('/api/admin/accounts', { auth: true }),
      ]);
      setGameModes(modesRes.gameModes || []);
      const cats = catsRes.categories || [];
      setCategories(cats);
      const jSets = jSetsRes.sets || [];
      setJeopardySets(jSets);
      setRooms(roomsRes.rooms || []);
      setAccounts(accRes.admins || []);
      if (cats.length) {
        setSelectedCategoryId((prev) => prev || cats[0].id);
        setActiveCatId((prev) => prev || cats[0].id);
      }
      if (jSets.length) {
        setSelectedJeopardySetId((prev) => prev || jSets[0].id);
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const flash = (msg) => {
    setStatusMsg(msg);
    setErrorMsg('');
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setCreatingRoom(true);
    setErrorMsg('');
    try {
      const res = await apiRequest('/api/admin/rooms', {
        method: 'POST',
        auth: true,
        body: {
          name: roomName,
          gameMode: selectedMode,
          categoryId: selectedCategoryId,
          jeopardySetId: selectedJeopardySetId,
          playMode,
        },
      });
      navigate(`/admin/host/${res.room.code}`);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setCreatingRoom(false);
    }
  };

  const handleDeleteRoom = async (code) => {
    try {
      await apiRequest(`/api/admin/rooms/${code}`, { method: 'DELETE', auth: true });
      flash(`Closed room ${code}.`);
      loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      const res = await apiRequest('/api/admin/categories', {
        method: 'POST',
        auth: true,
        body: {
          name: newCatName,
          description: newCatDesc,
          color: newCatColor,
          compatibleModes: ['buzzer-trivia', 'gimme-5'],
        },
      });
      setNewCatName('');
      setNewCatDesc('');
      setActiveCatId(res.category.id);
      flash(`Created category "${res.category.name}".`);
      loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteCategory = async (catId) => {
    const ok = await confirm({
      title: 'Delete Category?',
      message: 'This will permanently delete this category and all of its questions.',
      confirmText: 'Delete Category',
      variant: 'danger',
    });
    if (!ok) return;
    try {
      await apiRequest(`/api/admin/categories/${catId}`, { method: 'DELETE', auth: true });
      if (activeCatId === catId) setActiveCatId('');
      flash('Category deleted.');
      loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!activeCatId || !newQ.prompt.trim() || !newQ.answer.trim()) return;
    try {
      await apiRequest(`/api/admin/categories/${activeCatId}/questions`, {
        method: 'POST',
        auth: true,
        body: newQ,
      });
      setNewQ({ prompt: '', answer: '', hint: '', points: 100 });
      flash('Question added to answer sheet.');
      loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleSaveEditQuestion = async (catId, qId) => {
    try {
      await apiRequest(`/api/admin/categories/${catId}/questions/${qId}`, {
        method: 'PUT',
        auth: true,
        body: editQData,
      });
      setEditingQId(null);
      flash('Question updated.');
      loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteQuestion = async (catId, qId) => {
    try {
      await apiRequest(`/api/admin/categories/${catId}/questions/${qId}`, {
        method: 'DELETE',
        auth: true,
      });
      flash('Question removed.');
      loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/accounts', {
        method: 'POST',
        auth: true,
        body: newAdmin,
      });
      setNewAdmin({ username: '', displayName: '', password: '' });
      flash('New admin account created.');
      loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const activeCategory = categories.find((c) => c.id === activeCatId) || categories[0] || null;

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-emerald-800/70 bg-emerald-950/95">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-2xl" title="Guest Join Home">
              🎄
            </Link>
            <div>
              <h1 className="font-display text-xl font-bold text-white flex items-center gap-2">
                Christmas 2026 Games
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 inline mr-1" />
                  Admin Portal
                </span>
              </h1>
              <p className="text-xs text-emerald-300/80">
                Signed in as <strong className="text-white">{admin?.displayName}</strong> (
                {admin?.username})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPhoneQr(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 text-amber-200 transition cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              Phone Admin QR
            </button>
            <Link
              to="/"
              className="text-xs font-semibold px-3 py-2 rounded-xl bg-emerald-900/70 hover:bg-emerald-800 text-emerald-100 transition"
            >
              Guest Join Page
            </Link>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-red-900/60 hover:bg-red-800 text-red-100 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab('host')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-display font-bold text-sm transition cursor-pointer ${
              tab === 'host'
                ? 'bg-amber-400 text-emerald-950 shadow-md'
                : 'festive-card text-emerald-100 hover:border-amber-300/40'
            }`}
          >
            <Play className="w-4 h-4" />
            Host Live Games
          </button>
          <button
            onClick={() => setTab('sheets')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-display font-bold text-sm transition cursor-pointer ${
              tab === 'sheets'
                ? 'bg-amber-400 text-emerald-950 shadow-md'
                : 'festive-card text-emerald-100 hover:border-amber-300/40'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Answer Sheets & Categories
          </button>
          <button
            onClick={() => setTab('jeopardy')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-display font-bold text-sm transition cursor-pointer ${
              tab === 'jeopardy'
                ? 'bg-amber-400 text-emerald-950 shadow-md'
                : 'festive-card text-emerald-100 hover:border-amber-300/40'
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
            Jeopardy Sets
          </button>
          <button
            onClick={() => setTab('accounts')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-display font-bold text-sm transition cursor-pointer ${
              tab === 'accounts'
                ? 'bg-amber-400 text-emerald-950 shadow-md'
                : 'festive-card text-emerald-100 hover:border-amber-300/40'
            }`}
          >
            <Users className="w-4 h-4" />
            Admin Accounts
          </button>
        </div>

        {statusMsg && (
          <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/50 px-4 py-2.5 text-sm text-emerald-100">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="rounded-2xl bg-red-950/80 border border-red-500/50 px-4 py-2.5 text-sm text-red-200">
            {errorMsg}
          </div>
        )}

        {/* TAB 1: HOST LIVE GAMES */}
        {tab === 'host' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Create Room Card */}
            <section className="lg:col-span-7 festive-card rounded-3xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-amber-200 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Launch a New Live Game Room
                </h2>
                <p className="text-sm text-emerald-200/80 mt-1">
                  Pick a game mode and category. Anyone who joins automatically sees what you set!
                </p>
              </div>

              <form onSubmit={handleCreateRoom} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-1.5">
                    Room Title
                  </label>
                  <input
                    type="text"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-emerald-950/80 border border-emerald-700 focus:border-amber-400 focus:outline-none text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-2">
                    Select Game Mode
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {gameModes.map((mode) => {
                      const isSoon = mode.status === 'coming-soon';
                      const active = selectedMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          disabled={isSoon}
                          onClick={() => setSelectedMode(mode.id)}
                          className={`text-left p-4 rounded-2xl border transition ${
                            isSoon
                              ? 'bg-emerald-950/40 border-emerald-800/50 opacity-60 cursor-not-allowed'
                              : active
                                ? 'bg-amber-400/20 border-amber-300 shadow-md cursor-pointer'
                                : 'bg-emerald-950/70 border-emerald-800 hover:border-emerald-600 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-display font-bold text-white flex items-center gap-1.5">
                              {mode.icon === 'zap' ? (
                                <Zap className="w-4 h-4 text-amber-300" />
                              ) : mode.icon === 'grid' ? (
                                <Grid3X3 className="w-4 h-4 text-amber-300" />
                              ) : mode.icon === 'coins' ? (
                                <Coins className="w-4 h-4 text-amber-300" />
                              ) : mode.icon === 'gift' ? (
                                <Gift className="w-4 h-4 text-amber-300" />
                              ) : (
                                <Hand className="w-4 h-4 text-emerald-300" />
                              )}
                              {mode.name}
                            </span>
                            {isSoon && (
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-800 text-emerald-200">
                                Soon
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-emerald-200/75 leading-relaxed">
                            {mode.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {selectedMode === 'holiday-jeopardy' ? (
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-1.5">
                        Starting Jeopardy Set
                      </label>
                      <select
                        value={selectedJeopardySetId}
                        onChange={(e) => setSelectedJeopardySetId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-emerald-950/90 border border-emerald-700 focus:border-amber-400 focus:outline-none text-white"
                      >
                        {jeopardySets.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : selectedMode === 'pot-money' || selectedMode === 'hidden-treasures' ? (
                    <div className="flex flex-col justify-center rounded-2xl bg-emerald-950/70 border border-amber-300/30 px-3.5 py-2.5 text-xs text-amber-200">
                      <span className="font-bold">No Category Needed!</span>
                      <span className="text-emerald-200/80 mt-0.5">
                        {selectedMode === 'hidden-treasures'
                          ? 'Preloaded with 1× ₱500 Golden, 3× ₱300, and 6× ₱100 cards.'
                          : 'Enter the secret pot total inside the Host View.'}
                      </span>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-1.5">
                        Starting Category
                      </label>
                      <select
                        value={selectedCategoryId}
                        onChange={(e) => setSelectedCategoryId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-emerald-950/90 border border-emerald-700 focus:border-amber-400 focus:outline-none text-white"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.questions.length} Qs)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-1.5">
                      Participation Mode
                    </label>
                    <select
                      value={playMode}
                      onChange={(e) => setPlayMode(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-emerald-950/90 border border-emerald-700 focus:border-amber-400 focus:outline-none text-white"
                    >
                      <option value="both">Both (Phones + Host-Driven)</option>
                      <option value="multiplayer">Live Phones + Big Screen</option>
                      <option value="host-driven">Single Screen / Host-Driven</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={creatingRoom}
                  className="w-full py-3.5 px-6 rounded-2xl font-display font-bold text-lg bg-gradient-to-r from-red-600 via-red-500 to-amber-500 hover:brightness-110 text-white shadow-lg transition cursor-pointer disabled:opacity-60"
                >
                  {creatingRoom ? 'Creating Room...' : 'Create & Open Host View'}
                </button>
              </form>
            </section>

            {/* Right Column: Active Live Rooms + Mobile Admin QR */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <section className="festive-card rounded-3xl p-6 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl font-bold text-white">Active Live Rooms</h2>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-900 text-emerald-200 font-semibold">
                    {rooms.length} live
                  </span>
                </div>

                {rooms.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-8 text-emerald-300/65 text-sm">
                    <div className="text-4xl mb-2">🎅</div>
                    No active rooms yet. Create one on the left to start hosting!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {rooms.map((r) => (
                      <div
                        key={r.code}
                        className="rounded-2xl bg-emerald-950/75 border border-emerald-800 p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-display font-bold text-lg text-amber-300 tracking-widest">
                                {r.code}
                              </span>
                              <span className="text-sm font-semibold text-white">{r.name}</span>
                            </div>
                            <div className="text-xs text-emerald-300/80 mt-0.5">
                              {r.categoryName} • {r.playerCount} player
                              {r.playerCount === 1 ? '' : 's'}
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeleteRoom(r.code)}
                            className="p-1.5 rounded-lg text-emerald-400 hover:text-red-300 hover:bg-red-950/60 cursor-pointer"
                            title="End Room"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <Link
                            to={`/admin/host/${r.code}`}
                            className="flex-1 text-center py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs transition"
                          >
                            Admin Host View
                          </Link>
                          <Link
                            to={`/stage/${r.code}`}
                            target="_blank"
                            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-xs transition"
                          >
                            <Tv className="w-3.5 h-3.5" />
                            Stage View
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <AdminPhoneQrCard />
            </div>
          </div>
        )}

        {/* TAB 2: ANSWER SHEETS & CATEGORIES */}
        {tab === 'sheets' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Categories List & New Category */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="festive-card rounded-3xl p-5 space-y-3">
                <h2 className="font-display text-lg font-bold text-amber-200">Categories</h2>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      onClick={() => setActiveCatId(cat.id)}
                      className={`p-3 rounded-2xl border flex items-center justify-between gap-2 cursor-pointer transition ${
                        activeCategory?.id === cat.id
                          ? 'bg-amber-400/20 border-amber-300'
                          : 'bg-emerald-950/65 border-emerald-800 hover:border-emerald-600'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: cat.color || '#15803d' }}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-white truncate">
                            {cat.name}
                          </div>
                          <div className="text-[11px] text-emerald-300/75">
                            {cat.questions.length} question{cat.questions.length === 1 ? '' : 's'}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCategory(cat.id);
                        }}
                        className="p-1.5 rounded-lg text-emerald-400 hover:text-red-300 cursor-pointer"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Category Form */}
              <form
                onSubmit={handleCreateCategory}
                className="festive-card rounded-3xl p-5 space-y-3"
              >
                <h3 className="font-display text-base font-bold text-white flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-amber-300" />
                  New Category
                </h3>
                <input
                  type="text"
                  placeholder="Category Name (e.g. Family Trivia)"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-emerald-950/80 border border-emerald-700 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Short description (optional)"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-emerald-950/80 border border-emerald-700 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  {COLOR_PRESETS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewCatColor(c)}
                      className={`w-6 h-6 rounded-full cursor-pointer border-2 ${
                        newCatColor === c ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm cursor-pointer"
                >
                  Create Category
                </button>
              </form>
            </aside>

            {/* Right: Answer Sheet Questions for Active Category */}
            <section className="lg:col-span-8 space-y-4">
              {activeCategory ? (
                <>
                  <div className="festive-card rounded-3xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] uppercase tracking-widest font-bold text-amber-300">
                          Admin-Only Answer Sheet
                        </span>
                        <h2 className="font-display text-2xl font-bold text-white">
                          {activeCategory.name}
                        </h2>
                        {activeCategory.description && (
                          <p className="text-xs text-emerald-200/75 mt-0.5">
                            {activeCategory.description}
                          </p>
                        )}
                      </div>
                      <span className="text-xs px-3 py-1 rounded-full bg-emerald-900 text-emerald-200 font-semibold">
                        {activeCategory.questions.length} items
                      </span>
                    </div>

                    {/* Questions List */}
                    <div className="space-y-3">
                      {activeCategory.questions.length === 0 ? (
                        <div className="text-center py-8 text-sm text-emerald-300/65">
                          No questions yet in this category. Add your first one below!
                        </div>
                      ) : (
                        activeCategory.questions.map((q, idx) => (
                          <div
                            key={q.id}
                            className="rounded-2xl bg-emerald-950/75 border border-emerald-800 p-4"
                          >
                            {editingQId === q.id ? (
                              <div className="space-y-2.5">
                                <textarea
                                  rows={2}
                                  value={editQData.prompt}
                                  onChange={(e) =>
                                    setEditQData({ ...editQData, prompt: e.target.value })
                                  }
                                  className="w-full px-3 py-2 rounded-xl bg-emerald-900/70 border border-emerald-700 text-sm text-white"
                                />
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                  <input
                                    type="text"
                                    value={editQData.answer}
                                    onChange={(e) =>
                                      setEditQData({ ...editQData, answer: e.target.value })
                                    }
                                    placeholder="Answer"
                                    className="px-3 py-2 rounded-xl bg-emerald-900/70 border border-emerald-700 text-sm text-white"
                                  />
                                  <input
                                    type="text"
                                    value={editQData.hint}
                                    onChange={(e) =>
                                      setEditQData({ ...editQData, hint: e.target.value })
                                    }
                                    placeholder="Hint (optional)"
                                    className="px-3 py-2 rounded-xl bg-emerald-900/70 border border-emerald-700 text-sm text-white"
                                  />
                                  <input
                                    type="number"
                                    value={editQData.points}
                                    onChange={(e) =>
                                      setEditQData({ ...editQData, points: Number(e.target.value) })
                                    }
                                    className="px-3 py-2 rounded-xl bg-emerald-900/70 border border-emerald-700 text-sm text-white"
                                  />
                                </div>
                                <div className="flex gap-2 justify-end">
                                  <button
                                    onClick={() => setEditingQId(null)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-900 text-xs text-emerald-200 cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" /> Cancel
                                  </button>
                                  <button
                                    onClick={() => handleSaveEditQuestion(activeCategory.id, q.id)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-400 text-emerald-950 font-bold text-xs cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" /> Save
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-start justify-between gap-3">
                                <div className="space-y-1.5">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-amber-300">
                                      Q{idx + 1}
                                    </span>
                                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-red-600/30 text-red-200 font-semibold">
                                      {q.points} pts
                                    </span>
                                  </div>
                                  <p className="text-sm font-semibold text-white">{q.prompt}</p>
                                  <div className="text-sm font-bold text-emerald-300">
                                    Answer: <span className="text-emerald-100">{q.answer}</span>
                                  </div>
                                  {q.hint && (
                                    <div className="text-xs text-amber-200/80">Hint: {q.hint}</div>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={() => {
                                      setEditingQId(q.id);
                                      setEditQData({
                                        prompt: q.prompt,
                                        answer: q.answer,
                                        hint: q.hint || '',
                                        points: q.points || 100,
                                      });
                                    }}
                                    className="p-1.5 rounded-lg text-emerald-300 hover:bg-emerald-800 cursor-pointer"
                                    title="Edit"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteQuestion(activeCategory.id, q.id)}
                                    className="p-1.5 rounded-lg text-emerald-400 hover:text-red-300 hover:bg-red-950/60 cursor-pointer"
                                    title="Delete"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Add Question Form */}
                  <form
                    onSubmit={handleAddQuestion}
                    className="festive-card rounded-3xl p-6 space-y-3"
                  >
                    <h3 className="font-display text-lg font-bold text-amber-200 flex items-center gap-1.5">
                      <Plus className="w-4 h-4" />
                      Add Question to &ldquo;{activeCategory.name}&rdquo;
                    </h3>
                    <textarea
                      rows={2}
                      required
                      placeholder="Question prompt..."
                      value={newQ.prompt}
                      onChange={(e) => setNewQ({ ...newQ, prompt: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-emerald-950/80 border border-emerald-700 text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Official Answer"
                        value={newQ.answer}
                        onChange={(e) => setNewQ({ ...newQ, answer: e.target.value })}
                        className="px-3.5 py-2.5 rounded-2xl bg-emerald-950/80 border border-emerald-700 text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Hint (optional)"
                        value={newQ.hint}
                        onChange={(e) => setNewQ({ ...newQ, hint: e.target.value })}
                        className="px-3.5 py-2.5 rounded-2xl bg-emerald-950/80 border border-emerald-700 text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                      <input
                        type="number"
                        min={10}
                        step={10}
                        placeholder="Points"
                        value={newQ.points}
                        onChange={(e) => setNewQ({ ...newQ, points: Number(e.target.value) })}
                        className="px-3.5 py-2.5 rounded-2xl bg-emerald-950/80 border border-emerald-700 text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm cursor-pointer"
                    >
                      Add to Answer Sheet
                    </button>
                  </form>
                </>
              ) : (
                <div className="festive-card rounded-3xl p-8 text-center text-emerald-300/75">
                  Create a category on the left to start building your answer sheet.
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 3: JEOPARDY SETS */}
        {tab === 'jeopardy' && (
          <JeopardySetsManager
            sets={jeopardySets}
            onRefresh={loadData}
            onFlash={flash}
            onError={setErrorMsg}
          />
        )}

        {/* TAB 4: ADMIN ACCOUNTS */}
        {tab === 'accounts' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="festive-card rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-amber-200">
                Registered Admin Accounts
              </h2>
              <p className="text-xs text-emerald-200/75">
                Only accounts listed here can view Answer Sheets or host live games. Guests never
                need an account.
              </p>
              <ul className="space-y-2.5">
                {accounts.map((acc) => (
                  <li
                    key={acc.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-950/75 border border-emerald-800"
                  >
                    <div>
                      <div className="font-bold text-white text-sm">{acc.displayName}</div>
                      <div className="text-xs text-emerald-300/75">@{acc.username}</div>
                    </div>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 font-semibold">
                      Admin
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <form
              onSubmit={handleCreateAdmin}
              className="festive-card rounded-3xl p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-white">Add Co-Host Admin</h2>
              <input
                type="text"
                required
                placeholder="Username (e.g. cohost)"
                value={newAdmin.username}
                onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-emerald-950/80 border border-emerald-700 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Display Name (e.g. Elf Co-Host)"
                value={newAdmin.displayName}
                onChange={(e) => setNewAdmin({ ...newAdmin, displayName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-emerald-950/80 border border-emerald-700 text-sm text-white"
              />
              <input
                type="password"
                required
                placeholder="Password (min 4 chars)"
                value={newAdmin.password}
                onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-emerald-950/80 border border-emerald-700 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm cursor-pointer"
              >
                Create Admin Account
              </button>
            </form>
          </div>
        )}
      </main>

      <AdminPhoneQrModal open={showPhoneQr} onClose={() => setShowPhoneQr(false)} />
    </div>
  );
}
