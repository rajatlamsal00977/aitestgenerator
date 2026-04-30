"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { NavHeader } from "@/components/NavHeader";
import type { HistoryItem } from "@/lib/types";
import { fetchHistory } from "@/services/api";

export default function HistoryPage() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHistory(q || undefined);
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load history");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-950 dark:to-zinc-900">
      <NavHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">History</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Saved generations from your database (Supabase).
        </p>
        <input
          type="search"
          placeholder="Filter by input text…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="mt-6 w-full max-w-md rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
        {error && (
          <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
        {loading && <p className="mt-6 text-sm text-zinc-500">Loading…</p>}
        {!loading && items.length === 0 && !error && (
          <p className="mt-6 text-sm text-zinc-500">No saved runs yet.</p>
        )}
        <ul className="mt-6 space-y-3">
          {items.map((it) => (
            <li key={it.id}>
              <Link
                href={`/history/${it.id}`}
                className="block rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
              >
                <p className="text-xs text-zinc-500">{it.created_at}</p>
                <p className="mt-1 line-clamp-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {it.input_text}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {it.test_cases.length} test case(s)
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
