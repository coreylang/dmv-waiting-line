import { useState } from "react";
import { COUNTERS, SERVICES, svcById } from "../config";
import { stats } from "../lib/queue";
import { fmtTime, fmtWait } from "../lib/format";
import { useNow } from "../hooks/useNow";
import Icon from "./Icon";

function Stat({ n, l }) {
  return (
    <div className="stat">
      <div className="n">{n}</div>
      <div className="l">{l}</div>
    </div>
  );
}

export default function Staff({ state, actions }) {
  useNow(30000); // refresh relative wait labels
  const [counter, setCounter] = useState(COUNTERS[0]);
  const [filter, setFilter] = useState("ALL");

  const { waiting, servingNow, servedToday, avgWait } = stats(state);
  const cur = state.serving[counter];
  const nextAvail = state.queue.some(
    (t) => filter === "ALL" || t.service === filter
  );

  return (
    <section className="animate-fade">
      <h2 className="text-2xl font-bold tracking-tight mb-1">Counter Console</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-7 text-sm">
        Call the next customer, mark them served, or skip no-shows.
      </p>

      <div className="flex gap-3.5 mb-6 flex-wrap">
        <Stat n={waiting} l="Waiting" />
        <Stat n={`${servingNow}/${COUNTERS.length}`} l="Counters active" />
        <Stat n={servedToday} l="Served" />
        <Stat n={avgWait} l="Avg wait" />
      </div>

      <div className="grid gap-5 grid-cols-1 md:grid-cols-[1.4fr_1fr]">
        <div className="card">
          <div className="flex items-center gap-2.5 mb-5 flex-wrap">
            <label className="text-[13px] text-slate-500 dark:text-slate-400 font-medium">
              You are:
            </label>
            <select
              value={counter}
              onChange={(e) => setCounter(parseInt(e.target.value, 10))}
            >
              {COUNTERS.map((c) => (
                <option key={c} value={c}>
                  Counter {c}
                </option>
              ))}
            </select>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="ALL">All services</option>
              {SERVICES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="now-serving">
            <div className="label">
              {cur && <span className="live-dot" />}
              Now Serving at your counter
            </div>
            <div className="big">{cur ? cur.id : "—"}</div>
            <div className="sub">
              {cur
                ? `${cur.serviceName} · called ${fmtTime(cur.calledAt)}`
                : "No customer called yet"}
            </div>
          </div>

          <div className="flex gap-2.5 mt-5">
            <button
              className="btn btn-primary flex-[2]"
              disabled={!nextAvail}
              onClick={() => actions.next(counter, filter)}
            >
              <Icon name="bell" size={17} />
              Call Next
            </button>
            <button
              className="btn btn-green flex-1"
              disabled={!cur}
              onClick={() => actions.serve(counter)}
            >
              <Icon name="check" size={17} />
              Served
            </button>
            <button
              className="btn btn-ghost flex-1"
              disabled={!cur}
              onClick={() => actions.skip(counter)}
            >
              <Icon name="skip" size={16} />
              Skip
            </button>
          </div>
        </div>

        <div className="card">
          <h3>Waiting Queue ({state.queue.length})</h3>
          <div className="flex flex-col gap-2 max-h-[420px] overflow-y-auto">
            {state.queue.length === 0 ? (
              <div className="empty">Queue is empty</div>
            ) : (
              state.queue.map((t) => {
                const svc = svcById(t.service);
                return (
                  <div key={t.id} className="queue-item">
                    <span
                      className="pill"
                      style={{ background: svc.color, color: "#04121f" }}
                    >
                      {t.prefix}
                    </span>
                    <span className="tnum">{t.id}</span>
                    <span className="tcat">{t.serviceName}</span>
                    <span className="twait">{fmtWait(t.createdAt)}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <p className="text-center mt-10">
        <button
          className="inline-flex items-center gap-1.5 bg-transparent border-0
                     text-slate-400 hover:text-red-600 dark:hover:text-red-400
                     cursor-pointer text-xs font-medium transition-colors focusable rounded"
          onClick={() => {
            if (
              window.confirm(
                "Reset the entire queue and all counters? This cannot be undone."
              )
            ) {
              actions.reset();
            }
          }}
        >
          <Icon name="reset" size={13} />
          Reset entire queue (clears all data)
        </button>
      </p>
    </section>
  );
}
