import { readFileSync } from "node:fs";
import { join } from "node:path";

export type ContentKind = "empty" | "null";
export type Version = "before" | "after";
export type Outputs = Record<Version, Record<ContentKind, string>>;

const read = (...parts: string[]) => readFileSync(join(process.cwd(), "content", ...parts), "utf8");

/** The saved compare_runs.py outputs, exactly as printed. */
export function loadOutputs(): Outputs {
  return {
    before: { empty: read("before", "empty.txt"), null: read("before", "null.txt") },
    after: { empty: read("after", "empty.txt"), null: read("after", "null.txt") },
  };
}

/** The parts of a fake run that the page shows. */
export function loadRun(number: 1 | 2) {
  const record = JSON.parse(read("runs", `empty_run_${number}.jsonl`));
  const tool = record.response.tool_calls[0];
  return {
    request: record.request.messages[0].content as string,
    id: tool.id as string,
    tool: tool.function.name as string,
    decision: JSON.parse(tool.function.arguments).decision as string,
  };
}
