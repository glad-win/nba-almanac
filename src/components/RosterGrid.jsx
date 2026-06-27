import { useState } from 'react';

const DEFAULT_SHOWN = 5;

function Sk({ className = "" }) {
  return <div className={`bg-(--bg-sk) rounded-md ${className}`} />;
}

export default function RosterGrid({ roster }) {
  const [expanded, setExpanded] = useState(false);

  if (!roster?.length) {
    return (
      <div className="opacity-40">
        <div className="flex items-baseline justify-between mb-3">
          <Sk className="w-16 h-3.5" />
        </div>
        <div className="divide-y divide-(--bd-sk)">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-3">
                <Sk className="w-5 h-3" />
                <Sk className="w-32 h-3" />
              </div>
              <Sk className="w-10 h-3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const clean = roster.filter((p) => p.number !== 'nan');
  const visible = expanded ? clean : clean.slice(0, DEFAULT_SHOWN);
  const remaining = clean.length - DEFAULT_SHOWN;

  return (
    <section id="roster">
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-sm text-(--tx-primary) font-medium">Roster</h2>
        <span className="text-[11px] text-(--tx-hint)">sorted by minutes played</span>
      </div>
      <div className="divide-y divide-(--bd-sk)">
        {visible.map((player) => (
          <div key={player.name} className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-xs tabular-nums text-(--tx-hint) w-6 text-right shrink-0">
                {player.number || '—'}
              </span>
              <span className="text-sm text-(--tx-primary) truncate">{player.name}</span>
              {player.all_star && (
                <span className="text-[10px] font-semibold text-green-600 bg-green-500/10 border border-green-500/25 rounded px-1.5 py-0.5 shrink-0">
                  All-Star
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 shrink-0 ml-3">
              <span className="text-xs text-(--tx-meta)">{player.position || '—'}</span>
              {player.age && <span className="text-xs text-(--tx-hint) tabular-nums">{player.age}</span>}
            </div>
          </div>
        ))}
      </div>

      {remaining > 0 && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="mt-3 text-xs text-(--tx-9) hover:text-(--tx-6) transition-colors"
        >
          {expanded ? '− show less' : `+ ${remaining} more`}
        </button>
      )}
    </section>
  );
}
