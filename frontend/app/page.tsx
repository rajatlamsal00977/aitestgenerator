"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NavHeader } from "@/components/NavHeader";
import { generateTestCases, saveGenerationToSession } from "@/services/api";

export default function Home() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [persist, setPersist] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!text.trim()) {
      setError("Enter a requirement or user story.");
      return;
    }
    setLoading(true);
    try {
      const res = await generateTestCases(text.trim(), persist);
      saveGenerationToSession({
        input_text: text.trim(),
        test_cases: res.test_cases,
        batch_id: res.batch_id ?? undefined,
      });
      router.push("/results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-950 dark:to-zinc-900">
      <NavHeader />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Generate test cases
        </h1>
        <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
          Paste a user story, requirement, or short API description. The model returns
          structured positive, negative, and edge cases as JSON.
        </p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <textarea
            className="min-h-[200px] w-full rounded-xl border border-zinc-200 bg-white p-4 text-sm shadow-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:ring-zinc-600"
            placeholder="Example: User should be able to log in with valid credentials and see the dashboard."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={persist}
              onChange={(e) => setPersist(e.target.checked)}
              className="rounded border-zinc-300"
            />
            Save to history (requires Supabase configured on the API)
          </label>
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white shadow transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            {loading ? "Generating…" : "Generate"}
          </button>
        </form>
      </main>
    </div>
  );
}
