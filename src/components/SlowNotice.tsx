"use client";

import { useEffect, useState } from "react";

/** The free backend sleeps when idle. Say so, instead of leaving people with an endless "Loading". */
export function SlowNotice() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <p className="muted" role="status">
      {slow ? "Waking up the server. After a quiet period this takes a minute or two." : "Loading…"}
    </p>
  );
}
