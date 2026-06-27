import { Link } from "react-router-dom";
import { IconLayoutGrid, IconCalendar } from "@tabler/icons-react";

export default function TeamSidebar({ slug, teamInfo, seasons, activeSeason }) {
  return (
    <aside className="hidden md:flex w-56 shrink-0 border-r border-(--bd-sk) bg-(--bg-nav) flex-col sticky top-0 h-screen">
      <div className="px-4 py-5.5 border-b border-(--bd-sk)">
        <Link
          to="/teams"
          className="flex items-center gap-2 text-sm font-medium text-(--tx-5) hover:text-(--tx-2) transition-colors">
          <IconLayoutGrid size={18} />
          All Teams
        </Link>
      </div>
      <div className="px-5 py-5 border-b border-(--bd-sk)">
        <p className="text-sm font-semibold text-(--tx-primary) leading-tight">
          {teamInfo?.full_name ?? slug}
        </p>
        {teamInfo && (
          <p className="text-xs text-(--tx-label) mt-1">
            NBA · {teamInfo.division} Division
          </p>
        )}
      </div>
      <nav className="px-4 py-3 flex-1 overflow-y-auto">
        <div className="flex items-center gap-2 py-2 mb-0.5">
          <IconCalendar size={18} className="text-(--tx-6) shrink-0" />
          <span className="flex-1 text-sm font-medium text-(--tx-5)">
            Seasons
          </span>
        </div>
        <div className="ml-2.5 border-l border-(--bd) flex flex-col gap-0.5">
          {[...seasons].reverse().map((s) => (
            <Link
              key={s}
              to={`/teams/${slug}/${s}`}
              className={`ml-2 pl-3 pr-2 py-2 rounded-md text-sm transition-colors ${
                s === activeSeason
                  ? "font-medium text-(--tx-primary) bg-(--bg-sk)"
                  : "font-normal text-(--tx-5) hover:text-(--tx-2) hover:bg-(--bg-h)"
              }`}>
              {s}
            </Link>
          ))}
        </div>
      </nav>
    </aside>
  );
}
