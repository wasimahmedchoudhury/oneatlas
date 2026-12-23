"use client";

import {
  Suspense,
  useEffect,
  useState,
} from "react";

import { useSearchParams } from "next/navigation";

import {
  GitCompareArrows,
  Plus,
  X,
  Check,
  Minus,
} from "lucide-react";

import {
  getModels,
  compareModels,
} from "@/lib/client-api";

import type { AIModel } from "@/lib/types";

function price(
  model: AIModel,
  field: "inputPricePerMillion" | "outputPricePerMillion"
) {
  const prices = model.providers
    .filter(
      (item) =>
        item.isAvailable &&
        item.currency === "USD" &&
        item[field] !== null
    )
    .map((item) => Number(item[field]));

  return prices.length
    ? `$${Math.min(...prices)}`
    : "N/A";
}

function CompareContent() {
  const searchParams = useSearchParams();
  const initialModel = searchParams.get("model");

  const [models, setModels] = useState<AIModel[]>([]);

  const [selected, setSelected] = useState<string[]>(
    initialModel ? Array.from(new Set(initialModel.split(",").filter(Boolean))).slice(0, 4) : []
  );

  const [results, setResults] = useState<AIModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadModels() {
      try {
        const response = await getModels(
          "limit=100&sort=name"
        );

        if (!cancelled) {
          setModels(response.data);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load models.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadModels();

    return () => {
      cancelled = true;
    };
  }, []);

  function addModel(slug: string) {
    if (
      !slug ||
      selected.includes(slug) ||
      selected.length >= 4
    ) {
      return;
    }

    setSelected([...selected, slug]);
    setResults([]);
    setError("");
  }

  function removeModel(slug: string) {
    setSelected(
      selected.filter((item) => item !== slug)
    );

    setResults([]);
    setError("");
  }

  async function handleCompare() {
    if (selected.length < 2) return;

    try {
      setComparing(true);
      setError("");

      const response = await compareModels(selected);

      setResults(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Comparison failed"
      );
    } finally {
      setComparing(false);
    }
  }

  const capabilities = [
    ...new Set(
      results.flatMap((model) =>
        model.capabilities.map(
          (item) => item.capability.name
        )
      )
    ),
  ];

  const benchmarks = [
    ...new Set(
      results.flatMap((model) =>
        model.benchmarkResults.map(
          (item) => item.benchmark.name
        )
      )
    ),
  ];

  const specifications = [
    {
      label: "AI Lab",
      value: (model: AIModel) =>
        model.lab?.name ?? "N/A",
    },
    {
      label: "Model Type",
      value: (model: AIModel) => model.modelType,
    },
    {
      label: "Context Window",
      value: (model: AIModel) =>
        model.contextWindow?.toLocaleString() ?? "N/A",
    },
    {
      label: "Max Output Tokens",
      value: (model: AIModel) =>
        model.maxOutputTokens?.toLocaleString() ?? "N/A",
    },
    {
      label: "Minimum Input / 1M",
      value: (model: AIModel) =>
        price(model, "inputPricePerMillion"),
    },
    {
      label: "Minimum Output / 1M",
      value: (model: AIModel) =>
        price(model, "outputPricePerMillion"),
    },
    {
      label: "Open Weights",
      value: (model: AIModel) =>
        model.openWeights ? "Yes" : "No",
    },
    {
      label: "Available Providers",
      value: (model: AIModel) =>
        String(model.providers.length),
    },
  ];

  return (
    <div className="fade-up space-y-7">

      <section className="hero-panel rounded-2xl p-5">

        <GitCompareArrows
          size={35}
          className="mb-2 text-indigo-400"
        />

        <h1 className="text-3xl font-bold sm:text-3xl">
          Compare AI Models
        </h1>

        <p className="mt-3 text-slate-400">
          Select two to four models to compare their
          specifications, pricing and performance.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#101520] p-6">

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Select Models
          </h2>

          <span className="text-sm text-indigo-400">
            {selected.length}/4 selected
          </span>
        </div>

        {loading ? (
          <div className="skeleton h-14" />
        ) : (
          <div className="relative">
            <Plus
              size={20}
              className="pointer-events-none absolute left-4 top-4 text-indigo-400"
            />

            <select
              aria-label="Add model"
              value=""
              disabled={
                selected.length >= 4 || comparing
              }
              onChange={(event) =>
                addModel(event.target.value)
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-900 py-4 pl-12 pr-4 text-sm"
            >
              <option value="">Add an AI model</option>

              {models
                .filter(
                  (model) => !selected.includes(model.slug)
                )
                .map((model) => (
                  <option
                    key={model.id}
                    value={model.slug}
                  >
                    {model.name} — {model.lab?.name}
                  </option>
                ))}
            </select>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-3">

          {selected.map((slug) => {
            const model = models.find(
              (item) => item.slug === slug
            );

            return (
              <div
                key={slug}
                className="flex items-center gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-300"
              >
                {model?.name ?? slug}

                <button
                  disabled={comparing}
                  onClick={() => removeModel(slug)}
                  aria-label={`Remove ${model?.name ?? slug}`}
                >
                  <X size={16} />
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap gap-4">

          <button
            disabled={selected.length < 2 || comparing}
            onClick={handleCompare}
            className="atlas-button flex items-center gap-2 rounded-xl px-6 py-3 font-medium"
          >
            <GitCompareArrows size={18} />

            {comparing ? "Comparing..." : "Compare Models"}
          </button>

          <button
            disabled={comparing}
            onClick={() => {
              setSelected([]);
              setResults([]);
              setError("");
            }}
            className="rounded-xl border border-slate-700 px-5 py-3 text-sm hover:bg-slate-800"
          >
            Clear Selection
          </button>
        </div>

        {error && (
          <p className="mt-5 text-sm text-red-400">
            {error}
          </p>
        )}
      </section>

      {results.length > 0 && (
        <section className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#101520]">

          <table className="w-full min-w-[650px] text-left">

            <thead className="bg-indigo-500/10">

              <tr>
                <th className="p-5 text-slate-300">
                  Specifications
                </th>

                {results.map((model) => (
                  <th
                    key={model.id}
                    className="min-w-44 p-5 text-indigo-300"
                  >
                    {model.name}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>

              {specifications.map((row) => (
                <tr
                  key={row.label}
                  className="border-t border-slate-800"
                >
                  <th className="p-5 text-sm font-medium text-slate-400">
                    {row.label}
                  </th>

                  {results.map((model) => (
                    <td key={model.id} className="p-5 text-sm">
                      {row.value(model)}
                    </td>
                  ))}
                </tr>
              ))}

              <tr className="border-t border-slate-800 bg-slate-800/50">
                <th
                  colSpan={results.length + 1}
                  className="p-5 text-indigo-300"
                >
                  Capabilities
                </th>
              </tr>

              {capabilities.map((capability) => (
                <tr
                  key={capability}
                  className="border-t border-slate-800"
                >
                  <th className="p-5 text-sm font-medium text-slate-400">
                    {capability}
                  </th>

                  {results.map((model) => (
                    <td key={model.id} className="p-5">
                      {model.capabilities.some(
                        (item) =>
                          item.capability.name === capability
                      ) ? (
                        <Check
                          size={20}
                          aria-label="Supported"
                          className="text-emerald-400"
                        />
                      ) : (
                        <Minus
                          size={20}
                          aria-label="Not listed"
                          className="text-slate-500"
                        />
                      )}
                    </td>
                  ))}
                </tr>
              ))}

              <tr className="border-t border-slate-800 bg-slate-800/50">
                <th
                  colSpan={results.length + 1}
                  className="p-5 text-indigo-300"
                >
                  Benchmark Scores
                </th>
              </tr>

              {benchmarks.map((benchmark) => (
                <tr
                  key={benchmark}
                  className="border-t border-slate-800"
                >
                  <th className="p-5 text-sm font-medium text-slate-400">
                    {benchmark}
                  </th>

                  {results.map((model) => {
                    const result =
                      model.benchmarkResults.find(
                        (item) =>
                          item.benchmark.name === benchmark
                      );

                    return (
                      <td
                        key={model.id}
                        className="p-5 font-medium text-indigo-300"
                      >
                        {result
                          ? `${result.score}${result.scoreUnit ?? ""}`
                          : "N/A"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          <p className="border-t border-slate-800 p-5 text-xs text-slate-500">
            Demo pricing and benchmark scores. Minimum prices
            may come from different providers.
          </p>
        </section>
      )}
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="skeleton h-72" />}>
      <CompareContent />
    </Suspense>
  );
}