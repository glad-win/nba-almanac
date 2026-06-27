const CONF_TEAMS = 15;
const DIV_TEAMS = 5;

function SeriesDots({ series, primaryColor }) {
  if (!series?.length) return null;
  return (
    <div className="mt-3 space-y-1.5">
      {series.map((s, i) => {
        const won = s.result.startsWith('W');
        const [, scores] = s.result.split(' ');
        const [teamWins, oppWins] = scores.split('-').map(Number);
        const total = teamWins + oppWins;
        const dots = Array.from({ length: total }).map((_, idx) => {
          if (won) return idx < teamWins ? 'win' : 'loss';
          return idx < oppWins ? 'loss' : 'win';
        });
        return (
          <div key={i}>
            <div className="flex gap-1">
              {dots.map((type, di) => (
                <div
                  key={di}
                  className="h-1.5 flex-1 rounded-full"
                  style={{ backgroundColor: type === 'win' ? primaryColor : '#ef4444' }}
                />
              ))}
            </div>
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-[11px] text-(--tx-dim) tabular-nums">{s.opponent}</span>
              <span className={`text-[11px] tabular-nums font-medium ${won ? 'text-green-500' : 'text-red-500'}`}>
                {won ? 'W' : 'L'} {scores}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function WinLossBar({ wins, losses }) {
  const total = wins + losses;
  const winPct = (wins / total) * 100;
  return (
    <div className="mt-3">
      <div className="flex h-1.5 rounded-full overflow-hidden bg-(--bd)">
        <div className="rounded-full bg-green-500 transition-all" style={{ width: `${winPct}%` }} />
      </div>
      <div className="flex justify-between mt-1.5">
        <span className="text-[11px] text-green-500 font-medium">{wins}W</span>
        <span className="text-[11px] text-red-500 font-medium">{losses}L</span>
      </div>
    </div>
  );
}

function RankDots({ rank, total, color }) {
  return (
    <div className="mt-3">
      <div className="flex gap-1 flex-wrap">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className="h-1.5 flex-1 rounded-full"
            style={{ backgroundColor: i < rank ? (i === rank - 1 ? color : `${color}55`) : 'var(--bd)' }}
          />
        ))}
      </div>
      <p className="text-[11px] text-(--tx-dim) mt-1.5">{rank} of {total}</p>
    </div>
  );
}

export default function SeasonMetrics({ data, primaryColor = '#888' }) {
  const { record, conference_rank, division_rank, playoff_result, conference, division } = data;

  return (
    <section className="h-full">
      <div className="bg-(--bg-card) border border-(--bd) rounded-xl grid grid-cols-2 h-full overflow-hidden">

        <div className="px-5 py-4 flex flex-col border-r border-b border-(--bd)">
          <p className="text-xs text-(--tx-label) font-medium mb-3">Record</p>
          <p className="text-3xl font-bold tracking-tight leading-none tabular-nums">
            {record.wins}–{record.losses}
          </p>
          <div className="mt-auto h-10 overflow-hidden">
            <WinLossBar wins={record.wins} losses={record.losses} />
          </div>
        </div>

        <div className="px-5 py-4 flex flex-col border-b border-(--bd)">
          <p className="text-xs text-(--tx-label) font-medium mb-3">Conference Rank</p>
          <p className="text-3xl font-bold tracking-tight leading-none">
            #{conference_rank ?? '—'}
            <span className="text-base font-medium text-(--tx-dim) ml-1.5">{conference ? `${conference}ern` : ''}</span>
          </p>
          <div className="mt-auto h-10 overflow-hidden">
            {conference_rank && <RankDots rank={conference_rank} total={CONF_TEAMS} color={primaryColor} />}
          </div>
        </div>

        <div className="px-5 py-4 flex flex-col border-r border-(--bd)">
          <p className="text-xs text-(--tx-label) font-medium mb-3">Division Rank</p>
          <p className="text-3xl font-bold tracking-tight leading-none">
            #{division_rank ?? '—'}
            <span className="text-base font-medium text-(--tx-dim) ml-1.5">{division ?? ''}</span>
          </p>
          <div className="mt-auto h-10 overflow-hidden">
            {division_rank && <RankDots rank={division_rank} total={DIV_TEAMS} color={primaryColor} />}
          </div>
        </div>

        <div className="px-5 py-4 flex flex-col">
          <p className="text-xs text-(--tx-label) font-medium mb-3">Playoff Result</p>
          {playoff_result?.reached ? (
            <>
              <p className="text-xl font-bold tracking-tight leading-snug text-(--tx-primary)">
                {playoff_result.result}
              </p>
              <div className="mt-auto h-10 overflow-hidden">
                <SeriesDots series={playoff_result.series} primaryColor={primaryColor} />
              </div>
            </>
          ) : (
            <>
              <p className="text-xl font-bold tracking-tight leading-snug text-(--tx-primary)">Missed</p>
              <div className="mt-auto h-10 overflow-hidden opacity-40">
                <div className="flex gap-1 mt-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-1.5 flex-1 rounded-full bg-(--bg-sk)" />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

      </div>
    </section>
  );
}
