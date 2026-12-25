"use client";

import { useState } from "react";

type Day = { day: string; clicks: number };

const short = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", timeZone: "UTC" });
const label = (day: string) => short.format(new Date(day)); // the API's days are UTC days

/** Smallest round number that is even and not below max, so the middle grid line is a whole number. */
export function niceTop(max: number): number {
  if (max <= 2) return 2;
  const power = 10 ** Math.floor(Math.log10(max));
  for (const step of [1, 2, 4, 5, 6, 8, 10]) {
    const top = step * power;
    if (top >= max && top % 2 === 0) return top;
  }
  return 10 * power;
}

/** One bar per day. The table below it holds the same numbers for keyboards and screen readers. */
export function ClicksChart({ days }: { days: Day[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const top = niceTop(Math.max(...days.map((d) => d.clicks)));
  const tip = hovered === null ? null : days[hovered];
  // Keep the tooltip inside the plot at both ends.
  const tipLeft = hovered === null ? 0 : Math.min(94, Math.max(6, ((hovered + 0.5) / days.length) * 100));

  return (
    <>
      <div className="chart" aria-hidden="true">
        <div className="y"><span>{top.toLocaleString()}</span><span>{(top / 2).toLocaleString()}</span><span>0</span></div>
        <div className="plot" onPointerLeave={() => setHovered(null)}>
          <div className="bars">
            {days.map((d, i) => (
              <div className="slot" key={d.day} onPointerEnter={() => setHovered(i)}>
                {d.clicks > 0 && <i style={{ height: `max(2px, ${(d.clicks / top) * 100}%)` }} />}
              </div>
            ))}
          </div>
          {tip && (
            <div className="tip" style={{ left: `${tipLeft}%` }}>
              <strong>{tip.clicks.toLocaleString()} {tip.clicks === 1 ? "click" : "clicks"}</strong>
              {label(tip.day)}
            </div>
          )}
        </div>
        <div className="x"><span>{label(days[0].day)}</span><span>{label(days[days.length - 1].day)}</span></div>
      </div>
      <details>
        <summary>Show as table</summary>
        <table>
          <thead><tr><th>Day (UTC)</th><th className="num">Clicks</th></tr></thead>
          <tbody>
            {days.toReversed().map((d) => (
              <tr key={d.day}><td>{label(d.day)}</td><td className="num">{d.clicks.toLocaleString()}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
