"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  FlaskConical,
  ArrowUpRight,
  Search,
} from "lucide-react";

import { fetchApi } from "@/lib/client-api";
import type { Lab } from "@/lib/types";

interface LabRecord extends Lab {
  models: {
    id: string;
    name: string;
    slug: string;
    releaseDate: string | null;
  }[];
}

export default function LabsPage() {
  const [labs, setLabs] = useState<LabRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchApi<LabRecord[]>("/api/labs")
      .then((response) => setLabs(response.data))
      .catch(() => setError("Unable to load AI labs."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = labs.filter((lab) =>
    lab.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fade-up space-y-7">

      <section className="hero-panel rounded-3xl p-8">

        <FlaskConical
          size={35}
          className="mb-5 text-violet-400"
        />

        <h1 className="text-3xl font-bold sm:text-4xl">
          AI Labs
        </h1>

        <p className="mt-3 text-slate-400">
          Explore the companies and research labs
          developing AI models.
        </p>
      </section>

      <div className="relative">
        <Search
          size={20}
          className="absolute left-4 top-4 text-slate-500"
        />

        <input
          type="search"
          aria-label="Search AI labs"
          placeholder="Search AI companies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-800 bg-[#101520] py-4 pl-12 pr-4 outline-none focus:border-indigo-500"
        />
      </div>

      {loading ? (
        <div className="skeleton h-72" />
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : (
        <>
          <p className="text-sm text-slate-400">
            {filtered.length} AI labs
          </p>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

            {filtered.map((lab) => (
              <article key={lab.id} className="atlas-card p-6">

                <div className="flex items-center justify-between">

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-2xl font-bold text-violet-300">
                    {lab.name.charAt(0)}
                  </div>

                  {lab.website && (
                    <a
                      href={lab.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${lab.name}`}
                      className="text-slate-400 hover:text-white"
                    >
                      <ArrowUpRight size={22} />
                    </a>
                  )}
                </div>

                <h2 className="mt-5 text-xl font-semibold">
                  {lab.name}
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  {lab.models.length} models
                </p>

                <div className="mt-6 space-y-3 border-t border-slate-800 pt-5">

                  {[...lab.models]
                    .sort((a, b) =>
                      (b.releaseDate ?? "").localeCompare(
                        a.releaseDate ?? ""
                      )
                    )
                    .map((model) => (
                      <Link
                        key={model.id}
                        href={`/models/${model.slug}`}
                        className="flex items-center justify-between gap-3 rounded-lg bg-slate-800/50 p-3 text-sm hover:bg-indigo-500/15"
                      >
                        <span>{model.name}</span>

                        <ArrowUpRight
                          size={15}
                          className="shrink-0 text-indigo-400"
                        />
                      </Link>
                    ))}
                </div>
              </article>
            ))}
          </div>

          {!filtered.length && (
            <p className="text-center text-slate-400">
              No AI labs found.
            </p>
          )}
        </>
      )}
    </div>
  );
}