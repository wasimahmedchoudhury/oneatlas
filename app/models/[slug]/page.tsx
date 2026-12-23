"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  Cpu,
  Layers3,
  Server,
  Trophy,
  CheckCircle2,
  GitCompareArrows,
} from "lucide-react";

import { getModel } from "@/lib/client-api";
import type { AIModel } from "@/lib/types";

function ModelDetails() {
  const { slug } = useParams<{ slug: string }>();

  const [model, setModel] = useState<AIModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadModel() {
      try {
        setLoading(true);
        setError("");

        const response = await getModel(slug);

        if (!cancelled) {
          setModel(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load model"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadModel();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-48" />
        <div className="skeleton h-72" />
      </div>
    );
  }

  if (error || !model) {
    return (
      <div className="atlas-card p-10 text-center">
        <p className="text-red-400">
          {error || "Model not found"}
        </p>

        <Link
          href="/models"
          className="mt-5 inline-block text-indigo-400"
        >
          Back to models
        </Link>
      </div>
    );
  }

  const stats = [
    {
      label: "Context Window",
      value: model.contextWindow?.toLocaleString() ?? "N/A",
      icon: Cpu,
    },
    {
      label: "Max Output Tokens",
      value: model.maxOutputTokens?.toLocaleString() ?? "N/A",
      icon: Layers3,
    },
    {
      label: "Providers",
      value: model.providers.length,
      icon: Server,
    },
    {
      label: "Benchmark Results",
      value: model.benchmarkResults.length,
      icon: Trophy,
    },
  ];

  return (
    <div className="fade-up space-y-7">

      <Link
        href="/models"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={17} />
        Back to Models
      </Link>

      <section className="hero-panel rounded-3xl p-7 sm:p-10">

        <div className="flex flex-wrap items-start justify-between gap-6">

          <div>
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/20 text-3xl font-bold text-indigo-300">
              {model.lab?.name.charAt(0) ?? "AI"}
            </div>

            <h1 className="text-3xl font-bold sm:text-4xl">
              {model.name}
            </h1>

            <p className="mt-2 text-indigo-300">
              {model.lab?.name}
            </p>
          </div>

          <Link
            href={`/compare?model=${encodeURIComponent(model.slug)}`}
            className="atlas-button flex items-center gap-2 rounded-xl px-5 py-3 text-sm"
          >
            <GitCompareArrows size={18} />
            Compare Model
          </Link>
        </div>

        <p className="mt-6 max-w-3xl leading-7 text-slate-400">
          {model.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">

          <span className="rounded-lg bg-indigo-500/15 px-3 py-1.5 text-xs text-indigo-300">
            {model.modelType}
          </span>

          <span className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-300">
            {model.status}
          </span>

          {model.openWeights && (
            <span className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-300">
              Open Weights
            </span>
          )}

          {model.releaseDate && (
            <span className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-300">
              Released {new Date(model.releaseDate)
                .toLocaleDateString("en-GB", {
                  timeZone: "UTC",
                })}
            </span>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.label} className="atlas-card p-5">

              <Icon size={22} className="text-indigo-400" />

              <p className="mt-5 text-xl font-bold sm:text-2xl">
                {stat.value}
              </p>

              <p className="mt-2 text-sm text-slate-400">
                {stat.label}
              </p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-5 lg:grid-cols-2">

        <div className="atlas-card p-6">
          <h2 className="mb-5 text-xl font-semibold">
            Capabilities
          </h2>

          <div className="flex flex-wrap gap-3">
            {model.capabilities.map(({ capability }) => (
              <span
                key={capability.id}
                className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm"
              >
                <CheckCircle2
                  size={15}
                  className="text-emerald-400"
                />

                {capability.name}
              </span>
            ))}
          </div>

          {!model.capabilities.length && (
            <p className="text-slate-400">
              No capabilities recorded.
            </p>
          )}
        </div>

        <div className="atlas-card p-6">
          <h2 className="mb-5 text-xl font-semibold">
            Supported Modalities
          </h2>

          {(["INPUT", "OUTPUT"] as const).map((direction) => (
            <div key={direction} className="mb-5">
              <p className="mb-3 text-xs tracking-widest text-slate-500">
                {direction}
              </p>

              <div className="flex flex-wrap gap-2">
                {model.modalities
                  .filter((item) => item.direction === direction)
                  .map(({ modality }) => (
                    <span
                      key={modality.id}
                      className="rounded-lg bg-violet-500/15 px-3 py-2 text-sm text-violet-300"
                    >
                      {modality.name}
                    </span>
                  ))}

                {!model.modalities.some(
                  (item) => item.direction === direction
                ) && (
                  <span className="text-sm text-slate-400">
                    Not specified
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#101520]">

        <div className="border-b border-slate-800 p-6">
          <h2 className="text-xl font-semibold">
            Provider Pricing
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Demo prices per million tokens
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left">

            <thead className="text-sm text-slate-400">
              <tr>
                <th className="p-5">Provider</th>
                <th className="p-5">Input Price</th>
                <th className="p-5">Output Price</th>
              </tr>
            </thead>

            <tbody>
              {model.providers.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-slate-800"
                >
                  <td className="p-5">
                    {item.provider.name}
                  </td>

                  <td className="p-5 text-emerald-400">
                    {item.inputPricePerMillion !== null
                      ? `${item.currency} ${item.inputPricePerMillion}`
                      : "N/A"}
                  </td>

                  <td className="p-5 text-indigo-300">
                    {item.outputPricePerMillion !== null
                      ? `${item.currency} ${item.outputPricePerMillion}`
                      : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#101520] p-6">

        <h2 className="mb-6 text-xl font-semibold">
          Benchmark Performance
        </h2>

        <div className="space-y-6">

          {model.benchmarkResults.map((item) => (
            <div key={item.id}>

              <div className="mb-2 flex justify-between">
                <span>{item.benchmark.name}</span>

                <span className="font-semibold text-indigo-300">
                  {item.score}{item.scoreUnit}
                </span>
              </div>

              {item.scoreUnit === "%" && (
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, Number(item.score))
                      )}%`,
                    }}
                  />
                </div>
              )}
            </div>
          ))}

          {!model.benchmarkResults.length && (
            <p className="text-slate-400">
              No benchmark results available.
            </p>
          )}
        </div>

        <p className="mt-6 text-xs text-slate-500">
          Benchmark scores and specifications are demo data.
        </p>
      </section>
    </div>
  );
}

export default function ModelDetailsPage() {
  return (
    <Suspense fallback={<div className="skeleton h-80" />}>
      <ModelDetails />
    </Suspense>
  );
}