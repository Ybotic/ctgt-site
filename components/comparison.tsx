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
    <fieldset className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <legend className="float-left mr-3 py-2 text-base text-soft">{legend}</legend>
      <div className="flex rounded-md border-2 border-ink bg-sheet">
        {options.map((option) => (
          <label
            key={option.value}
            className="cursor-pointer px-4 py-2 font-semibold has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-[#2f5fd0]"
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
  if (line === key) return "bg-flag text-ink";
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
      <div className="flex flex-wrap gap-x-10 gap-y-4">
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

      <div aria-live="polite" className="mt-6 min-h-52 sm:min-h-44">
        <p className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{VERDICT[version][content]}</p>
        <p className="mt-3 max-w-3xl font-mono text-sm break-words sm:text-base">{key.replace(/^- /, "")}</p>
        {diff.length > 0 && (
          <div className="mt-3 font-mono text-sm font-semibold break-words sm:text-base">
            {diff.map((line) => (
              <p key={line} className={line.includes('"approve"') ? "text-approve" : "text-deny"}>
                {line}
              </p>
            ))}
          </div>
        )}
      </div>

      <div
        role="region"
        aria-label="Full saved output"
        tabIndex={0}
        className="mt-4 h-96 overflow-auto rounded-lg bg-ink py-4 text-[#dfe5ef]"
      >
        <pre className="w-max min-w-full font-mono text-[0.8125rem] leading-6">
          {output
            .replace(/\n$/, "")
            .split("\n")
            .map((line, index) => (
              <span key={index} className={`block px-5 ${lineStyle(line, key)}`}>
                {line || " "}
              </span>
            ))}
        </pre>
      </div>
      <p className="mt-3 text-base text-soft">
        The full output, exactly as compare_runs.py printed it. The highlighted line is the one quoted above.
      </p>
    </div>
  );
}
