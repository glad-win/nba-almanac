function Sk({ className = "" }) {
  return <div className={`bg-(--bg-sk) rounded-md ${className}`} />;
}

export default function PlayoffBracket({ playoffResult }) {
  return (
    <section id="playoffs">
      <h2 className="text-sm text-(--tx-primary) font-medium px-5 pt-4 pb-3">Playoffs</h2>
      {!playoffResult || !playoffResult.reached ? (
        <div className="divide-y divide-(--bd) opacity-40">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3">
              <Sk className="w-28 h-3" />
              <Sk className="w-12 h-3" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {playoffResult.result === 'Champion' && (
            <div className="px-5 py-2 bg-(--bg-champ) border-y border-(--bd) text-xs font-semibold uppercase tracking-widest text-yellow-500">
              NBA Champions
            </div>
          )}
          <div className="divide-y divide-(--bd)">
            {playoffResult.series?.map((s, i) => {
              const won = s.result.startsWith('W');
              return (
                <div key={i} className="flex items-center justify-between px-5 py-3">
                  <span className="text-sm text-(--tx-6)">{s.opponent}</span>
                  <span className={`text-sm font-medium tabular-nums ${won ? 'text-green-400' : 'text-red-400'}`}>
                    {s.result}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
