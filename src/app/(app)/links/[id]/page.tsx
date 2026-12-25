"use client";

import { useParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ClicksChart } from "@/components/ClicksChart";
import type { LinkStats } from "@/lib/api";
import { useApi } from "@/lib/useApi";

export default function StatsPage() {
  return (
    <Suspense fallback={<p className="muted">Loading…</p>}>
      <Stats />
    </Suspense>
  );
}

function Stats() {
  const { id } = useParams<{ id: string }>();
  const [days, setDays] = useState(30);
  const { data, error, loading } = useApi<LinkStats>(`/links/${encodeURIComponent(id)}/stats?days=${days}`);

  if (!data) return error ? <p className="error" role="alert">{error}</p> : <p className="muted">Loading…</p>;

  return (
    <>
      <h1>/{data.shortCode}</h1>
      <p className="target"><a href={data.originalUrl} rel="noreferrer" target="_blank" style={{ overflowWrap: "anywhere" }}>{data.originalUrl}</a></p>
      <label style={{ width: "10rem" }}>
        Period
        <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className={loading ? "stale" : undefined}>
        <p className="total">{data.totalClicks.toLocaleString()}</p>
        <p className="muted" style={{ margin: 0 }}>{data.totalClicks === 1 ? "click" : "clicks"} in the last {data.days} days</p>
        <ClicksChart days={data.clicksPerDay} />
        <h2>Top referrers</h2>
        {data.topReferrers.length === 0 ? (
          <p className="muted">No clicks in this period.</p>
        ) : (
          <table>
            <thead><tr><th>Website</th><th className="num">Clicks</th></tr></thead>
            <tbody>
              {data.topReferrers.map((r) => (
                <tr key={r.referrer ?? ""}>
                  <td>{r.referrer ?? "Direct or unknown"}</td>
                  <td className="num">{r.clicks.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
