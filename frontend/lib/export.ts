import type { TestCase } from "@/lib/types";

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportJson(test_cases: TestCase[]) {
  downloadBlob(
    "test-cases.json",
    JSON.stringify({ test_cases }, null, 2),
    "application/json"
  );
}

export function exportCsv(test_cases: TestCase[]) {
  const header = [
    "ID",
    "Title",
    "Steps",
    "Expected Result",
    "Priority",
    "Type",
  ];
  const lines = [header.join(",")];
  for (const tc of test_cases) {
    const steps = tc.steps.map((s) => s.replace(/"/g, '""')).join(" | ");
    lines.push(
      [
        `"${tc.id.replace(/"/g, '""')}"`,
        `"${tc.title.replace(/"/g, '""')}"`,
        `"${steps}"`,
        `"${tc.expected_result.replace(/"/g, '""')}"`,
        tc.priority,
        tc.type,
      ].join(",")
    );
  }
  downloadBlob("test-cases.csv", lines.join("\n"), "text/csv");
}

/** TestRail-oriented CSV (Section, Title, Priority, Type, Steps, Expected) */
export function exportTestRailCsv(test_cases: TestCase[]) {
  const header = [
    "Title",
    "Priority",
    "Type",
    "Steps",
    "Expected Result",
  ];
  const lines = [header.join(",")];
  for (const tc of test_cases) {
    const steps = tc.steps.map((s) => s.replace(/"/g, '""')).join("\n");
    lines.push(
      [
        `"${tc.title.replace(/"/g, '""')}"`,
        tc.priority,
        tc.type,
        `"${steps}"`,
        `"${tc.expected_result.replace(/"/g, '""')}"`,
      ].join(",")
    );
  }
  downloadBlob("testrail-import.csv", lines.join("\n"), "text/csv");
}
