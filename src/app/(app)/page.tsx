"use client";

import { useState } from "react";
import { CreateLinkForm } from "@/components/CreateLinkForm";
import { LinkList } from "@/components/LinkList";
import type { LinkPage } from "@/lib/api";
import { useApi } from "@/lib/useApi";

export default function LinksPage() {
  const [page, setPage] = useState(0);
  const { data, error, loading, reload } = useApi<LinkPage>(`/links?page=${page}&size=20`);

  function showNewest() {
    setPage(0);
    reload();
  }

  return (
    <>
      <h1>Shorten a link</h1>
      <CreateLinkForm onCreated={showNewest} />
      <h2>Your links</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {data ? <LinkList page={data} stale={loading} onChanged={reload} onPage={setPage} /> : loading && <p className="muted">Loading…</p>}
    </>
  );
}
