"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { NavHeader } from "@/components/NavHeader";
import { TestCaseCard } from "@/components/TestCaseCard";
import { exportCsv, exportJson, exportTestRailCsv } from "@/lib/export";
import type { TestCase } from "@/lib/types";
import { fetchHistoryItem, saveGenerationToSession } from "@/services/api";

export default function HistoryDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const [inputText, setInputText] = useState("");
  const [cases, setCases] = useState<TestCase[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const it = await fetchHistoryItem(id);
        if (cancelled) return;
        setInputText(it.input_text);
        setCases(it.test_cases);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Load failed");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  function updateCase(i: number, next: TestCase) {
    setCases((prev) => {
      const copy = [...prev];
      copy[i] = next;
      return copy;
    });
  }

  function openInResults() {
    saveGenerationToSession({
      input_text: inputText,
      test_cases: cases,
      batch_id: id,
    });
    window.location.href = "/results";
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <NavHeader />
        <p className="p-8 text-sm text-zinc-500">Loading…</p>
      </div>
    );
  }

  if (error || cases.length === 0) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <NavHeader />
        <main className="mx-auto max-w-4xl px-4 py-10">
          <p className="text-sm text-red-600">{error || "Not found"}</p>
          <Link href="/history" className="mt-4 inline-block text-sm underline">
            Back to history
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-950 dark:to-zinc-900">
      <NavHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link href="/history" className="text-xs text-zinc-500 hover:underline">
              ← History
            </Link>
            <h1 className="mt-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Saved run
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{inputText}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportJson(cases)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            >
              JSON
            </button>
            <button
              type="button"
              onClick={() => exportCsv(cases)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            >
              CSV
            </button>
            <button
              type="button"
              onClick={() => exportTestRailCsv(cases)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            >
              TestRail CSV
            </button>
            <button
              type="button"
              onClick={openInResults}
              className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
            >
              Open in results (validate / scripts)
            </button>
          </div>
        </div>
        <div className="mt-8 space-y-4">
          {cases.map((tc, i) => (
            <TestCaseCard key={tc.id + i} tc={tc} onChange={(next) => updateCase(i, next)} />
          ))}
        </div>
      </main>
    </div>
  );
}
