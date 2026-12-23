"use client";

import { useEffect, useState } from "react";
import type { AIModel, ApiResponse } from "../../lib/types";
const panel =
  "min-w-0 rounded-2xl border border-white/10 bg-[#101521] p-4 sm:p-6";
const field =
  "mt-2 block w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2 text-white focus:ring-2 focus:ring-indigo-400";
async function loadModels(signal: AbortSignal) {
  const rows = new Map<string, AIModel>();
  for (let page = 1; page <= 100; page++) {
    const res = await fetch("/api/models?limit=12&sort=newest&page=" + page, {
      signal,
    });
    if (!res.ok) throw new Error("Models API returned " + res.status);
    const result: ApiResponse<AIModel[]> = await res.json();
    if (!result.success || !Array.isArray(result.data))
      throw new Error("Invalid model data");
    const before = rows.size;
    for (const model of result.data) rows.set(model.id, model);
    const meta = result.meta;
    if (meta?.total !== undefined && rows.size >= meta.total) break;
    if (meta?.totalPages !== undefined && page >= meta.totalPages) {
      if (meta.total != null && rows.size < meta.total)
        throw new Error("Incomplete catalog");
      break;
    }
    if (!result.data.length) {
      if (meta?.total && rows.size < meta.total)
        throw new Error("Incomplete response");
      break;
    }
    if (
      meta?.totalPages == null &&
      meta?.total == null &&
      result.data.length < 12
    )
      break;
    if (rows.size === before || page === 100)
      throw new Error("Check model pagination");
  }
  return Array.from(rows.values());
}

// Use one latest result per model and benchmark. Never substitute zero for missing data.
function latest(model: AIModel) {
  const scores = new Map<string, number>();
  const results = [...(model.benchmarkResults ?? [])].sort(
    (a, b) => Date.parse(b.evaluatedAt) - Date.parse(a.evaluatedAt),
  );
  for (const result of results) {
    if (
      !result.benchmark ||
      result.score == null ||
      !String(result.score).trim()
    )
      continue;
    const key = result.benchmark.slug;
    if (!scores.has(key) && Number.isFinite(Number(result.score))) {
      scores.set(key, Number(result.score));
    }
  }
  return scores;
}
export default function FinderPage() {
  const [attempt, setAttempt] = useState(0);
  return <FinderLoader key={attempt} retry={() => setAttempt((n) => n + 1)} />;
}

function FinderLoader({ retry }: { retry: () => void }) {
  const [models, setModels] = useState<AIModel[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      controller.abort();
      setError("Loading took too long. Please try again.");
    }, 45000);
    loadModels(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setModels(data);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError(
            "Could not load the catalog. Check /api/models and try again.",
          );
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  if (error)
    return (
      <div className={panel} role="alert">
        {error}
        <button className="ml-3 text-indigo-300" onClick={retry}>
          Retry
        </button>
      </div>
    );
  if (!models)
    return (
      <div className={panel} role="status">
        Loading model catalog…
      </div>
    );
  if (!models.length)
    return <div className={panel}>No models in the catalog.</div>;

  return <Dashboard models={models} />;
}

