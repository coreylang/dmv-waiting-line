import { useCallback, useEffect, useRef, useState } from "react";
import { CHANNEL_NAME, STORAGE_KEY } from "../config";
import {
  freshState,
  issueTicket,
  load,
  markServed,
  nextForCounter,
  persist,
  skipCurrent,
} from "../lib/queue";

/**
 * Single source of truth for the queue, mirroring the original app's `save()` contract:
 * every local mutation persists to localStorage and broadcasts to other tabs. A tab never
 * receives its own BroadcastChannel message, so we update this tab directly (setState) and
 * let OTHER tabs react to the message / storage event by reloading.
 *
 * We keep a `stateRef` mirror so actions can compute the next state synchronously outside
 * the setState updater — that keeps updaters pure and side effects out of them (safe under
 * React StrictMode's intentional double-invocation).
 */
export function useQueue() {
  const [state, setState] = useState(load);
  const stateRef = useRef(state);
  const bc = useRef(null);

  const applyExternal = useCallback(() => {
    const fresh = load();
    stateRef.current = fresh;
    setState(fresh);
  }, []);

  useEffect(() => {
    bc.current =
      "BroadcastChannel" in window ? new BroadcastChannel(CHANNEL_NAME) : null;

    if (bc.current) {
      bc.current.onmessage = (e) => {
        if (e.data && e.data.type === "update") applyExternal();
      };
    }
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) applyExternal();
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("storage", onStorage);
      if (bc.current) bc.current.close();
    };
  }, [applyExternal]);

  // Commit a local mutation: update this tab, persist, and broadcast to other tabs.
  const commit = useCallback((next) => {
    stateRef.current = next;
    setState(next);
    persist(next);
    if (bc.current) bc.current.postMessage({ type: "update" });
  }, []);

  const issue = useCallback(
    (serviceId) => {
      const { next, ticket } = issueTicket(stateRef.current, serviceId);
      commit(next);
      return ticket;
    },
    [commit]
  );

  const next = useCallback(
    (counter, filter) =>
      commit(nextForCounter(stateRef.current, counter, filter).next),
    [commit]
  );

  const serve = useCallback(
    (counter) => commit(markServed(stateRef.current, counter)),
    [commit]
  );

  const skip = useCallback(
    (counter) => commit(skipCurrent(stateRef.current, counter)),
    [commit]
  );

  const reset = useCallback(() => commit(freshState()), [commit]);

  return [state, { issue, next, serve, skip, reset }];
}
