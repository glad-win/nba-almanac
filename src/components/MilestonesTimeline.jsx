const DOT_COLORS = {
  milestone: 'bg-yellow-500',
  playoff: 'bg-red-500',
  normal: 'bg-(--tx-11)',
};

const TAG_COLORS = {
  milestone: 'text-yellow-500 bg-yellow-950/40 border-yellow-900/40',
  playoff: 'text-red-500 bg-red-950/40 border-red-900/40',
  normal: 'text-(--tx-meta) bg-(--bg-h) border-(--bd-s)',
};

export default function MilestonesTimeline({ milestones }) {
  if (!milestones?.length) return null;

  return (
    <section id="milestones">
      <h2 className="text-[10px] font-semibold uppercase tracking-widest text-(--tx-dim) mb-4">
        Milestones
      </h2>
      <div className="relative pl-5">
        <div className="absolute left-1.75 top-0 bottom-0 w-px bg-(--bg-sk)" />
        <div className="flex flex-col gap-5">
          {milestones.map((m, i) => {
            const type = m.type ?? 'normal';
            return (
              <div key={i} className="relative flex gap-4">
                <span
                  className={`absolute -left-5 top-1 w-2.5 h-2.5 rounded-full shrink-0 ${DOT_COLORS[type] ?? DOT_COLORS.normal}`}
                />
                <div className="min-w-0">
                  <p className="text-xs text-(--tx-meta) mb-1">{m.date}</p>
                  <p className="text-sm font-medium text-(--tx-2) leading-snug">
                    {m.event}
                  </p>
                  {m.category && (
                    <span
                      className={`inline-block mt-1.5 text-[10px] font-medium border rounded px-2 py-0.5 ${TAG_COLORS[type] ?? TAG_COLORS.normal}`}
                    >
                      {m.category}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
