import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import { AVATAR_GROUPS, AVATARS } from '../lib/avatars';

export default function AvatarPicker({ value, onChange }) {
  const initialGroup =
    AVATAR_GROUPS.find((g) => g.items.includes(value))?.id || AVATAR_GROUPS[0].id;
  const [activeGroupId, setActiveGroupId] = useState(initialGroup);

  const activeGroup =
    AVATAR_GROUPS.find((g) => g.id === activeGroupId) || AVATAR_GROUPS[0];

  const handleRandom = () => {
    const pick = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    onChange(pick);
    const group = AVATAR_GROUPS.find((g) => g.items.includes(pick));
    if (group) setActiveGroupId(group.id);
  };

  return (
    <div className="rounded-2xl bg-emerald-950/65 border border-emerald-800/80 p-2.5 space-y-2">
      {/* Compact Category Pills + Selected Preview + Random Button (Zero Scrolling!) */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-emerald-950/90 border border-emerald-800">
          {AVATAR_GROUPS.map((g) => {
            const active = g.id === activeGroup.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGroupId(g.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-display font-bold transition cursor-pointer ${
                  active
                    ? 'bg-amber-400 text-emerald-950 shadow'
                    : 'text-emerald-200/80 hover:text-white'
                }`}
              >
                {g.icon} {g.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-400/15 border border-amber-300/35 text-xs font-bold text-amber-200">
            Selected: <span className="text-base leading-none">{value}</span>
          </span>
          <button
            type="button"
            onClick={handleRandom}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-[11px] font-bold text-emerald-100 cursor-pointer transition"
            title="Pick a random icon"
          >
            <Shuffle className="w-3 h-3 text-amber-300" />
            Random
          </button>
        </div>
      </div>

      {/* Clean 12-Icon Grid (6x2 on mobile, 12x1 on desktop — zero horizontal or vertical scrolling) */}
      <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
        {activeGroup.items.map((av) => {
          const selected = value === av;
          return (
            <button
              key={av}
              type="button"
              onClick={() => onChange(av)}
              className={`h-10 rounded-xl border text-xl flex items-center justify-center transition cursor-pointer ${
                selected
                  ? 'bg-amber-400/25 border-amber-300 scale-105 shadow'
                  : 'bg-emerald-950/75 border-emerald-800/80 hover:bg-emerald-900/75 hover:border-emerald-600'
              }`}
            >
              {av}
            </button>
          );
        })}
      </div>
    </div>
  );
}
