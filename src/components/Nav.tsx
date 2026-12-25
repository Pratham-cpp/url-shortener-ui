"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Main">
      <Link href="/" aria-current={path === "/" ? "page" : undefined}>Links</Link>
      <Link href="/ask" aria-current={path === "/ask" ? "page" : undefined}>Ask</Link>
    </nav>
  );
}
