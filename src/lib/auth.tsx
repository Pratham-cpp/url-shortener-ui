"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as client from "./api";

type Status = "loading" | "in" | "out" | "unreachable";

type Auth = {
  status: Status;
  authenticate: typeof client.authenticate;
  logout: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");

  // After a page load there is no access token in memory, so try the refresh cookie.
  useEffect(() => {
    client.setSessionEndedHandler(() => setStatus("out"));
    client.refreshSession().then(
      (ok) => setStatus(ok ? "in" : "out"),
      () => setStatus("unreachable"),
    );
  }, []);

  const auth = useMemo<Auth>(
    () => ({
      status,
      authenticate: async (...args) => {
        await client.authenticate(...args);
        setStatus("in");
      },
      logout: async () => {
        await client.logout().finally(() => setStatus("out"));
      },
    }),
    [status],
  );

  return <AuthContext value={auth}>{children}</AuthContext>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth needs an AuthProvider above it");
  return auth;
}
