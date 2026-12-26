"use client";

import { useState } from "react";
import type { ContentKind, Outputs, Version } from "@/lib/captures";

function Choice<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="label mb-3">{legend}</legend>
      <div className="flex w-fit rounded-full bg-page p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className="cursor-pointer rounded-full px-5 py-2 font-medium text-body hover:text-accent has-checked:bg-main has-checked:text-card has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The one line of the saved output that answers "was the difference flagged?" */
function keyLine(output: string): string {
  const lines = output.split("\n");
  return lines.find((l) => l.startsWith("- Identical requests") || l.startsWith("error:")) ?? lines[0];
}

function lineStyle(line: string, key: string): string {
  if (line === key) return "bg-on-dark text-[#111827]";
  if (/^[-+]decide_loan/.test(line)) return line.includes('"approve"') ? "text-approve-lit" : "text-deny-lit";
  return "";
}

const VERDICT: Record<Version, Record<ContentKind, string>> = {
  before: { empty: "Not flagged.", null: "Stopped with an error." },
  after: { empty: "Flagged.", null: "Flagged." },
};

export function Comparison({ outputs }: { outputs: Outputs }) {
  const [version, setVersion] = useState<Version>("before");
  const [content, setContent] = useState<ContentKind>("empty");
  const output = outputs[version][content];
  const key = keyLine(output);
  const diff = output.split("\n").filter((l) => /^[-+]decide_loan/.test(l));

  return (
    <div>
      <div className="card">
        <div className="flex flex-wrap gap-x-10 gap-y-6">
          <Choice
            legend="The change"
            name="version"
            value={version}
            onChange={setVersion}
            options={[
              { value: "before", label: "Before" },
              { value: "after", label: "After" },
            ]}
          />
          <Choice
            legend="Reply text"
            name="content"
            value={content}
            onChange={setContent}
            options={[
              { value: "empty", label: "Empty" },
              { value: "null", label: "Null" },
            ]}
          />
        </div>

        <div aria-live="polite" className="mt-12 min-h-64 sm:min-h-52">
          <p className="font-display text-[clamp(36px,4.5vw,56px)] leading-none font-bold tracking-[-0.03em] text-main">
            {VERDICT[version][content]}
          </p>
          <p className="mt-4 max-w-3xl font-mono text-sm break-words text-main">{key.replace(/^- /, "")}</p>
          {diff.length > 0 && (
            <div className="mt-5 grid w-fit max-w-full gap-2 font-mono text-sm font-semibold">
              {diff.map((line) => (
                <p key={line} className={`rounded-xl px-4 py-2 ${line.includes('"approve"') ? "bg-approve-soft text-approve" : "bg-deny-soft text-deny"}`}>
                  {/* On narrow screens, break only after the opening bracket. */}
                  <span className="whitespace-nowrap">{line.slice(0, line.indexOf("(") + 1)}</span>
                  <wbr />
                  <span className="whitespace-nowrap">{line.slice(line.indexOf("(") + 1)}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      <div
        role="region"
        aria-label="Full saved output"
        tabIndex={0}
        className="mt-4 h-96 overflow-auto rounded-3xl bg-dark py-6 text-on-dark"
      >
        <pre className="w-max min-w-full font-mono text-[0.8125rem] leading-6">
          {output
            .replace(/\n$/, "")
            .split("\n")
            .map((line, index) => (
              <span key={index} className={`block px-6 sm:px-8 ${lineStyle(line, key)}`}>
                {line || " "}
              </span>
            ))}
        </pre>
      </div>
      <p className="mt-4">
        The full output, exactly as compare_runs.py printed it. The highlighted line is the one quoted above.
      </p>
    </div>
  );
}
