import { buildReport, fmtHour } from "../lib/report";
import Icon from "./Icon";

function Stat({ n, l, sub }) {
  return (
    <div className="stat">
      <div className="n">{n}</div>
      <div className="l">{l}</div>
      {sub && (
        <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
          {sub}
        </div>
      )}
    </div>
  );
}

export default function Reports({ state }) {
  const r = buildReport(state);

  return (
    <section className="animate-fade">
      <h2 className="text-2xl font-bold tracking-tight mb-1">Reports</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-7 text-sm">
        Throughput and outcomes for the current queue.
        <span className="text-slate-400 dark:text-slate-500">
          {" "}
          Data is stored locally in this browser.
        </span>
      </p>

      {!r.hasData ? (
        <div className="card text-center py-16">
          <div className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-400 mb-4 mx-auto">
            <Icon name="chart" size={26} />
          </div>
          <h3 className="text-lg font-semibold mb-1 normal-case tracking-normal text-slate-700 dark:text-slate-200">
            No data yet
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Issue tickets from the Kiosk and serve them from the Staff console —
            reports will build here as customers come through the line.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {/* KPI tiles */}
          <div className="flex gap-3.5 flex-wrap">
            <Stat n={r.totalIssued} l="Came through" />
            <Stat n={r.served} l="Served" />
            <Stat n={r.noShow} l="No-shows" />
            <Stat n={r.waiting} l="Now waiting" />
            <Stat n={r.avgWaitMin == null ? "—" : r.avgWaitMin + "m"} l="Avg wait" />
            <Stat
              n={r.avgServiceMin == null ? "—" : r.avgServiceMin + "m"}
              l="Avg service"
            />
          </div>

          {/* Outcomes */}
          <div className="card">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              <h3 className="!mb-0">Outcomes</h3>
              {r.completionRate != null && (
                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  {r.completionRate}% completion
                </span>
              )}
            </div>
            <Outcomes served={r.served} noShow={r.noShow} />
          </div>

          <div className="grid gap-5 grid-cols-1 md:grid-cols-2">
            {/* Tickets by service */}
            <div className="card">
              <h3>Tickets by service</h3>
              <ServiceBars rows={r.byService} />
            </div>

            {/* Counter activity */}
            <div className="card">
              <h3>Served by counter</h3>
              <CounterBars rows={r.byCounter} />
            </div>
          </div>

          {/* Throughput by hour */}
          <div className="card">
            <h3>Completed by hour</h3>
            <HourBars rows={r.byHour} />
          </div>
        </div>
      )}
    </section>
  );
}

function Outcomes({ served, noShow }) {
  const total = served + noShow;
  if (!total) {
    return <div className="empty">No completed tickets yet.</div>;
  }
  const pct = (n) => (n / total) * 100;
  return (
    <>
      <div className="flex h-4 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-700 gap-0.5">
        {served > 0 && (
          <div
            className="bg-emerald-500 h-full"
            style={{ width: pct(served) + "%" }}
            title={`Served: ${served}`}
          />
        )}
        {noShow > 0 && (
          <div
            className="bg-amber-500 h-full"
            style={{ width: pct(noShow) + "%" }}
            title={`No-shows: ${noShow}`}
          />
        )}
      </div>
      <div className="flex gap-5 mt-3.5 text-sm">
        <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <span className="rep-legend-dot bg-emerald-500" />
          Served
          <b className="code font-bold">{served}</b>
        </span>
        <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <span className="rep-legend-dot bg-amber-500" />
          No-shows
          <b className="code font-bold">{noShow}</b>
        </span>
      </div>
    </>
  );
}

function ServiceBars({ rows }) {
  const max = Math.max(1, ...rows.map((s) => s.issued));
  const sorted = [...rows].sort((a, b) => b.issued - a.issued);
  return (
    <div className="flex flex-col gap-3.5">
      {sorted.map((s) => (
        <div
          key={s.id}
          className="grid grid-cols-[minmax(96px,140px)_1fr_auto] items-center gap-3"
          title={`${s.name}: ${s.issued} issued · ${s.served} served · ${s.noShow} no-show`}
        >
          <span className="text-[13px] text-slate-600 dark:text-slate-300 truncate">
            {s.name}
          </span>
          <div className="rep-track">
            <div
              className="rep-fill"
              style={{
                width: (s.issued / max) * 100 + "%",
                background: s.color,
              }}
            />
          </div>
          <span className="code text-sm font-bold tabular-nums w-6 text-right">
            {s.issued}
          </span>
        </div>
      ))}
    </div>
  );
}

function CounterBars({ rows }) {
  const max = Math.max(1, ...rows.map((c) => c.served));
  return (
    <div className="flex flex-col gap-3.5">
      {rows.map((c) => (
        <div
          key={c.counter}
          className="grid grid-cols-[minmax(96px,140px)_1fr_auto] items-center gap-3"
          title={`Counter ${c.counter}: ${c.served} served`}
        >
          <span className="text-[13px] text-slate-600 dark:text-slate-300">
            Counter {c.counter}
          </span>
          <div className="rep-track">
            <div
              className="rep-fill bg-blue-600 dark:bg-blue-500"
              style={{ width: (c.served / max) * 100 + "%" }}
            />
          </div>
          <span className="code text-sm font-bold tabular-nums w-6 text-right">
            {c.served}
          </span>
        </div>
      ))}
    </div>
  );
}

function HourBars({ rows }) {
  if (!rows.length) {
    return <div className="empty">No completed tickets yet.</div>;
  }
  const max = Math.max(1, ...rows.map((h) => h.count));
  return (
    <div className="flex items-end gap-2 h-[180px] pt-4">
      {rows.map((h) => (
        <div
          key={h.hour}
          className="flex-1 flex flex-col items-center justify-end h-full gap-2 min-w-[28px]"
          title={`${fmtHour(h.hour)}: ${h.count} completed`}
        >
          <span className="code text-xs font-bold text-slate-500 dark:text-slate-400">
            {h.count}
          </span>
          <div
            className="vbar"
            style={{ height: (h.count / max) * 100 + "%" }}
          />
          <span className="text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
            {fmtHour(h.hour)}
          </span>
        </div>
      ))}
    </div>
  );
}
