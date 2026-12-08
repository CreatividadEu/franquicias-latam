"use client";

import { useSyncExternalStore } from "react";

/** One shared 1 Hz clock, so several countdowns cost a single interval. */
const listeners = new Set<() => void>();
let timer: number | undefined;

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (timer === undefined) {
    timer = window.setInterval(() => listeners.forEach((l) => l()), 1000);
  }
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}
const getSnapshot = () => Math.floor(Date.now() / 1000);
// The server has no "now" worth rendering: tiles show placeholders until hydration.
const getServerSnapshot = () => null;

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Live countdown to the public drop. Renders "--" on the server and during
 * hydration (no mismatch), then ticks once a second. After the drop it shows
 * zeros and the `doneLabel`.
 */
export function Countdown({ target, doneLabel }: { target: string; doneLabel: string }) {
  const nowSec = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const targetSec = Math.floor(new Date(target).getTime() / 1000);
  const left = nowSec === null ? null : Math.max(0, targetSec - nowSec);

  const parts =
    left === null
      ? ["--", "--", "--", "--"]
      : [
          pad(Math.floor(left / 86400)),
          pad(Math.floor((left % 86400) / 3600)),
          pad(Math.floor((left % 3600) / 60)),
          pad(left % 60),
        ];
  const labels = ["Días", "Horas", "Min", "Seg"];
  const done = left === 0;

  return (
    <div className="bk-count" role="timer" aria-live="off" aria-label="Tiempo para el drop público">
      {parts.map((value, i) => (
        <div className="bk-count__tile" key={labels[i]}>
          <span className="bk-count__n">{value}</span>
          <span className="bk-count__l">{labels[i]}</span>
        </div>
      ))}
      {done && <p className="bk-count__done">{doneLabel}</p>}
    </div>
  );
}
