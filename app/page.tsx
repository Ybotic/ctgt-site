import { Comparison } from "@/components/comparison";
import { loadOutputs, loadRun } from "@/lib/captures";
import { CONCORDANCE_URL, GITHUB_URL, PULL_REQUEST_URL, RESUME_URL } from "@/lib/links";

const link = "underline decoration-2 underline-offset-4 hover:decoration-4";
const heading = "font-display text-3xl font-bold tracking-tight sm:text-4xl";

function Run({ number, tone }: { number: 1 | 2; tone: string }) {
  const run = loadRun(number);
  return (
    <div className={`min-w-0 border-t-8 bg-sheet px-4 py-5 sm:px-8 sm:py-7 ${tone}`}>
      <h3 className="text-base text-soft">Run {number}</h3>
      <p className="font-display text-[clamp(1.5rem,8.4vw,6rem)] leading-none font-extrabold tracking-tight">
        {run.decision}
      </p>
      <p className="mt-4 font-mono text-xs break-words text-ink sm:text-base">
        {run.tool}(<wbr />
        {JSON.stringify({ decision: run.decision })})
      </p>
    </div>
  );
}

function PendingLink({ href, label }: { href: string | null; label: string }) {
  return href ? (
    <a className={link} href={href}>
      {label}
    </a>
  ) : (
    <span className="text-soft">{label} (coming soon)</span>
  );
}

const STEPS = [
  {
    title: "Read the tool calls",
    body: "Keep each tool’s name and arguments, in order, next to the reply text.",
  },
  {
    title: "Ignore the noise",
    body: "Drop the generated call id. Parse the arguments as JSON, so key order and spacing don’t count.",
  },
  {
    title: "Compare and show",
    body: "Fingerprint the text and tool calls together. If they differ, print the call that changed.",
  },
];

function Diagram() {
  const run = loadRun(1);
  const rows = [
    { field: "text", value: '""', use: "compared", style: "" },
    { field: "tool name", value: run.tool, use: "now compared", style: "font-semibold text-approve" },
    { field: "arguments", value: JSON.stringify({ decision: run.decision }), use: "now compared", style: "font-semibold text-approve" },
    { field: "call id", value: run.id, use: "ignored", style: "text-soft line-through" },
  ];
  return (
    <figure className="mt-10 grid items-center gap-3 md:grid-cols-[1fr_auto_15rem]">
      <div className="rounded-lg border-2 border-ink bg-sheet p-5">
        <p className="mb-2 font-semibold">One model reply</p>
        <dl>
          {rows.map((row) => (
            <div
              key={row.field}
              className="grid grid-cols-[1fr_auto] gap-x-4 border-t border-rule py-2 sm:grid-cols-[7rem_1fr_auto]"
            >
              <dt className="text-soft">{row.field}</dt>
              <dd className={`order-last col-span-2 min-w-0 font-mono text-sm leading-7 break-words sm:order-none sm:col-span-1 ${row.use === "ignored" ? row.style : ""}`}>
                {row.value}
              </dd>
              <dd className={row.use === "ignored" ? "text-soft" : row.style}>{row.use}</dd>
            </div>
          ))}
        </dl>
      </div>
      <svg aria-hidden="true" viewBox="0 0 48 24" className="mx-auto w-12 rotate-90 md:rotate-0">
        <path d="M2 12h40M33 4l9 8-9 8" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
      <div className="rounded-lg bg-ink p-5 text-white">
        <p className="font-semibold">One fingerprint</p>
        <p className="mt-1 text-base text-[#dfe5ef]">Same request, different fingerprint: the runs are flagged.</p>
      </div>
      <figcaption className="sr-only">
        The text, tool name and arguments of a reply go into one fingerprint. The call id is left out.
      </figcaption>
    </figure>
  );
}

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8">
      <main>
        <section className="pt-10 sm:pt-16">
          <h1 className="font-display text-[clamp(2.35rem,7vw,4.75rem)] leading-[1.02] font-extrabold tracking-tight">
            <span className="block">Two runs.</span> <span className="block">Same loan application.</span>{" "}
            <span className="block">Opposite decisions.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-snug sm:text-2xl">
            <a className={link} href={CONCORDANCE_URL}>
              Concordance
            </a>
            &rsquo;s call comparison didn&rsquo;t flag it. With this change, it does.
          </p>
        </section>

        <section aria-labelledby="runs" className="mt-10 sm:mt-14">
          <h2 id="runs" className="sr-only">
            The two runs
          </h2>
          <div className="mx-auto w-fit max-w-full rounded-lg border-2 border-ink bg-sheet px-5 py-3 text-center">
            <p className="text-base text-soft">Both runs were asked</p>
            <p className="font-semibold">{loadRun(1).request}</p>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 100 20"
            preserveAspectRatio="none"
            className="block h-10 w-full sm:h-14"
            fill="none"
            strokeWidth="3"
          >
            <path d="M50 0C50 14 25 6 25 20" className="stroke-approve" vectorEffect="non-scaling-stroke" />
            <path d="M50 0C50 14 75 6 75 20" className="stroke-deny" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="grid grid-cols-2 gap-3 sm:gap-6">
            <Run number={1} tone="border-approve [&>p:first-of-type]:text-approve" />
            <Run number={2} tone="border-deny [&>p:first-of-type]:text-deny" />
          </div>
          <p className="mt-3 text-base text-soft">These loan runs are fake data, written by a script. No model was called.</p>
        </section>

        <section aria-labelledby="result" className="mt-14 sm:mt-20">
          <h2 id="result" className={heading}>
            What the tool reported
          </h2>
          <div className="mt-6">
            <Comparison outputs={loadOutputs()} />
          </div>
        </section>

        <section aria-labelledby="how" className="mt-20 sm:mt-28">
          <h2 id="how" className={heading}>
            How the fix works
          </h2>
          <p className="mt-4 max-w-2xl">
            Agents often act by calling a tool instead of writing text. Concordance compared only the text, and here
            the text was empty in both runs.
          </p>
          <ol className="mt-8 grid gap-6 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border-t-2 border-ink pt-3">
                <h3 className="text-xl font-semibold">
                  {index + 1}. {step.title}
                </h3>
                <p className="mt-1">{step.body}</p>
              </li>
            ))}
          </ol>
          <Diagram />
        </section>

        <section aria-labelledby="limits" className="mt-20 sm:mt-28">
          <h2 id="limits" className={heading}>
            What it doesn&rsquo;t do
          </h2>
          <ul className="mt-6 max-w-3xl space-y-4">
            <li>It shows that two runs acted differently. It can&rsquo;t say which decision was right.</li>
            <li>
              It isn&rsquo;t the only way to catch this. If a pipeline saves that stage&rsquo;s output in{" "}
              <code className="font-mono text-[0.95em]">stages/</code>, Concordance could already find the difference
              there.
            </li>
            <li>It has been tested on small made-up runs, not on a real agent&rsquo;s traffic.</li>
          </ul>
        </section>
      </main>

      <footer className="mt-20 border-t-2 border-ink py-8 sm:mt-28">
        <ul className="flex flex-wrap gap-x-8 gap-y-3 font-semibold">
          <li>
            <PendingLink href={PULL_REQUEST_URL} label="Pull request" />
          </li>
          <li>
            <a className={link} href={GITHUB_URL}>
              github.com/Ybotic
            </a>
          </li>
          <li>
            <PendingLink href={RESUME_URL} label="Resume" />
          </li>
        </ul>
        <p className="mt-6 text-base text-soft">Independent project by Yuvraj Mehta, not affiliated with CTGT.</p>
      </footer>
    </div>
  );
}
