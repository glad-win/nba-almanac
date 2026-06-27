const CATEGORIES = [
  { key: 'scoring_leader',  label: 'PPG' },
  { key: 'rebounds_leader', label: 'RPG' },
  { key: 'assists_leader',  label: 'APG' },
  { key: 'steals_leader',   label: 'SPG' },
  { key: 'blocks_leader',   label: 'BPG' },
];

function Sk({ className = "" }) {
  return <div className={`bg-(--bg-sk) rounded-md ${className}`} />;
}

export default function StatLeaders({ leaders, primaryColor = '#888' }) {
  const entries = leaders ? CATEGORIES.filter((c) => leaders[c.key]) : [];

  if (!leaders || !entries.length) {
    return (
      <div className="opacity-40">
        <Sk className="w-24 h-3.5 mb-3" />
        <div className="divide-y divide-(--bd-sk)">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-3">
                <Sk className="w-14 h-3" />
                <Sk className="w-28 h-3" />
              </div>
              <Sk className="w-8 h-3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section id="leaders">
      <h2 className="text-sm text-(--tx-primary) font-medium mb-3">Stat Leaders</h2>
      <div className="divide-y divide-(--bd-sk)">
        {entries.map(({ key, label }) => {
          const l = leaders[key];
          return (
            <div key={key} className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs text-(--tx-dim) w-16 shrink-0">{label}</span>
                <span className="text-sm text-(--tx-primary) truncate">{l.name}</span>
              </div>
              <span
                className="text-sm font-semibold tabular-nums shrink-0 ml-3"
                style={{ color: primaryColor }}
              >
                {Number(l.value).toFixed(1)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
