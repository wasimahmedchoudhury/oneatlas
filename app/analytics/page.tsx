"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  ChartColumn,
  Download,
  Layers,
  Trophy,
  Coins,
  ScanLine,
} from "lucide-react";
import {
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AIModel, ApiResponse } from "../../lib/types";

const colors = [
  "#818cf8",
  "#22d3ee",
  "#c084fc",
  "#34d399",
  "#fbbf24",
  "#f472b6",
  "#60a5fa",
  "#fb923c",
];
const panel =
  "min-w-0 rounded-2xl border border-white/10 bg-[#101521] p-4 sm:p-6";
const field =
  "mt-2 block w-full rounded-xl border border-white/10 bg-[#0d1320] px-3 py-2 text-white focus:ring-2 focus:ring-indigo-400";
const tip = {
  backgroundColor: "#101827",
  border: "1px solid #475569",
  borderRadius: 12,
  color: "#fff",
};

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

// Choose a single provider for both rates, using the lowest input price.
function pricing(model: AIModel) {
  const offers = (model.providers ?? []).flatMap((p) => {
    if (
      !p.isAvailable ||
      !p.provider?.isActive ||
      p.currency !== "USD" ||
      p.inputPricePerMillion == null ||
      p.outputPricePerMillion == null
    )
      return [];
    if (
      !String(p.inputPricePerMillion).trim() ||
      !String(p.outputPricePerMillion).trim()
    )
      return [];
    const input = Number(p.inputPricePerMillion);
    const output = Number(p.outputPricePerMillion);
    if (![input, output].every((n) => Number.isFinite(n) && n >= 0)) return [];
    return [{ input, output, provider: p.provider.name }];
  });
  return offers.sort((a, b) => a.input - b.input || a.output - b.output)[0];
}

function Panel({
  title,
  note,
  empty,
  children,
}: {
  title: string;
  note: string;
  empty: boolean;
  children: ReactNode;
}) {
  return (
    <section className={panel}>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mb-5 mt-1 text-sm leading-6 text-slate-400">{note}</p>
      {empty ? (
        <p className="py-10 text-center text-slate-400">No matching data.</p>
      ) : (
        children
      )}
    </section>
  );
}

type Row = { name: string; value: number; second?: number };

function Bars({
  rows,
  label,
  second,
}: {
  rows: Row[];
  label: string;
  second?: string;
}) {
  const high = Math.max(0, ...rows.flatMap((r) => [r.value, r.second ?? 0]));
  const low = Math.min(0, ...rows.map((r) => r.value));
  return (
    <div className="space-y-4">
      {rows.map((r, i) => (
        <div key={i}>
          <div className="flex items-start justify-between gap-2 text-sm">
            <span className="break-words">
              <span className="mr-3 font-mono text-xs text-slate-400">
                {String(i + 1).padStart(2, "0")}
              </span>
              {r.name}
            </span>
            {!second && (
              <strong className="tabular-nums text-indigo-200">
                {r.value.toLocaleString("en-US", { maximumFractionDigits: 6 })}
              </strong>
            )}
          </div>
          {[r.value, r.second].map((v, j) =>
            v === undefined ? null : (
              <div key={j} className="mt-2 flex items-center gap-2">
                {second && (
                  <span className="w-12 text-xs text-slate-400">
                    {j ? "Output" : "Input"}
                  </span>
                )}
                <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="absolute h-full rounded-full transition-all"
                    style={{
                      left:
                        (100 * (Math.min(v, 0) - low)) / (high - low || 1) +
                        "%",
                      width: (100 * Math.abs(v)) / (high - low || 1) + "%",
                      background: j
                        ? "linear-gradient(90deg,#a78bfa,#e879f9)"
                        : label === "Tokens"
                          ? "linear-gradient(90deg,#0891b2,#2dd4bf)"
                          : "linear-gradient(90deg,#6366f1,#60a5fa)",
                    }}
                  />
                </div>
                {second && (
                  <span className="min-w-16 text-right text-xs tabular-nums">
                    ${v}
                  </span>
                )}
              </div>
            ),
          )}
        </div>
      ))}
    </div>
  );
}
export default function AnalyticsPage() {
  const [attempt, setAttempt] = useState(0);
  return (
    <AnalyticsLoader key={attempt} retry={() => setAttempt((n) => n + 1)} />
  );
}

function AnalyticsLoader({ retry }: { retry: () => void }) {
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
        Loading model analytics…
      </div>
    );
  if (!models.length)
    return <div className={panel}>No models in the catalog.</div>;

  return <Dashboard models={models} />;
}

