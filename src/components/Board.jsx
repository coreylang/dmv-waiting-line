import { useState } from "react";
import { BOARD_LAYOUT_KEY, COUNTERS, svcById } from "../config";
import Icon from "./Icon";

function loadLayout() {
  try {
    return localStorage.getItem(BOARD_LAYOUT_KEY) === "list" ? "list" : "grid";
  } catch (e) {
    return "grid";
  }
}

export default function Board({
  state,
  fullscreen = false,
  onEnterFullscreen,
  onExitFullscreen,
}) {
  const [layout, setLayout] = useState(loadLayout);
  const upNext = state.queue.slice(0, 6);

  const choose = (l) => {
    setLayout(l);
    try {
      localStorage.setItem(BOARD_LAYOUT_KEY, l);
    } catch (e) {}
  };

  const controls = (
    <div
      className={
        fullscreen
          ? "fixed top-4 right-4 z-30 flex items-center gap-2"
          : "flex justify-end items-center gap-2 mb-4"
      }
    >
      <div className="seg" role="group" aria-label="Board layout">
        <button
          className={"tab-btn" + (layout === "grid" ? " active" : "")}
          aria-pressed={layout === "grid"}
          onClick={() => choose("grid")}
        >
          <Icon name="grid" size={16} />
          <span className="hidden sm:inline">Grid</span>
        </button>
        <button
          className={"tab-btn" + (layout === "list" ? " active" : "")}
          aria-pressed={layout === "list"}
          onClick={() => choose("list")}
        >
          <Icon name="list" size={16} />
          <span className="hidden sm:inline">List</span>
        </button>
      </div>
      {fullscreen ? (
        <button
          className="btn btn-ghost"
          onClick={onExitFullscreen}
          title="Exit fullscreen (Esc)"
        >
          <Icon name="minimize" size={16} />
          <span className="hidden sm:inline">Exit</span>
        </button>
      ) : (
        <button
          className="btn btn-ghost"
          onClick={onEnterFullscreen}
          title="Show the board fullscreen"
        >
          <Icon name="maximize" size={16} />
          <span className="hidden sm:inline">Fullscreen</span>
        </button>
      )}
    </div>
  );

  const body = (
    <>
      <div className="text-center mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400 mb-1.5">
          Live Queue Status
        </p>
        <h2 className="text-3xl font-bold tracking-tight">Now Serving</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm">
          Please proceed to your counter when your number appears.
        </p>
      </div>

      {layout === "grid" ? (
        <BoardGrid state={state} />
      ) : (
        <BoardList state={state} />
      )}

      <div className="mt-9">
        <h3 className="text-slate-500 dark:text-slate-400 uppercase tracking-[0.08em] text-[13px] font-semibold mb-3">
          Up Next
        </h3>
        <div className="flex gap-3 flex-wrap">
          {upNext.length === 0 ? (
            <div className="empty">No one is waiting.</div>
          ) : (
            upNext.map((t) => {
              const svc = svcById(t.service);
              return (
                <div key={t.id} className="next-chip">
                  <div className="nc-num" style={{ color: svc.color }}>
                    {t.id}
                  </div>
                  <small>{t.serviceName}</small>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );

  if (fullscreen) {
    return (
      <div className="min-h-screen flex flex-col justify-center px-6 py-16 md:px-12">
        {controls}
        {body}
      </div>
    );
  }

  return (
    <section className="min-h-[70vh] animate-fade">
      {controls}
      {body}
    </section>
  );
}

// Card grid — the default "wall of counters" format.
function BoardGrid({ state }) {
  return (
    <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
      {COUNTERS.map((c) => {
        const t = state.serving[c];
        const svc = t ? svcById(t.service) : null;
        return (
          <div key={c} className={"board-card" + (t ? " live" : "")}>
            <div className="counter-name">
              {t && <span className="live-dot" />}
              Counter {c}
            </div>
            {t ? (
              <>
                <div className="serving-num">{t.id}</div>
                <div className="counter-name" style={{ color: svc.color }}>
                  {t.serviceName}
                </div>
              </>
            ) : (
              <div className="idle">Available</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// One-line vertical format — each counter is a single full-width row.
function BoardList({ state }) {
  return (
    <div className="board-list">
      {COUNTERS.map((c) => {
        const t = state.serving[c];
        const svc = t ? svcById(t.service) : null;
        return (
          <div key={c} className={"board-row" + (t ? " live" : "")}>
            {t ? (
              <>
                <span className="row-num" style={{ color: svc.color }}>
                  {t.id}
                </span>
                <span className="row-svc">{t.serviceName}</span>
                <span className="row-counter">
                  <Icon name="arrow" size={15} />
                  Counter {c}
                </span>
              </>
            ) : (
              <>
                <span className="row-num dim">—</span>
                <span className="row-svc dim">Available</span>
                <span className="row-counter">Counter {c}</span>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
