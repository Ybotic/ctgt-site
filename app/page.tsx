import { Comparison } from "@/components/comparison";
import { ThemeToggle } from "@/components/theme-toggle";
import { loadOutputs, loadRun } from "@/lib/captures";
import { CODE_URL, CONCORDANCE_URL, GITHUB_URL, RESUME_URL } from "@/lib/links";

function Arrow() {
  // The variation selector keeps phones from drawing the arrow as an emoji.
  return <span aria-hidden="true">{"\u2197\uFE0E"}</span>;
}

const DECISION = {
  approve: { badge: "bg-approve", mark: "M7 12.5l3.5 3.5L17 9" },
  deny: { badge: "bg-deny", mark: "M8 8l8 8M16 8l-8 8" },
};

function Run({ number, kind }: { number: 1 | 2; kind: keyof typeof DECISION }) {
  const run = loadRun(number);
  const { badge, mark } = DECISION[kind];
  return (
    <div className="card flex min-h-60 min-w-0 flex-col justify-between gap-10 sm:min-h-80">
      <div className="flex items-start justify-between gap-4">
        <h3 className="label">Run {number}</h3>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={`size-14 shrink-0 rounded-full text-card sm:size-16 ${badge}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={mark} />
        </svg>
      </div>
      <div>
        <p className="font-display text-[clamp(3rem,7vw,5.5rem)] leading-none font-bold tracking-[-0.03em] text-main capitalize">
          {run.decision}
        </p>
        <p className="mt-5 font-mono text-sm break-words">
          {run.tool}(<wbr />
          {JSON.stringify({ decision: run.decision })})
        </p>
      </div>
    </div>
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
    { field: "text", value: '""', use: "compared", style: "text-main" },
    { field: "tool name", value: run.tool, use: "now compared", style: "font-semibold text-accent" },
    { field: "arguments", value: JSON.stringify({ decision: run.decision }), use: "now compared", style: "font-semibold text-accent" },
    { field: "call id", value: run.id, use: "ignored", style: "text-muted" },
  ];
  return (
    <figure className="mt-4 grid items-center gap-4 lg:grid-cols-[1.4fr_auto_1fr] lg:items-stretch">
      <div className="card min-w-0">
        <p className="label">One model reply</p>
        <dl className="mt-6">
          {rows.map((row) => (
            <div
              key={row.field}
              className="grid grid-cols-[1fr_auto] gap-x-4 border-t border-rule py-3 first:border-t-0 sm:grid-cols-[7rem_1fr_auto]"
            >
              <dt>{row.field}</dt>
              <dd
                className={`order-last col-span-2 min-w-0 font-mono text-sm leading-6 break-words sm:order-none sm:col-span-1 ${row.use === "ignored" ? "text-muted line-through" : "text-main"}`}
              >
                {row.value}
              </dd>
              <dd className={row.style}>{row.use}</dd>
            </div>
          ))}
        </dl>
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 48 24"
        className="mx-auto my-3 w-10 rotate-90 self-center text-main lg:my-0 lg:rotate-0"
      >
        <path d="M2 12h40M33 4l9 8-9 8" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
      <div className="flex min-h-64 flex-col justify-between gap-10 rounded-3xl bg-block p-6 text-white sm:p-8">
        <p className="label text-white">One fingerprint</p>
        <p className="card-title text-white">Same request, different fingerprint: the runs are flagged.</p>
      </div>
      <figcaption className="sr-only">
        The text, tool name and arguments of a reply go into one fingerprint. The call id is left out.
      </figcaption>
    </figure>
  );
}

export default function Home() {
  return (
    <div className="mx-auto max-w-[1200px] p-3 sm:p-6">
      <main>
        <section className="card flex min-h-[28rem] flex-col justify-between gap-16 sm:min-h-[34rem]">
          <div className="flex items-center justify-between gap-4">
            <p className="label">Tool call support for Concordance</p>
            <ThemeToggle />
          </div>
          <div>
            <h1 className="font-display text-[clamp(44px,6vw,88px)] leading-[0.95] font-bold tracking-[-0.03em] text-main">
              <span className="block">Two runs.</span> <span className="block">Same loan application.</span>{" "}
              <span className="block">Opposite decisions.</span>
            </h1>
            <p className="mt-8 max-w-[520px] text-[clamp(17px,1.6vw,20px)] leading-normal">
              <a className="font-medium text-accent underline underline-offset-4 hover:decoration-2" href={CONCORDANCE_URL}>
                Concordance <Arrow />
              </a>
              &rsquo;s call comparison didn&rsquo;t flag it. With this change, it does.
            </p>
          </div>
        </section>

        <section aria-labelledby="runs" className="mt-4">
          <h2 id="runs" className="sr-only">
            The two runs
          </h2>
          <div className="card mx-auto w-full text-center sm:w-fit sm:min-w-80">
            <p className="label">Both runs were asked</p>
            <p className="card-title mt-3">{loadRun(1).request}</p>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 100 20"
            preserveAspectRatio="none"
            className="hidden h-14 w-full sm:block"
            fill="none"
            strokeWidth="2"
          >
            <path d="M50 0C50 14 25 6 25 20" className="stroke-approve" vectorEffect="non-scaling-stroke" />
            <path d="M50 0C50 14 75 6 75 20" className="stroke-deny" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="mt-4 grid gap-4 sm:mt-0 sm:grid-cols-2">
            <Run number={1} kind="approve" />
            <Run number={2} kind="deny" />
          </div>
          <p className="mt-4">These loan runs are fake data, written by a script. No model was called.</p>
        </section>

        <section aria-labelledby="result" className="mt-20 sm:mt-28">
          <h2 id="result" className="section-title">
            What the tool reported
          </h2>
          <div className="mt-8">
            <Comparison outputs={loadOutputs()} />
          </div>
        </section>

        <section aria-labelledby="how" className="mt-20 sm:mt-28">
          <div>
            <h2 id="how" className="section-title">
              How the fix works
            </h2>
            <p className="mt-4 max-w-[520px] text-[17px]">
              Agents often act by calling a tool instead of writing text. Concordance compared only the text, and here
              the text was empty in both runs.
            </p>
          </div>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="card flex flex-col justify-between gap-12 md:min-h-72">
                <p className="label">Step {index + 1}</p>
                <div>
                  <h3 className="card-title">{step.title}</h3>
                  <p className="mt-3">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <Diagram />
        </section>

        <section aria-labelledby="limits" className="mt-20 sm:mt-28">
          <h2 id="limits" className="section-title">
            What it doesn&rsquo;t do
          </h2>
          <ul className="card mt-8 space-y-6 text-[17px] *:max-w-3xl">
            <li>It shows that two runs acted differently. It can&rsquo;t say which decision was right.</li>
            <li>
              It isn&rsquo;t the only way to catch this. If a pipeline saves that stage&rsquo;s output in{" "}
              <code className="font-mono text-[0.95em] text-main">stages/</code>, Concordance could already find the
              difference there.
            </li>
            <li>It has been tested on small made-up runs, not on a real agent&rsquo;s traffic.</li>
          </ul>
        </section>
      </main>

      <footer className="warm mt-20 flex min-h-64 flex-col justify-between gap-12 rounded-3xl bg-warm p-6 text-warm-ink sm:mt-28 sm:p-8">
        <p className="text-warm-label">Independent project by Yuvraj Mehta, not affiliated with CTGT.</p>
        <ul className="flex flex-wrap gap-x-12 gap-y-5">
          <li>
            <a className="card-title lift inline-block max-[359px]:text-2xl text-warm-ink hover:text-accent" href={CODE_URL}>
              View the code&nbsp;<Arrow />
            </a>
          </li>
          <li>
            <a className="card-title lift inline-block max-[359px]:text-2xl text-warm-ink hover:text-accent" href={GITHUB_URL}>
              github.com/Ybotic&nbsp;<Arrow />
            </a>
          </li>
          {RESUME_URL && (
            <li>
              <a className="card-title lift inline-block max-[359px]:text-2xl text-warm-ink hover:text-accent" href={RESUME_URL}>
                Resume&nbsp;<Arrow />
              </a>
            </li>
          )}
        </ul>
      </footer>
    </div>
  );
}
