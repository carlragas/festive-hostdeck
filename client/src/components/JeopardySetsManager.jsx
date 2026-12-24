import { useState } from 'react';
import { Grid3X3, Plus, Trash2, Edit3, Check, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useConfirm } from '../context/ConfirmContext';

const VALUE_ORDER = [50, 100, 200, 500];

export default function JeopardySetsManager({ sets, onRefresh, onFlash, onError }) {
  const [activeSetId, setActiveSetId] = useState(sets[0]?.id || '');
  const [newSetName, setNewSetName] = useState('');
  const [newSetDesc, setNewSetDesc] = useState('');

  const [editingCatId, setEditingCatId] = useState(null);
  const [editCatTitle, setEditCatTitle] = useState('');

  const [editingQKey, setEditingQKey] = useState(null);
  const [editQData, setEditQData] = useState({ prompt: '', answer: '', hint: '' });
  const confirm = useConfirm();

  const activeSet = sets.find((s) => s.id === activeSetId) || sets[0] || null;

  const handleCreateSet = async (e) => {
    e.preventDefault();
    if (!newSetName.trim()) return;
    try {
      const res = await apiRequest('/api/admin/jeopardy-sets', {
        method: 'POST',
        auth: true,
        body: { name: newSetName.trim(), description: newSetDesc.trim() },
      });
      setNewSetName('');
      setNewSetDesc('');
      setActiveSetId(res.set.id);
      onFlash(`Created Jeopardy set "${res.set.name}".`);
      onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleDeleteSet = async (setId) => {
    const ok = await confirm({
      title: 'Delete Jeopardy Set?',
      message: 'This will permanently delete this Jeopardy set and all of its questions.',
      confirmText: 'Delete Set',
      variant: 'danger',
    });
    if (!ok) return;
    try {
      await apiRequest(`/api/admin/jeopardy-sets/${setId}`, {
        method: 'DELETE',
        auth: true,
      });
      if (activeSetId === setId) setActiveSetId('');
      onFlash('Jeopardy set deleted.');
      onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleSaveCategoryTitle = async (setId, catId) => {
    if (!editCatTitle.trim()) return;
    try {
      await apiRequest(`/api/admin/jeopardy-sets/${setId}/categories/${catId}`, {
        method: 'PUT',
        auth: true,
        body: { title: editCatTitle.trim() },
      });
      setEditingCatId(null);
      onFlash('Category title updated.');
      onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleMakeGolden = async (setId, catId) => {
    try {
      await apiRequest(`/api/admin/jeopardy-sets/${setId}/categories/${catId}`, {
        method: 'PUT',
        auth: true,
        body: { isGolden: true },
      });
      onFlash('Updated Golden Category (₱500 jackpot moved!).');
      onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleSaveQuestion = async (setId, catId, qId) => {
    try {
      await apiRequest(`/api/admin/jeopardy-sets/${setId}/categories/${catId}/questions/${qId}`, {
        method: 'PUT',
        auth: true,
        body: editQData,
      });
      setEditingQKey(null);
      onFlash('Jeopardy question updated.');
      onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Sets Selector & Create New Set */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="festive-card rounded-3xl p-5 space-y-3">
          <h2 className="font-display text-lg font-bold text-amber-200 flex items-center gap-2">
            <Grid3X3 className="w-5 h-5" />
            Holiday Jeopardy Sets ({sets.length})
          </h2>
          <p className="text-xs text-emerald-200/75">
            Each set has 4 standard categories (₱50–₱200) + 1 Golden Category with the sole ₱500
            jackpot (16 questions per board).
          </p>

          <div className="space-y-2">
            {sets.map((s) => (
              <div
                key={s.id}
                onClick={() => setActiveSetId(s.id)}
                className={`p-3 rounded-2xl border flex items-center justify-between gap-2 cursor-pointer transition ${
                  activeSet?.id === s.id
                    ? 'bg-amber-400/20 border-amber-300'
                    : 'bg-emerald-950/65 border-emerald-800 hover:border-emerald-600'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-white truncate">{s.name}</div>
                  <div className="text-[11px] text-emerald-300/75">
                    {s.categories?.length || 0} categories •{' '}
                    {(s.categories || []).reduce((n, c) => n + (c.questions?.length || 0), 0)}{' '}
                    questions
                  </div>
                </div>
                {sets.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSet(s.id);
                    }}
                    className="p-1.5 rounded-lg text-emerald-400 hover:text-red-300 cursor-pointer shrink-0"
                    title="Delete Set"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Create New Jeopardy Set */}
        <form onSubmit={handleCreateSet} className="festive-card rounded-3xl p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-white flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-amber-300" />
            Create New Jeopardy Set
          </h3>
          <input
            type="text"
            required
            placeholder="e.g. Set 4: Office Party Edition"
            value={newSetName}
            onChange={(e) => setNewSetName(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-emerald-950/80 border border-emerald-700 text-sm text-white focus:border-amber-400 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Short description (optional)"
            value={newSetDesc}
            onChange={(e) => setNewSetDesc(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-emerald-950/80 border border-emerald-700 text-sm text-white focus:border-amber-400 focus:outline-none"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm cursor-pointer"
          >
            Create 5×4 Set
          </button>
        </form>
      </aside>

      {/* Right: Categories & Questions Editor */}
      <section className="lg:col-span-8 space-y-4">
        {activeSet ? (
          <div className="festive-card rounded-3xl p-6 space-y-5">
            <div>
              <span className="text-[11px] uppercase tracking-widest font-bold text-amber-300">
                Admin-Only Jeopardy Answer Sheet
              </span>
              <h2 className="font-display text-2xl font-bold text-white">{activeSet.name}</h2>
              {activeSet.description && (
                <p className="text-xs text-emerald-200/75 mt-0.5">{activeSet.description}</p>
              )}
            </div>

            <div className="space-y-5">
              {(activeSet.categories || []).map((cat, catIdx) => {
                const sortedQs = [...(cat.questions || [])].sort(
                  (a, b) => VALUE_ORDER.indexOf(Number(a.value)) - VALUE_ORDER.indexOf(Number(b.value))
                );

                return (
                  <div
                    key={cat.id}
                    className="rounded-2xl bg-blue-950/40 border border-amber-300/30 p-4 space-y-3"
                  >
                    {/* Category Header */}
                    <div className="flex items-center justify-between gap-2">
                      {editingCatId === cat.id ? (
                        <div className="flex items-center gap-2 flex-1">
                          <input
                            type="text"
                            value={editCatTitle}
                            onChange={(e) => setEditCatTitle(e.target.value)}
                            className="flex-1 px-3 py-1.5 rounded-xl bg-emerald-950 border border-amber-400 text-sm font-bold text-white focus:outline-none"
                          />
                          <button
                            onClick={() => handleSaveCategoryTitle(activeSet.id, cat.id)}
                            className="p-1.5 rounded-lg bg-amber-400 text-emerald-950 cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingCatId(null)}
                            className="p-1.5 rounded-lg bg-emerald-900 text-emerald-200 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-display text-lg font-bold text-amber-200">
                              Col {catIdx + 1}: {cat.title}
                            </h3>
                            {cat.isGolden && (
                              <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[11px] font-extrabold uppercase tracking-wider">
                                ★ Golden Category (₱500)
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {!cat.isGolden && (
                              <button
                                onClick={() => handleMakeGolden(activeSet.id, cat.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-xs font-bold text-amber-200 cursor-pointer"
                                title="Move the single ₱500 jackpot to this category"
                              >
                                ★ Make Golden
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setEditingCatId(cat.id);
                                setEditCatTitle(cat.title);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-900/80 hover:bg-emerald-800 text-xs text-emerald-200 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Rename
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    {/* 4 Value Questions */}
                    <div className="space-y-2">
                      {sortedQs.map((q) => {
                        const qKey = `${cat.id}:${q.id}`;
                        const isEditing = editingQKey === qKey;

                        return (
                          <div
                            key={q.id}
                            className="rounded-xl bg-emerald-950/75 border border-emerald-800 p-3"
                          >
                            {isEditing ? (
                              <div className="space-y-2">
                                <div className="text-xs font-bold text-amber-300">
                                  Editing ₱{q.value} Question
                                </div>
                                <textarea
                                  rows={2}
                                  value={editQData.prompt}
                                  onChange={(e) =>
                                    setEditQData({ ...editQData, prompt: e.target.value })
                                  }
                                  placeholder="Question prompt"
                                  className="w-full px-3 py-2 rounded-xl bg-emerald-900/70 border border-emerald-700 text-sm text-white"
                                />
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <input
                                    type="text"
                                    value={editQData.answer}
                                    onChange={(e) =>
                                      setEditQData({ ...editQData, answer: e.target.value })
                                    }
                                    placeholder="Official Answer"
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
                                </div>
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() => setEditingQKey(null)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-900 text-xs text-emerald-200 cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" /> Cancel
                                  </button>
                                  <button
                                    onClick={() => handleSaveQuestion(activeSet.id, cat.id, q.id)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-400 text-emerald-950 font-bold text-xs cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" /> Save
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-start justify-between gap-3">
                                <div className="space-y-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-display font-bold text-xs">
                                      ₱{q.value}
                                    </span>
                                    <p className="text-sm font-semibold text-white">{q.prompt}</p>
                                  </div>
                                  <div className="text-xs font-bold text-emerald-300">
                                    Answer: <span className="text-emerald-100">{q.answer}</span>
                                  </div>
                                  {q.hint && (
                                    <div className="text-[11px] text-amber-200/80">
                                      Hint: {q.hint}
                                    </div>
                                  )}
                                </div>
                                <button
                                  onClick={() => {
                                    setEditingQKey(qKey);
                                    setEditQData({
                                      prompt: q.prompt,
                                      answer: q.answer,
                                      hint: q.hint || '',
                                    });
                                  }}
                                  className="p-1.5 rounded-lg text-emerald-300 hover:bg-emerald-800 cursor-pointer shrink-0"
                                  title="Edit Question"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="festive-card rounded-3xl p-8 text-center text-emerald-300/75">
            No Jeopardy sets found. Create one on the left!
          </div>
        )}
      </section>
    </div>
  );
}
