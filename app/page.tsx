"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LabMark } from "@/components/catalog-results";

import {
  ArrowRight,
  ArrowUpRight,
  Layers3,
  FlaskConical,
  Server,
  Trophy,
  GitCompareArrows,
  Orbit,
  RefreshCw,
  AlertCircle,
  Sparkles,
} from "lucide-react";

import {
  getModels,
  getLabs,
  getProviders,
  getBenchmarks,
  getRankings,
} from "@/lib/client-api";

import type { AIModel, Benchmark } from "@/lib/types";

interface Ranking {
  rank: number;
  modelId: string;
  name: string;
  slug: string;
  labName: string | null;
  score: number;
  scoreUnit: string;
}

interface DashboardData {
  models: AIModel[];
  modelCount: number;
  labCount: number;
  providerCount: number;
  benchmarks: Benchmark[];
}



function formatContext(value: number | null) {
  if (value === null) return "—";

  return Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function minimumPrice(model: AIModel) {
  const prices = model.providers
    .filter(
      (provider) =>
        provider.isAvailable &&
        provider.currency === "USD" &&
        provider.inputPricePerMillion !== null
    )
    .map((provider) =>
      Number(provider.inputPricePerMillion)
    );

  if (!prices.length) return "—";

  return `$${Math.min(...prices).toLocaleString("en-US", {
    maximumFractionDigits: 6,
  })}`;
}

export default function HomePage() {


  const [data, setData] = useState<DashboardData | null>(
    null
  );

  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [benchmark, setBenchmark] = useState("mmlu");

  const [loading, setLoading] = useState(true);
  const [rankingLoading, setRankingLoading] =
    useState(true);

  const [error, setError] = useState("");
  const [rankingError, setRankingError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [models, labs, providers, benchmarks] =
          await Promise.all([
            getModels("limit=6&sort=newest"),
            getLabs(),
            getProviders(),
            getBenchmarks(),
          ]);

        if (cancelled) return;

        setData({
          models: models.data,
          modelCount:
            models.meta?.total ?? models.data.length,
          labCount: labs.data.length,
          providerCount: providers.data.length,
          benchmarks: benchmarks.data,
        });
      } catch {
        if (!cancelled) {
          setError("Unable to load the model catalog.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  useEffect(() => {
    let cancelled = false;

    async function loadRankings() {
      setRankingLoading(true);
      setRankingError("");

      try {
        const response = await getRankings<Ranking[]>(
          `benchmark=${encodeURIComponent(benchmark)}&limit=6`
        );

        if (!cancelled) {
          setRankings(response.data);
        }
      } catch {
        if (!cancelled) {
          setRankingError("Unable to load rankings.");
        }
      } finally {
        if (!cancelled) setRankingLoading(false);
      }
    }

    loadRankings();

    return () => {
      cancelled = true;
    };
  }, [benchmark, retry]);

  const statistics = [
    {
      name: "AI Models",
      value: data?.modelCount,
      icon: Layers3,
      color: "bg-indigo-500/15 text-indigo-400",
      href: "/models",
    },
    {
      name: "AI Labs",
      value: data?.labCount,
      icon: FlaskConical,
      color: "bg-violet-500/15 text-violet-400",
      href: "/labs",
    },
    {
      name: "Providers",
      value: data?.providerCount,
      icon: Server,
      color: "bg-cyan-500/15 text-cyan-400",
      href: "/providers",
    },
    {
      name: "Benchmarks",
      value: data?.benchmarks.length,
      icon: Trophy,
      color: "bg-amber-500/15 text-amber-400",
      href: "/rankings",
    },
  ];

  return (
    <div className="fade-up space-y-7">

      {/* Hero */}

      <section className="hero-panel rounded-2xl p-6 sm:p-7">

        <div className="pointer-events-none absolute -right-10 top-1/2 hidden -translate-y-1/2 xl:block">
          <Orbit
            size={330}
            strokeWidth={0.45}
            className="text-violet-400/20"
          />
        </div>

        <div className="relative max-w-2xl">

          <div className="mb-5 flex items-center gap-2 text-sm font-medium text-indigo-300">
            <Sparkles size={17} />
            OneAtlas Intelligence
          </div>

          <h1 className="text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl">
            Explore the
            <span className="gradient-text ml-2 inline-block">
              AI model catalog
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
            Compare capabilities, context windows,
            benchmark performance and API pricing
            across AI providers.
          </p>

          

          <div className="mt-5 flex flex-wrap gap-5 text-sm">
            <Link
              href="/models"
              className="flex items-center gap-2 text-indigo-300 hover:text-white"
            >
              Explore all models
              <ArrowRight size={15} />
            </Link>

            <Link
              href="/compare"
              className="flex items-center gap-2 text-slate-300 hover:text-white"
            >
              <GitCompareArrows size={17} />
              Compare models
            </Link>
          </div>
        </div>
      </section>

      {/* Error handling */}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-500/20 bg-red-500/10 p-5"
        >
          <div className="flex items-center gap-2 text-red-300">
            <AlertCircle size={18} />
            {error}
          </div>

          <button
            onClick={() => setRetry((value) => value + 1)}
            className="flex items-center gap-2 text-sm"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}

      <section className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">

        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className="atlas-card group p-4"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`rounded-xl p-3 ${item.color}`}
                >
                  <Icon size={21} />
                </div>

                <ArrowUpRight
                  size={17}
                  className="text-slate-600 group-hover:text-indigo-400"
                />
              </div>

              {loading ? (
                <div className="skeleton mt-5 h-9 w-16" />
              ) : (
                <p className="mt-2 text-2xl font-semibold tracking-tight">
                  {item.value ?? "—"}
                </p>
              )}

              <p className="mt-2 text-sm text-slate-400">
                {item.name}
              </p>
            </Link>
          );
        })}
      </section>

      {/* Models and rankings */}

      <section className="grid gap-5 xl:grid-cols-5">

        {/* Model catalog */}

        <div className="overflow-hidden rounded-2xl border border-[#202838] bg-[#101520] xl:col-span-3">

          <div className="flex items-center justify-between gap-3 border-b border-slate-800 p-5 sm:p-6">

            <div>
              <h2 className="text-lg font-semibold">
                Latest models
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Sorted by demo release date
              </p>
            </div>

            <Link
              href="/models"
              className="flex items-center gap-1 text-sm text-indigo-400 hover:text-indigo-300"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4 p-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="skeleton h-14"
                />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[410px] text-left">

                <thead>
                  <tr className="border-b border-slate-800 text-xs text-slate-500">
                    <th className="px-5 py-4 font-medium">
                      Model
                    </th>
                    <th className="px-3 py-4 font-medium">
                      Context
                    </th>
                    <th className="px-5 py-4 text-right font-medium">
                      Input / 1M
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {data?.models.map((model) => (
                    <tr
                      key={model.id}
                      className="border-b border-slate-800/70 last:border-0 hover:bg-white/[0.025]"
                    >
                      <td className="px-5 py-4">

                        <Link
                          href={`/models/${model.slug}`}
                          className="flex items-center gap-3"
                        >
                          <LabMark model={model} />

                          <div>
                            <p className="text-sm font-medium text-slate-100 hover:text-indigo-300">
                              {model.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {model.lab?.name}
                            </p>
                          </div>
                        </Link>
                      </td>

                      <td className="px-3 py-4 text-sm text-slate-400">
                        {formatContext(model.contextWindow)}
                      </td>

                      <td className="px-5 py-4 text-right text-sm font-medium text-slate-200">
                        {minimumPrice(model)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {!data?.models.length && !error && (
                <p className="p-8 text-center text-slate-500">
                  No models available.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Rankings */}

        <div className="rounded-2xl border border-[#202838] bg-[#101520] xl:col-span-2">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5 sm:p-6">

            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Trophy size={19} className="text-amber-400" />
                Leaderboard
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Illustrative benchmark scores
              </p>
            </div>

            <select
              value={benchmark}
              aria-label="Select benchmark"
              onChange={(event) =>
                setBenchmark(event.target.value)
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300"
            >
              {data?.benchmarks.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-6 p-5 sm:p-6">

            {rankingLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="skeleton h-11" />
              ))
            ) : rankingError ? (
              <p className="text-sm text-red-300">
                {rankingError}
              </p>
            ) : rankings.length ? (
              rankings.map((item) => (
                <Link
                  key={item.modelId}
                  href={`/models/${item.slug}`}
                  className="block"
                >
                  <div className="mb-2 flex items-center gap-3">

                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-medium ${
                        item.rank === 1
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {item.rank}
                    </span>

                    <span className="flex-1 truncate text-sm font-medium text-slate-200 hover:text-indigo-300">
                      {item.name}
                    </span>

                    <span className="text-sm font-semibold text-indigo-300">
                      {Number(item.score).toFixed(1)}
                      {item.scoreUnit}
                    </span>
                  </div>

                  <div className="ml-9 h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, Number(item.score))
                        )}%`,
                      }}
                    />
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-sm text-slate-500">
                No benchmark results available.
              </p>
            )}

            <Link
              href="/rankings"
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 py-3 text-sm text-slate-300 hover:bg-slate-800"
            >
              View full leaderboard
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="flex flex-wrap justify-between gap-3 border-t border-slate-800 py-5 text-xs text-slate-500">
        <span>OneAtlas · AI Model Intelligence</span>

        <span>
          Demo data · Prices and scores are illustrative.
        </span>
      </footer>
    </div>
  );
}