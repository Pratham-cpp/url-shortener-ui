"use client";

import NextLink from "next/link";
import { useState } from "react";
import { api, ApiError, type Link, type LinkPage } from "@/lib/api";
import { CopyButton } from "./CopyButton";

const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

function describe(link: Link, now: number): string {
  if (!link.active) return "Deactivated";
  if (!link.expiresAt) return `Created ${date.format(new Date(link.createdAt))}`;
  const expires = new Date(link.expiresAt);
  return `${expires.getTime() <= now ? "Expired" : "Expires"} ${date.format(expires)}`;
}

type Props = { page: LinkPage; stale: boolean; onChanged: () => void; onPage: (page: number) => void };

export function LinkList({ page, stale, onChanged, onPage }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  async function deactivate(link: Link) {
    if (!window.confirm(`Deactivate ${link.shortUrl}? It stops working for everyone and cannot be turned on again.`)) return;
    setError(null);
    try {
      await api(`/links/${link.id}`, { method: "DELETE" });
      onChanged();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong");
    }
  }

  if (page.totalItems === 0) return <p className="muted">No links yet. Paste a long URL above to make your first one.</p>;

  return (
    <>
      {error && <p className="error" role="alert">{error}</p>}
      <ul className={stale ? "list stale" : "list"}>
        {page.items.map((link) => (
          <li key={link.id}>
            <div className="what">
              <NextLink href={`/links/${link.id}`}>/{link.shortCode}</NextLink>
              <div className="target" title={link.originalUrl}>{link.originalUrl}</div>
              <div className="muted">{describe(link, now)}</div>
            </div>
            {link.active && (
              <div className="actions">
                <CopyButton text={link.shortUrl} label={`Copy ${link.shortUrl}`} />
                <button className="quiet" onClick={() => deactivate(link)} aria-label={`Deactivate ${link.shortCode}`}>
                  Deactivate
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {page.totalPages > 1 && (
        <nav className="spread" aria-label="Pages" style={{ marginTop: "1rem" }}>
          <button className="quiet" disabled={page.page === 0} onClick={() => onPage(page.page - 1)}>Newer</button>
          <span className="muted">Page {page.page + 1} of {page.totalPages}</span>
          <button className="quiet" disabled={page.page + 1 >= page.totalPages} onClick={() => onPage(page.page + 1)}>Older</button>
        </nav>
      )}
    </>
  );
}
