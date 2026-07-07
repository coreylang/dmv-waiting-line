import { COUNTERS, SERVICES } from "../config";

// Derive reporting figures from the live state. Everything is computed from
// `history` (completed tickets) plus the currently waiting / serving tickets —
// no separate store. Timestamps on each ticket: createdAt → calledAt → completedAt.

const minutes = (ms) => ms / 60000;

function avgMinutes(items, from, to) {
  const valid = items.filter((t) => t[from] && t[to]);
  if (!valid.length) return null;
  const total = valid.reduce((a, t) => a + (t[to] - t[from]), 0);
  return total / valid.length;
}

export function buildReport(state) {
  const { history, queue, serving } = state;
  const servingTickets = COUNTERS.map((c) => serving[c]).filter(Boolean);

  const completed = history.length;
  const served = history.filter((h) => h.outcome === "served").length;
  const noShow = history.filter((h) => h.outcome === "no-show").length;
  const waiting = queue.length;
  const servingNow = servingTickets.length;

  // "Came through the line" = everyone who ever pulled a ticket today.
  const totalIssued = completed + waiting + servingNow;

  const avgWaitMs = avgMinutes(history, "createdAt", "calledAt");
  const avgServiceMs = avgMinutes(
    history.filter((h) => h.outcome === "served"),
    "calledAt",
    "completedAt"
  );

  // Per service: how many of each category pulled a ticket, and their outcomes.
  const byService = SERVICES.map((svc) => {
    const inHistory = history.filter((h) => h.service === svc.id);
    const live =
      queue.filter((t) => t.service === svc.id).length +
      servingTickets.filter((t) => t.service === svc.id).length;
    return {
      id: svc.id,
      name: svc.name,
      color: svc.color,
      served: inHistory.filter((h) => h.outcome === "served").length,
      noShow: inHistory.filter((h) => h.outcome === "no-show").length,
      issued: inHistory.length + live,
    };
  });

  // Per counter: how many customers each counter has served.
  const byCounter = COUNTERS.map((c) => ({
    counter: c,
    served: history.filter((h) => h.counter === c && h.outcome === "served")
      .length,
  }));

  // Throughput: completed tickets bucketed by the hour they finished.
  const hourCounts = {};
  history.forEach((h) => {
    if (!h.completedAt) return;
    const hr = new Date(h.completedAt).getHours();
    hourCounts[hr] = (hourCounts[hr] || 0) + 1;
  });
  const hours = Object.keys(hourCounts).map(Number);
  let byHour = [];
  if (hours.length) {
    const lo = Math.min(...hours);
    const hi = Math.max(...hours);
    for (let h = lo; h <= hi; h++) {
      byHour.push({ hour: h, count: hourCounts[h] || 0 });
    }
  }

  return {
    hasData: totalIssued > 0,
    totalIssued,
    completed,
    served,
    noShow,
    waiting,
    servingNow,
    avgWaitMin: avgWaitMs == null ? null : Math.round(minutes(avgWaitMs)),
    avgServiceMin:
      avgServiceMs == null ? null : Math.round(minutes(avgServiceMs)),
    completionRate: completed ? Math.round((served / completed) * 100) : null,
    byService,
    byCounter,
    byHour,
  };
}

export function fmtHour(h) {
  const ampm = h < 12 ? "AM" : "PM";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr} ${ampm}`;
}
