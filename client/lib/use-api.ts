"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "./api";

type State<T> = { key: string | null; data: T | null; error: string };

// Loads GET `path` and loads again whenever it changes. Pass null to wait.
// While a new path loads, the previous data stays on screen and `loading` is true.
export function useApiQuery<T>(path: string | null) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<State<T>>({ key: null, data: null, error: "" });
  const key = path === null ? null : `${path}#${version}`;

  useEffect(() => {
    if (path === null) return;
    let active = true;
    api<T>(path)
      .then(({ data }) => active && setState({ key, data, error: "" }))
      .catch((err) => {
        const error = err instanceof ApiError ? err.message : "Could not load data";
        if (active) setState({ key, data: null, error });
      });
    return () => {
      active = false;
    };
  }, [path, key]);

  return {
    data: state.data,
    error: state.error,
    loading: key !== null && state.key !== key,
    reload: () => setVersion((v) => v + 1),
  };
}
