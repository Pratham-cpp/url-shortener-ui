"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { SlowNotice } from "@/components/SlowNotice";
import { useAuth } from "@/lib/auth";

/** Everything in this folder needs a login. The API enforces that; this only shows the right page. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { status, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();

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
        <nav aria-label="Main">
          <Link href="/" aria-current={path === "/" ? "page" : undefined}>Links</Link>
          <Link href="/ask" aria-current={path === "/ask" ? "page" : undefined}>Ask</Link>
        </nav>
        <button className="quiet" onClick={logout}>Log out</button>
      </header>
      <main>{children}</main>
    </>
  );
}
