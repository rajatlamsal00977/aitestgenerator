import type {
  GenerateResponse,
  HistoryItem,
  StoredGeneration,
  TestCase,
  ValidateResponse,
} from "@/lib/types";

const base = () =>
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function parseError(res: Response): Promise<string> {
  try {
    const j = await res.json();
    if (j.detail) return typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail);
  } catch {
    /* ignore */
  }
  return res.statusText || "Request failed";
}

export async function generateTestCases(
  input_text: string,
  persist: boolean
): Promise<GenerateResponse> {
  const res = await fetch(`${base()}/generate-testcases`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ input_text, persist }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function validateTestCases(
  test_cases: TestCase[]
): Promise<ValidateResponse> {
  const res = await fetch(`${base()}/validate-testcases`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ test_cases }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function generateScript(test_case: TestCase): Promise<string> {
  const res = await fetch(`${base()}/generate-script`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ test_case }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = await res.json();
  return data.script as string;
}

export async function fetchHistory(q?: string): Promise<HistoryItem[]> {
  const url = new URL(`${base()}/history`);
  if (q?.trim()) url.searchParams.set("q", q.trim());
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(await parseError(res));
  const data = await res.json();
  return data.items as HistoryItem[];
}

export async function fetchHistoryItem(id: string): Promise<HistoryItem> {
  const res = await fetch(`${base()}/history/${id}`);
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export const STORAGE_KEY = "ai-qa-generation";

export function saveGenerationToSession(data: StoredGeneration) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function loadGenerationFromSession(): StoredGeneration | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredGeneration;
  } catch {
    return null;
  }
}
