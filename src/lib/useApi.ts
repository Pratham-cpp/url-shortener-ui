"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "./api";

type State<T> = { key: string; data?: T; error?: string };

/** Loads a GET path. While a new one loads, the previous data stays, so the page does not jump. */
export function useApi<T>(path: string) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<State<T>>({ key: "" });
  const key = `${path}#${version}`;

  useEffect(() => {
    let current = true; // ignore answers that arrive after the path has changed
    api<T>(path).then(
      (data) => current && setState({ key, data }),
      (e) => current && setState({ key, error: e instanceof ApiError ? e.message : "Something went wrong" }),
    );
    return () => {
      current = false;
    };
  }, [path, key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data: state.data, error: state.error, loading: state.key !== key, reload };
}
