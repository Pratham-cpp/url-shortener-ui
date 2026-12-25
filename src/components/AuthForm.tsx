"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export function AuthForm({ kind }: { kind: "login" | "signup" }) {
  const signup = kind === "signup";
  const { status, authenticate } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status === "in") router.replace("/");
  }, [status, router]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await authenticate(kind, String(form.get("email")), String(form.get("password")));
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, "unknown", "Something went wrong"));
      setBusy(false);
    }
  }

  return (
    <main className="narrow">
      <h1>{signup ? "Create an account" : "Log in"}</h1>
      <form onSubmit={submit} className="stack">
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required maxLength={254} />
          {error?.fields.email && <span className="error">{error.fields.email}</span>}
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            required
            minLength={signup ? 8 : undefined}
            maxLength={72}
          />
          {signup && <span className="muted">At least 8 characters</span>}
          {error?.fields.password && <span className="error">{error.fields.password}</span>}
        </label>
        {error && <p className="error" role="alert">{error.message}</p>}
        <button disabled={busy}>{busy ? "One moment…" : signup ? "Create account" : "Log in"}</button>
      </form>
      <p className="muted">
        {signup ? "Already have an account? " : "No account yet? "}
        <Link href={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Create one"}</Link>
      </p>
    </main>
  );
}