const tasks = {
  General: "MMLU",
  Coding: "HumanEval",
  Mathematics: "GSM8K",
  Research: "GPQA",
  Writing: "MMLU",
};
const weights = { Balanced: 0.5, Performance: 0.8, Affordability: 0.2 };
const features = ["Vision", "Multilingual", "Tool calling"];
const initial = {
  task: "General" as keyof typeof tasks,
  priority: "Balanced" as keyof typeof weights,
  input: "1000000",
  output: "200000",
  budget: "10",
  context: "0",
  required: [] as string[],
};
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
function recommend(models: AIModel[], q: typeof initial) {
  const test = key(tasks[q.task]);
  const eligible = models.flatMap((m) => {
    if (
      m.status?.toUpperCase() !== "ACTIVE" ||
      (m.contextWindow ?? 0) < Number(q.context)
    )
      return [];
    const caps = new Set(
      (m.capabilities ?? []).flatMap((c) => [
        key(c.capability.slug),
        key(c.capability.name),
      ]),
    );
    const mods = m.modalities ?? [];
    const supports = (kind: string, dir: string) =>
      mods.some((x) => x.direction === dir && key(x.modality.name) === kind);
    if (mods.length && !supports("text", "OUTPUT")) return [];
    if (supports("image", "INPUT")) caps.add("vision");
    if (q.required.some((f) => !caps.has(key(f)))) return [];
    const result = Array.from(latest(m)).find(([slug]) => key(slug) === test);
    if (!result) return [];
    const options = (m.providers ?? [])
      .flatMap((p) => {
        if (!p.isAvailable || !p.provider?.isActive || p.currency !== "USD")
          return [];
        const rates = [p.inputPricePerMillion, p.outputPricePerMillion];
        if (
          rates.some(
            (r) =>
              r == null || !String(r).trim() || !Number.isFinite(+r) || +r < 0,
          )
        )
          return [];
        const cost =
          (Number(rates[0]) * Number(q.input) +
            Number(rates[1]) * Number(q.output)) /
          1e6;
        return Number.isFinite(cost)
          ? [{ provider: p.provider.name, cost }]
          : [];
      })
      .sort((a, b) => a.cost - b.cost);
    const offer = options[0];
    if (!offer || (q.budget !== "" && offer.cost > Number(q.budget) + 1e-10))
      return [];
    return [{ m, score: result[1], ...offer }];
  });
  const w = weights[q.priority];
  return eligible
    .map((r) => {
      const n = Math.max(1, eligible.length - 1);
      const perf = 1 - eligible.filter((x) => x.score > r.score).length / n;
      const price = 1 - eligible.filter((x) => x.cost < r.cost).length / n;
      return { ...r, fit: Math.round(100 * (w * perf + (1 - w) * price)) };
    })
    .sort(
      (a, b) =>
        b.fit - a.fit ||
        a.cost - b.cost ||
        b.score - a.score ||
        a.m.name.localeCompare(b.m.name),
    );
}
function Dashboard({ models }: { models: AIModel[] }) {
  const [q, set] = useState(initial);
  const valid =
    [q.input, q.output].every(
      (x) => x !== "" && Number.isSafeInteger(+x) && +x >= 0 && +x <= 1e12,
    ) &&
    +q.input + +q.output > 0 &&
    (q.budget === "" || (Number.isFinite(+q.budget) && +q.budget >= 0));
  const matches = valid ? recommend(models, q) : [];
  const test = tasks[q.task];
  const w = weights[q.priority] * 100;
  return (
    <div className="mx-auto max-w-7xl space-y-6 text-slate-100">
      <header className="rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-[#111b35] to-[#291946] p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
          OneAtlas · Model finder
        </p>
        <h1 className="mt-3 text-3xl font-bold">Find your AI model</h1>
        <p className="mt-2 text-sm text-slate-300">
          Compare monthly costs and benchmark results across {models.length}{" "}
          demo models. Estimates use illustrative prices.
        </p>
      </header>
      <div className="grid items-start gap-5 xl:grid-cols-[340px_1fr]">
        <section className={panel + " space-y-5 text-sm"}>
          <div className="flex justify-between">
            <h2 className="text-lg font-semibold">Your requirements</h2>
            <button className="text-indigo-300" onClick={() => set(initial)}>
              Reset
            </button>
          </div>
          <label className="block">
            Use case
            <select
              className={field}
              value={q.task}
              onChange={(e) =>
                set({ ...q, task: e.target.value as keyof typeof tasks })
              }
            >
              {Object.keys(tasks).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="block">
            Priority
            <select
              className={field}
              value={q.priority}
              onChange={(e) =>
                set({ ...q, priority: e.target.value as keyof typeof weights })
              }
            >
              {Object.keys(weights).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          {(["budget", "input", "output"] as const).map((k) => (
            <label key={k} className="block">
              {
                {
                  budget: "Monthly budget in USD (blank for no limit)",
                  input: "Monthly input tokens",
                  output: "Monthly output tokens",
                }[k]
              }
              <input
                type="number"
                min="0"
                step={k === "budget" ? "any" : 1}
                className={field}
                value={q[k]}
                onChange={(e) => set({ ...q, [k]: e.target.value })}
              />
            </label>
          ))}
          <label className="block">
            Minimum context
            <select
              className={field}
              value={q.context}
              onChange={(e) => set({ ...q, context: e.target.value })}
            >
              {[0, 8192, 32000, 128000, 1000000].map((n) => (
                <option key={n} value={n}>
                  {n ? n.toLocaleString("en-US") + " tokens" : "Any size"}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>Required capabilities</legend>
            {features.map((f) => (
              <label key={f} className="mt-3 flex items-center gap-2">
                <input
                  className="accent-indigo-500"
                  type="checkbox"
                  checked={q.required.includes(f)}
                  onChange={(e) =>
                    set({
                      ...q,
                      required: e.target.checked
                        ? [...q.required, f]
                        : q.required.filter((x) => x !== f),
                    })
                  }
                />
                {f}
              </label>
            ))}
          </fieldset>
        </section>
        <section className="min-w-0 space-y-4">
          <h2 aria-live="polite" className="text-xl font-semibold">
            {valid ? matches.length + " eligible models" : "Check your usage"}
          </h2>
          <p className="text-sm leading-6 text-slate-400">
            {test} rank counts for {w}% and monthly cost rank for {100 - w}%.
            Scores are relative to eligible models. A single match scores 100 by
            default.{" "}
            {q.task === "Writing" &&
              "MMLU measures general knowledge, so it is only a rough proxy for writing."}
          </p>
          {!valid ? (
            <p role="alert">
              Use nonnegative amounts and whole token counts up to one trillion.
              At least one token is required.
            </p>
          ) : !matches.length ? (
            <p className={panel}>
              No match with a {test} score and complete USD pricing. Try a
              larger budget or fewer requirements.
            </p>
          ) : (
            <>
              {matches
                .slice(0, 3)
                .map(({ m, provider, fit, cost, score }, i) => (
                  <article
                    key={m.id}
                    className={
                      panel + (i === 0 ? " ring-1 ring-indigo-400/60" : "")
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs uppercase tracking-widest text-indigo-300">
                        {i === 0 ? "Top match" : "Alternative " + i}
                      </span>
                      <strong className="text-emerald-300">{fit}/100</strong>
                    </div>
                    <h3 className="mt-2 text-xl font-semibold">{m.name}</h3>
                    <div className="my-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                        style={{ width: fit + "%" }}
                      />
                    </div>
                    <p className="text-sm leading-6 text-slate-300">
                      {test} score of {score} ·{" "}
                      {m.contextWindow?.toLocaleString("en-US") ?? "Unknown"}{" "}
                      context · {provider} has the lowest listed cost for this
                      usage.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-between gap-2">
                      <strong>
                        $
                        {cost.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 6,
                        })}{" "}
                        / month
                      </strong>
                      <a
                        className="text-sm text-indigo-300 hover:underline"
                        href={"/models/" + encodeURIComponent(m.slug)}
                      >
                        Model details →
                      </a>
                    </div>
                  </article>
                ))}
              {matches.length > 1 && (
                <div className={panel + " overflow-x-auto"}>
                  <h3 className="mb-4 font-semibold">Compare top matches</h3>
                  <table className="w-full whitespace-nowrap text-left text-sm">
                    <thead>
                      <tr>
                        {["Model", test, "USD / month", "Context"].map((t) => (
                          <th key={t} className="pr-5 pb-3 text-slate-400">
                            {t}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {matches.slice(0, 3).map((r) => (
                        <tr key={r.m.id} className="border-t border-white/10">
                          {[
                            r.m.name,
                            r.score,
                            +r.cost.toFixed(6),
                            r.m.contextWindow ?? "—",
                          ].map((v, i) => (
                            <td key={i} className="py-3 pr-5">
                              {v}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
