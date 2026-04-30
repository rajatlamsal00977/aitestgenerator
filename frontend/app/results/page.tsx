"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { NavHeader } from "@/components/NavHeader";
import { TestCaseCard } from "@/components/TestCaseCard";
import { exportCsv, exportJson, exportTestRailCsv } from "@/lib/export";
import type { TestCase, ValidateResponse } from "@/lib/types";
import {
  loadGenerationFromSession,
  saveGenerationToSession,
  validateTestCases,
} from "@/services/api";

export default function ResultsPage() {
  const [inputText, setInputText] = useState("");
  const [cases, setCases] = useState<TestCase[]>([]);
  const [batchId, setBatchId] = useState<string | null>(null);
  const [validation, setValidation] = useState<ValidateResponse | null>(null);
  const [validating, setValidating] = useState(false);
  const [valError, setValError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const data = loadGenerationFromSession();
    if (data) {
      setInputText(data.input_text);
      setCases(data.test_cases);
      setBatchId(data.batch_id ?? null);
    }
    setReady(true);
  }, []);

  function updateCase(i: number, next: TestCase) {
    setCases((prev) => {
      const copy = [...prev];
      copy[i] = next;
      if (typeof window !== "undefined") {
        saveGenerationToSession({
          input_text: inputText,
          test_cases: copy,
          batch_id: batchId ?? undefined,
        });
      }
      return copy;
    });
  }

  async function runValidate() {
    setValidating(true);
    setValError(null);
    try {
      const v = await validateTestCases(cases);
      setValidation(v);
    } catch (e) {
      setValError(e instanceof Error ? e.message : "Validation failed");
    } finally {
      setValidating(false);
    }
  }

  if (!ready) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <NavHeader />
        <p className="p-8 text-sm text-zinc-500">Loading…</p>
      </div>
    );
  }

  if (cases.length === 0) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <NavHeader />
        <main className="mx-auto max-w-4xl px-4 py-12">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No results in this session.{" "}
            <Link href="/" className="font-medium text-zinc-900 underline dark:text-zinc-100">
              Go back to generate
            </Link>
            .
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-950 dark:to-zinc-900">
      <NavHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Test cases
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {batchId && (
                <span className="mr-2 rounded bg-zinc-200 px-2 py-0.5 text-xs dark:bg-zinc-800">
                  Saved · {batchId.slice(0, 8)}…
                </span>
              )}
              {inputText.slice(0, 200)}
              {inputText.length > 200 ? "…" : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportJson(cases)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
            >
              JSON
            </button>
            <button
              type="button"
              onClick={() => exportCsv(cases)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
            >
              CSV
            </button>
            <button
              type="button"
              onClick={() => exportTestRailCsv(cases)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
            >
              TestRail CSV
            </button>
            <button
              type="button"
              onClick={runValidate}
              disabled={validating}
              className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
            >
              {validating ? "Validating…" : "AI validate"}
            </button>
            <Link
              href="/"
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium dark:border-zinc-600"
            >
              New input
            </Link>
          </div>
        </div>

        {valError && (
          <p className="mt-4 text-sm text-red-600 dark:text-red-400">{valError}</p>
        )}

        {validation && (
          <div className="mt-6 grid gap-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30 md:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                Issues
              </h2>
              <ul className="mt-2 list-inside list-disc text-sm text-emerald-900/90 dark:text-emerald-100/90">
                {validation.issues.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                Suggestions
              </h2>
              <ul className="mt-2 list-inside list-disc text-sm text-emerald-900/90 dark:text-emerald-100/90">
                {validation.suggestions.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="mt-8 space-y-4">
          {cases.map((tc, i) => (
            <TestCaseCard key={tc.id + i} tc={tc} onChange={(next) => updateCase(i, next)} />
          ))}
        </div>
      </main>
    </div>
  );
}
