"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trophy, Medal, ArrowUpRight } from "lucide-react";

import {
  getBenchmarks,
  getRankings,
} from "@/lib/client-api";

import type { Benchmark } from "@/lib/types";

interface Ranking {
  rank: number;
  modelId: string;
  name: string;
  slug: string;
  labName: string | null;
  score: number;
  scoreUnit: string;
}

export default function RankingsPage() {
  const [benchmarks, setBenchmarks] =
    useState<Benchmark[]>([]);

  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [benchmark, setBenchmark] = useState("mmlu");
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadRankings() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          benchmark,
          limit: "100",
        });

        if (type) params.set("type", type);

        const [benchmarkData, rankingData] =
          await Promise.all([
            getBenchmarks(),
            getRankings<Ranking[]>(params.toString()),
          ]);

        if (cancelled) return;

        setBenchmarks(benchmarkData.data);
        setRankings(rankingData.data);
      } catch {
        if (!cancelled) {
          setError("Unable to load rankings.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadRankings();

    return () => {
      cancelled = true;
    };
  }, [benchmark, type]);

  return (
    <div className="fade-up space-y-7">

      <section className="hero-panel rounded-3xl p-8">

        <Trophy size={35} className="mb-5 text-amber-400" />

        <h1 className="text-3xl font-bold sm:text-4xl">
          AI Model Rankings
        </h1>

        <p className="mt-3 text-slate-400">
          Compare performance across benchmark categories.
        </p>

        <p className="mt-3 text-xs text-amber-300">
          Illustrative scores from the demo dataset.
        </p>
      </section>

      <div className="flex flex-wrap gap-4">

        <select
          aria-label="Benchmark"
          value={benchmark}
          onChange={(e) => setBenchmark(e.target.value)}
          className="rounded-xl border border-slate-700 bg-[#101520] px-5 py-3"
        >
          {benchmarks.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Model category"
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-xl border border-slate-700 bg-[#101520] px-5 py-3"
        >
          <option value="">All Model Types</option>
          <option value="CHAT">Chat</option>
          <option value="MULTIMODAL">Multimodal</option>
          <option value="EMBEDDING">Embedding</option>
        </select>
      </div>

      {loading ? (
        <div className="skeleton h-96" />
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : !rankings.length ? (
        <p className="text-slate-400">
          No benchmark scores for this selection.
        </p>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-3">

            {rankings.slice(0, 3).map((item, index) => (
              <Link
                key={item.modelId}
                href={`/models/${item.slug}`}
                className="atlas-card p-6"
              >
                <Medal
                  size={32}
                  className={
                    index === 0
                      ? "text-amber-400"
                      : index === 1
                      ? "text-slate-300"
                      : "text-orange-400"
                  }
                />

                <p className="mt-4 text-sm text-slate-400">
                  Rank #{item.rank}
                </p>

                <h2 className="mt-2 text-xl font-semibold">
                  {item.name}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {item.labName}
                </p>

                <p className="mt-5 text-3xl font-bold text-indigo-300">
                  {item.score.toFixed(1)}%
                </p>
              </Link>
            ))}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#101520]">

            <table className="w-full min-w-[620px] text-left">

              <thead className="border-b border-slate-800 text-sm text-slate-400">
                <tr>
                  <th className="p-5">Rank</th>
                  <th className="p-5">Model</th>
                  <th className="p-5">AI Lab</th>
                  <th className="p-5">Performance</th>
                  <th className="p-5">Score</th>
                </tr>
              </thead>

              <tbody>
                {rankings.map((item) => (
                  <tr
                    key={item.modelId}
                    className="border-b border-slate-800 hover:bg-white/[0.03]"
                  >
                    <td className="p-5 text-slate-400">
                      #{item.rank}
                    </td>

                    <td className="p-5">
                      <Link
                        href={`/models/${item.slug}`}
                        className="flex items-center gap-2 hover:text-indigo-400"
                      >
                        {item.name}
                        <ArrowUpRight size={15} />
                      </Link>
                    </td>

                    <td className="p-5 text-slate-400">
                      {item.labName}
                    </td>

                    <td className="min-w-40 p-5">
                      <div className="h-2 rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, item.score)
                            )}%`,
                          }}
                        />
                      </div>
                    </td>

                    <td className="p-5 font-semibold text-indigo-300">
                      {item.score.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}