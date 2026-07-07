import { SERVICES, COUNTERS, STORAGE_KEY, svcById } from "../config";
import { pad } from "./format";

// state = { seq:{prefix:num}, queue:[ticket], serving:{counter:ticket|null}, history:[ticket] }

export function freshState() {
  const serving = {};
  COUNTERS.forEach((c) => (serving[c] = null));
  const seq = {};
  SERVICES.forEach((s) => (seq[s.prefix] = 0));
  return { seq, queue: [], serving, history: [] };
}

// Guard against schema drift so old saved state won't crash a newer build.
export function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const s = JSON.parse(raw);
    if (!s.seq || !s.queue || !s.serving) return freshState();
    COUNTERS.forEach((c) => {
      if (!(c in s.serving)) s.serving[c] = null;
    });
    SERVICES.forEach((sv) => {
      if (!(sv.prefix in s.seq)) s.seq[sv.prefix] = 0;
    });
    if (!s.history) s.history = [];
    return s;
  } catch (e) {
    return freshState();
  }
}

export function persist(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

// ---- Pure actions: each returns the next state (and the affected ticket where useful) ----

export function issueTicket(state, serviceId) {
  const svc = svcById(serviceId);
  const seqNum = state.seq[svc.prefix] + 1;
  const ticket = {
    id: svc.prefix + pad(seqNum),
    prefix: svc.prefix,
    service: svc.id,
    serviceName: svc.name,
    createdAt: Date.now(),
  };
  const next = {
    ...state,
    seq: { ...state.seq, [svc.prefix]: seqNum },
    queue: [...state.queue, ticket],
  };
  return { next, ticket };
}

export function nextForCounter(state, counter, filter) {
  const idx = state.queue.findIndex(
    (t) => filter === "ALL" || t.service === filter
  );
  if (idx === -1) return { next: state, ticket: null };

  const queue = state.queue.slice();
  const t = { ...queue.splice(idx, 1)[0], calledAt: Date.now(), counter };
  const history = state.history.slice();

  // Calling next replaces whoever was on this counter's display; count them as served.
  const prev = state.serving[counter];
  if (prev) {
    history.unshift({ ...prev, completedAt: Date.now(), outcome: "served" });
  }

  const next = {
    ...state,
    queue,
    serving: { ...state.serving, [counter]: t },
    history,
  };
  return { next, ticket: t };
}

export function markServed(state, counter) {
  const t = state.serving[counter];
  if (!t) return state;
  return {
    ...state,
    serving: { ...state.serving, [counter]: null },
    history: [{ ...t, completedAt: Date.now(), outcome: "served" }, ...state.history],
  };
}

export function skipCurrent(state, counter) {
  const t = state.serving[counter];
  if (!t) return state;
  return {
    ...state,
    serving: { ...state.serving, [counter]: null },
    history: [{ ...t, completedAt: Date.now(), outcome: "no-show" }, ...state.history],
  };
}

// ---- Derived selectors ----

export function countWaiting(state, serviceId) {
  return state.queue.filter((t) => t.service === serviceId).length;
}

export function aheadOf(state, ticket) {
  return state.queue.filter(
    (x) => x.service === ticket.service && x.createdAt < ticket.createdAt
  ).length;
}

export function stats(state) {
  const waiting = state.queue.length;
  const servingNow = COUNTERS.filter((c) => state.serving[c]).length;
  const servedToday = state.history.filter((h) => h.outcome === "served").length;
  const done = state.history.filter((h) => h.calledAt && h.createdAt);
  let avgWait = "—";
  if (done.length) {
    const total = done.reduce((a, h) => a + (h.calledAt - h.createdAt), 0);
    avgWait = Math.round(total / done.length / 60000) + "m";
  }
  return { waiting, servingNow, servedToday, avgWait };
}
