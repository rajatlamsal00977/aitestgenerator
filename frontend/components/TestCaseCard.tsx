"use client";

import { useState } from "react";
import type { TestCase } from "@/lib/types";
import { generateScript } from "@/services/api";

type Props = {
  tc: TestCase;
  onChange: (next: TestCase) => void;
};

export function TestCaseCard({ tc, onChange }: Props) {
  const [open, setOpen] = useState(true);
  const [script, setScript] = useState<string | null>(null);
  const [loadingScript, setLoadingScript] = useState(false);
  const [scriptErr, setScriptErr] = useState<string | null>(null);

  async function handleScript() {
    setLoadingScript(true);
    setScriptErr(null);
    try {
      const s = await generateScript(tc);
      setScript(s);
    } catch (e) {
      setScriptErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoadingScript(false);
    }
  }

  return (
    <article className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left"
      >
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            {tc.id} · {tc.type} · {tc.priority}
          </p>
          <h3 className="font-medium text-zinc-900 dark:text-zinc-100">{tc.title}</h3>
        </div>
        <span className="text-zinc-400">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="space-y-3 border-t border-zinc-100 px-4 py-3 dark:border-zinc-800">
          <label className="block text-xs text-zinc-500">Title</label>
          <input
            className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            value={tc.title}
            onChange={(e) => onChange({ ...tc, title: e.target.value })}
          />
          <div>
            <p className="mb-1 text-xs text-zinc-500">Steps</p>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-zinc-800 dark:text-zinc-200">
              {tc.steps.map((s, i) => (
                <li key={i}>
                  <input
                    className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 hover:border-zinc-200 dark:hover:border-zinc-700"
                    value={s}
                    onChange={(e) => {
                      const steps = [...tc.steps];
                      steps[i] = e.target.value;
                      onChange({ ...tc, steps });
                    }}
                  />
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="mb-1 text-xs text-zinc-500">Expected result</p>
            <textarea
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              rows={2}
              value={tc.expected_result}
              onChange={(e) => onChange({ ...tc, expected_result: e.target.value })}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleScript}
              disabled={loadingScript}
              className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              {loadingScript ? "Generating…" : "Automation script"}
            </button>
          </div>
          {scriptErr && (
            <p className="text-xs text-red-600 dark:text-red-400">{scriptErr}</p>
          )}
          {script && (
            <pre className="max-h-64 overflow-auto rounded-lg bg-zinc-950 p-3 text-xs text-zinc-100">
              <code>{script}</code>
            </pre>
          )}
        </div>
      )}
    </article>
  );
}
