"use client";

import { useState } from "react";
import { api, ApiError, type Link } from "@/lib/api";
import { CopyButton } from "./CopyButton";

export function CreateLinkForm({ onCreated }: { onCreated: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [created, setCreated] = useState<Link | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const expiry = String(values.get("expiresAt"));
    setBusy(true);
    setError(null);
    setCreated(null);
    try {
      const link = await api<Link>("/links", {
        method: "POST",
        body: JSON.stringify({
          url: String(values.get("url")).trim(),
          alias: String(values.get("alias")).trim() || null,
          expiresAt: expiry ? new Date(expiry).toISOString() : null, // local time to UTC
        }),
      });
      setCreated(link);
      form.reset();
      onCreated();
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, "unknown", "Something went wrong"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="stack">
      <div className="row">
        <label className="wide">
          Long URL
          <input name="url" type="url" placeholder="https://" required maxLength={2048} />
        </label>
        <label>
          Custom alias (optional)
          <input
            name="alias"
            pattern="[A-Za-z0-9_\-]{3,32}"
            title="3 to 32 letters, digits, - or _"
            autoCapitalize="none"
            autoComplete="off"
          />
        </label>
        <label>
          Expires (optional)
          <input name="expiresAt" type="datetime-local" />
        </label>
        <button disabled={busy}>{busy ? "Shortening…" : "Shorten"}</button>
      </div>
      {error && <p className="error" role="alert">{Object.values(error.fields)[0] ?? error.message}</p>}
      {created && (
        <p role="status" className="row">
          <a href={created.shortUrl} target="_blank" rel="noreferrer">{created.shortUrl}</a>
          <CopyButton text={created.shortUrl} label={`Copy ${created.shortUrl}`} />
        </p>
      )}
    </form>
  );
}
