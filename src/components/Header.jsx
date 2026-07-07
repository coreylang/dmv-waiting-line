import { useNow } from "../hooks/useNow";
import Icon from "./Icon";

const TABS = [
  { id: "kiosk", label: "Kiosk", icon: "ticket" },
  { id: "staff", label: "Staff", icon: "users" },
  { id: "board", label: "Display", icon: "monitor" },
  { id: "reports", label: "Reports", icon: "chart" },
];

export default function Header({ view, onView, dark, onToggleTheme }) {
  const now = useNow(1000);
  const clock = new Date(now).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <header
      className="sticky top-0 z-10 border-t-[3px] border-blue-600 border-b
                 border-b-slate-200/80 dark:border-b-slate-700
                 bg-white/80 dark:bg-slate-900/70 backdrop-blur-md shadow-xs"
    >
      <div className="max-w-[1180px] mx-auto flex items-center justify-between gap-4 px-6 py-3.5">
        <div className="flex items-center gap-3.5">
          <div
            className="w-11 h-11 rounded-xl grid place-items-center font-mono font-bold text-[15px] tracking-tight
                       text-white bg-gradient-to-br from-blue-600 to-blue-900 shadow-card ring-1 ring-black/10"
          >
            DMV
          </div>
          <div>
            <h1 className="text-[17px] font-bold tracking-tight leading-tight">
              Department of Motor Vehicles
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em] font-semibold">
              Waiting Line &amp; Queue Management
            </p>
          </div>
        </div>

        <nav className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={"tab-btn" + (view === t.id ? " active" : "")}
              onClick={() => onView(t.id)}
            >
              <Icon name={t.icon} size={16} />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="code text-sm text-slate-500 dark:text-slate-400 min-w-[92px] text-right hidden md:block">
            {clock}
          </div>
          <button
            title="Toggle light / dark mode"
            aria-label="Toggle theme"
            onClick={onToggleTheme}
            className="icon-btn"
          >
            <Icon name={dark ? "sun" : "moon"} size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
