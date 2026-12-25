"use client";

import { useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import { Nav } from "@/components/Nav";
import { SlowNotice } from "@/components/SlowNotice";
import { useAuth } from "@/lib/auth";

/** Everything in this folder needs a login. The API enforces that; this only shows the right page. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { status, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "out") router.replace("/login");
  }, [status, router]);

  if (status === "unreachable") {
    return (
      <main className="narrow">
        <h1>The server cannot be reached</h1>
        <p className="muted">It may still be starting up. Wait a moment, then try again.</p>
        <button onClick={() => window.location.reload()}>Try again</button>
      </main>
    );
  }
  if (status !== "in") {
    return (
      <main className="narrow">
        <SlowNotice />
      </main>
    );
  }
  return (
    <>
      <header className="bar">
        <Suspense fallback={<nav />}>
          <Nav />
        </Suspense>
        <button className="quiet" onClick={logout}>Log out</button>
      </header>
      <main>{children}</main>
    </>
  );
}
