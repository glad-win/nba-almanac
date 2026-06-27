function Sk({ className = "" }) {
  return <div className={`bg-(--bg-sk) rounded-md ${className}`} />;
}

export default function DraftPicks({ picks }) {
  return (
    <section id="draft">
      <h2 className="text-sm text-(--tx-primary) font-medium px-5 pt-4 pb-3">Draft Picks</h2>
      {!picks?.length ? (
        <div className="divide-y divide-(--bd) opacity-40">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3">
              <div>
                <Sk className="w-32 h-3 mb-1.5" />
                <Sk className="w-20 h-2.5" />
              </div>
              <Sk className="w-14 h-3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-(--bd)">
          {picks.map((p, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3">
              <div>
                <p className="text-sm font-medium text-(--tx-primary)">{p.player}</p>
                <p className="text-xs text-(--tx-meta)">{p.organization}</p>
              </div>
              <span className="text-xs tabular-nums text-(--tx-meta)">
                R{p.round} · #{p.overall_pick}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
