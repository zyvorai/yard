// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { useCallback, useEffect, useRef } from "react";
import { api, getToken } from "./api";

export type StreamEvent = { kind: string; data: unknown };

/** Subscribe to Yard SSE. Reconnects with backoff while the tab is open. */
export function useYardStream(onEvent: (ev: StreamEvent) => void, enabled = true) {
  const cb = useRef(onEvent);
  cb.current = onEvent;

  useEffect(() => {
    if (!enabled) return;
    let closed = false;
    let es: EventSource | null = null;
    let timer: number | undefined;
    let delay = 1000;

    async function connect() {
      const tok = getToken();
      if (!tok || closed) return;
      let ticket: { ticket: string };
      try {
        ticket = await api<{ ticket: string }>("/api/v1/stream/ticket", { method: "POST" });
      } catch {
        if (closed) return;
        timer = window.setTimeout(connect, delay);
        delay = Math.min(delay * 2, 15000);
        return;
      }
      if (closed) return;
      es = new EventSource(`/api/v1/stream?ticket=${encodeURIComponent(ticket.ticket)}`);
      es.onmessage = (msg) => {
        try {
          const parsed = JSON.parse(msg.data) as StreamEvent;
          cb.current(parsed);
          delay = 1000;
        } catch {
          /* ignore */
        }
      };
      es.onerror = () => {
        es?.close();
        es = null;
        if (closed) return;
        timer = window.setTimeout(connect, delay);
        delay = Math.min(delay * 2, 15000);
      };
    }

    connect();
    return () => {
      closed = true;
      if (timer) window.clearTimeout(timer);
      es?.close();
    };
  }, [enabled]);
}

export function notifyCritical(title: string, body: string) {
  if (typeof Notification === "undefined") return;
  if (Notification.permission === "granted") {
    try {
      new Notification(title, { body, icon: "/logo.svg" });
    } catch {
      /* ignore */
    }
    return;
  }
  if (Notification.permission === "default") {
    void Notification.requestPermission();
  }
}

/**
 * Coalesce bursts of calls into one trailing call. A stream can emit an event per
 * observation (dozens per simulator tick); refetching on each one floods the API
 * and re-renders the page. The pending call is dropped on unmount.
 */
export function useCoalesced(fn: () => void, ms = 1500): () => void {
  const latest = useRef(fn);
  latest.current = fn;
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => latest.current(), ms);
  }, [ms]);
}
