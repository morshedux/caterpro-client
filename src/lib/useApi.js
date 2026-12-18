"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

/** Loads an authenticated endpoint; re-runs whenever the path/query changes. */
export function useApi(path, query, { auth = true, skip = false } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!skip);
  const key = JSON.stringify(query || {});

  const reload = useCallback(async () => {
    if (skip || !path) return;
    setLoading(true);
    setError("");
    try {
      setData(await api(path, { auth, query }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [path, key, auth, skip]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, setData, error, loading, reload };
}