function Dashboard({ models }: { models: AIModel[] }) {
  const [lab, setLab] = useState("");
  const [metric, setMetric] = useState("");
  const [limit, setLimit] = useState(5);

  const labs = Array.from(
    new Set(models.map((m) => m.lab?.name ?? "Unassigned")),
  ).sort();
  const distribution = labs.map((name, i) => ({
    name,
    fill: colors[i % colors.length],
    value: models.filter((m) => (m.lab?.name ?? "Unassigned") === name).length,
  }));
  const metrics = Array.from(
    new Map(
      models.flatMap((m) =>
        (m.benchmarkResults ?? [])
          .filter((r) => r.benchmark)
          .map((r) => [r.benchmark.slug, r.benchmark] as const),
      ),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));
  const selected =
    metrics.find((b) => b.slug === metric) ??
    metrics.find((b) => b.slug === "mmlu") ??
    metrics[0];
  const visible = models.filter(
    (m) => !lab || (m.lab?.name ?? "Unassigned") === lab,
  );
  const entries = visible.map((m) => ({
    model: m,
    scores: latest(m),
    offer: pricing(m),
  }));
  const ranked = entries
    .flatMap((e) => {
      const value = e.scores.get(selected?.slug ?? "");
      return value === undefined ? [] : [{ name: e.model.name, value }];
    })
    .sort((a, b) =>
      selected?.higherIsBetter ? b.value - a.value : a.value - b.value,
    );
  const contexts = visible
    .flatMap((m) =>
      m.contextWindow == null ? [] : [{ name: m.name, value: m.contextWindow }],
    )
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
  const prices = entries
    .flatMap(({ model, offer }) =>
      offer
        ? [
            {
              name: model.name + " · " + offer.provider,
              value: offer.input,
              second: offer.output,
            },
          ]
        : [],
    )
    .sort((a, b) => a.value - b.value)
    .slice(0, limit);
  const points = entries.flatMap(({ model, offer, scores }) => {
    const score = scores.get(selected?.slug ?? "");
    return offer && score !== undefined
      ? [{ name: model.name, input: offer.input, score }]
      : [];
  });
  const coverage = metrics.map((b) => ({
    name: b.name,
    value: entries.filter((e) => e.scores.has(b.slug)).length,
  }));
  const title = selected?.name ?? "Benchmark";

  const stats = [
    {
      name: "Models",
      value: visible.length,
      detail: lab || labs.length + " labs",
      icon: Layers,
      color: "#a5b4fc",
    },
    {
      name: title + " leader",
      value: ranked[0]?.value ?? "—",
      detail: ranked[0]?.name ?? "No results",
      icon: Trophy,
      color: "#fbbf24",
    },
    {
      name: "Lowest input",
      value: prices.length ? "$" + prices[0].value : "—",
      detail: "USD per 1M tokens",
      icon: Coins,
      color: "#34d399",
    },
    {
      name: "Max context",
      value: contexts[0]?.value.toLocaleString("en-US") ?? "—",
      detail: contexts[0]?.name ?? "Unavailable",
      icon: ScanLine,
      color: "#22d3ee",
    },
  ];
  function download() {
    const rows = [
      [
        "Model",
        "Lab",
        title + " (demo)",
        "Context tokens",
        "Provider",
        "Input USD / 1M",
        "Output USD / 1M",
      ],
      ...entries.map(({ model, offer, scores }) => [
        model.name,
        model.lab?.name,
        scores.get(selected?.slug ?? ""),
        model.contextWindow,
        offer?.provider,
        offer?.input,
        offer?.output,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((v) => {
            const safe =
              typeof v === "string" && /^\s*[=+@-]/.test(v)
                ? "'" + v
                : String(v ?? "");
            return '"' + safe.replace(/"/g, '""') + '"';
          })
          .join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "oneatlas-demo.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="mx-auto max-w-7xl space-y-5 text-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-300">
            <ChartColumn size={16} /> OneAtlas Intelligence
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Model analytics
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Compare performance, cost and context using demo data.
          </p>
        </div>
        <button
          type="button"
          onClick={download}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold hover:bg-indigo-500"
        >
          <Download size={16} /> Export CSV
        </button>
      </header>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ name, value, detail, color, icon: Icon }) => (
          <div
            key={name}
            className="min-w-0 rounded-2xl border border-white/10 bg-[#101521] p-4"
            style={{
              backgroundImage:
                "radial-gradient(circle at top right," +
                color +
                "17,transparent 70%)",
            }}
          >
            <div className="flex items-center justify-between gap-1 text-xs font-medium text-slate-300">
              {name}
              <Icon className="shrink-0" size={17} color={color} />
            </div>
            <div className="my-2 break-words text-xl font-semibold tracking-tight tabular-nums xl:text-2xl">
              {value}
            </div>
            <div className="truncate text-xs" title={detail} style={{ color }}>
              {detail}
            </div>
          </div>
        ))}
      </div>
      <div className="grid items-end gap-3 text-sm text-slate-300 sm:grid-cols-[1fr_1fr_1fr_auto]">
        <label>
          AI lab
          <select
            className={field}
            value={lab}
            onChange={(e) => setLab(e.target.value)}
          >
            <option value="">All labs</option>
            {labs.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          Benchmark
          <select
            className={field}
            disabled={!selected}
            value={selected?.slug ?? ""}
            onChange={(e) => setMetric(e.target.value)}
          >
            {metrics.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Ranked rows
          <select
            className={field}
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
          >
            {[5, 8, 10].map((n) => (
              <option key={n} value={n}>
                Top {n}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="rounded-lg border border-indigo-400/30 px-4 py-2 text-sm text-indigo-200 hover:bg-indigo-500/10"
          onClick={() => {
            setLab("");
            setMetric("");
            setLimit(5);
          }}
        >
          Reset filters
        </button>
      </div>
      <div className="grid min-w-0 gap-5 xl:grid-cols-2">
        <Panel
          title={title + " leaderboard"}
          note={`${ranked.length} of ${visible.length} models scored. ${selected?.higherIsBetter ? "Higher" : "Lower"} scores rank first.`}
          empty={!ranked.length}
        >
          <Bars rows={ranked.slice(0, limit)} label={title + " score"} />
        </Panel>
        <Panel
          title="Models by lab"
          note="Select a lab to filter the dashboard. Select again to clear."
          empty={!distribution.length}
        >
          <div className="relative">
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <strong className="text-2xl">{models.length}</strong>
              <span className="text-xs text-slate-400">All models</span>
            </div>
            <ResponsiveContainer width="100%" height={170}>
              <PieChart>
                <Pie
                  data={distribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={78}
                  paddingAngle={2}
                  stroke="none"
                />
                <Tooltip contentStyle={tip} itemStyle={{ color: "#fff" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {distribution.map((d) => (
              <button
                key={d.name}
                aria-pressed={lab === d.name}
                onClick={() => setLab(lab === d.name ? "" : d.name)}
                className={
                  "flex items-center gap-2 rounded-lg p-1 text-sm hover:bg-white/10 " +
                  (lab === d.name ? "bg-indigo-500/20" : "")
                }
              >
                <span
                  className="size-3 rounded-full"
                  style={{ backgroundColor: d.fill }}
                />
                {d.name}
                <strong className="ml-auto">{d.value}</strong>
              </button>
            ))}
          </div>
        </Panel>
        <Panel
          title="Benchmark coverage"
          note="Number of distinct models with results for each test. Scores from different tests are not averaged."
          empty={!coverage.length}
        >
          <Bars rows={coverage} label="Models tested" />
        </Panel>
        <Panel
          title="Largest context windows"
          note="Maximum context size in tokens."
          empty={!contexts.length}
        >
          <Bars rows={contexts} label="Tokens" />
        </Panel>
        <Panel
          title="Input and output pricing"
          note="USD per million tokens. Lowest input price per model, with output from the same provider. Complete rates only."
          empty={!prices.length}
        >
          <Bars rows={prices} label="Input $" second="Output $" />
        </Panel>
        <Panel
          title={"Input price vs " + title}
          note="Horizontal axis shows USD per million input tokens. Vertical axis shows the selected benchmark score."
          empty={!points.length}
        >
          <ResponsiveContainer width="100%" height={310}>
            <ScatterChart margin={{ right: 20, top: 12 }}>
              <CartesianGrid stroke="#263246" />
              <XAxis
                type="number"
                dataKey="input"
                name="Input USD / 1M"
                stroke="#94a3b8"
                fontSize={11}
                tickFormatter={(v) => "$" + v}
              />
              <YAxis
                type="number"
                dataKey="score"
                name={title}
                width={42}
                fontSize={11}
                stroke="#94a3b8"
              />

              <Tooltip
                cursor={{ strokeDasharray: "4 4" }}
                content={({ active, payload }) => {
                  const point = payload?.[0]?.payload as
                    (typeof points)[number] | undefined;
                  if (!active || !point) return null;
                  return (
                    <div style={tip} className="p-3 text-sm">
                      <strong>{point.name}</strong>
                      <p>Input: ${point.input} / 1M</p>
                      <p>
                        {title}: {point.score}
                      </p>
                    </div>
                  );
                }}
              />
              <Scatter data={points} fill="#22d3ee" />
            </ScatterChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </div>
  );
}
