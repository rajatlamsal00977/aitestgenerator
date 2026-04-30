export type Priority = "High" | "Medium" | "Low";
export type CaseType = "Positive" | "Negative" | "Edge";

export type TestCase = {
  id: string;
  title: string;
  steps: string[];
  expected_result: string;
  priority: Priority;
  type: CaseType;
};

export type GenerateResponse = {
  test_cases: TestCase[];
  batch_id?: string | null;
};

export type ValidateResponse = {
  issues: string[];
  suggestions: string[];
};

export type HistoryItem = {
  id: string;
  input_text: string;
  test_cases: TestCase[];
  created_at: string;
};

export type StoredGeneration = {
  input_text: string;
  test_cases: TestCase[];
  batch_id?: string | null;
};
