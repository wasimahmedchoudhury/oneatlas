"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Server,
  ArrowUpRight,
  Search,
} from "lucide-react";

import { fetchApi } from "@/lib/client-api";
import type { Provider } from "@/lib/types";

interface ProviderRecord extends Provider {
  modelCount: number;
  modelLinks: {
    id: string;
    inputPricePerMillion: string | null;
    outputPricePerMillion: string | null;
    currency: string;
    model: {
      name: string;
      slug: string;
    };
  }[];
}

export default function ProvidersPage() {
  const [providers, setProviders] =
    useState<ProviderRecord[]>([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchApi<ProviderRecord[]>("/api/providers")
      .then((response) => setProviders(response.data))
      .catch(() => setError("Unable to load providers."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = providers.filter((provider) =>
    provider.name
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="fade-up space-y-7">

      <section className="hero-panel rounded-3xl p-8">

        <Server
          size={35}
          className="mb-5 text-cyan-400"
        />

        <h1 className="text-3xl font-bold sm:text-4xl">
          AI Providers
        </h1>

        <p className="mt-3 text-slate-400">
          Explore model availability and demo API pricing
          across providers.
        </p>
      </section>

      <div className="relative">
        <Search
          size={20}
          className="absolute left-4 top-4 text-slate-500"
        />

        <input
          type="search"
          aria-label="Search providers"
          placeholder="Search providers..."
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
            {filtered.length} providers
          </p>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

            {filtered.map((provider) => (
              <article
                key={provider.id}
                className="atlas-card p-6"
              >
                <div className="flex items-center justify-between">

                  <div className="rounded-xl bg-cyan-500/10 p-3">
                    <Server
                      size={26}
                      className="text-cyan-400"
                    />
                  </div>

                  {provider.website && (
                    <a
                      href={provider.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${provider.name}`}
                      className="text-slate-400 hover:text-white"
                    >
                      <ArrowUpRight size={22} />
                    </a>
                  )}
                </div>

                <h2 className="mt-5 text-xl font-semibold">
                  {provider.name}
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  {provider.modelCount} available models
                </p>

                <div className="mt-6 border-t border-slate-800 pt-5">

                  <p className="mb-4 text-xs text-slate-500">
                    Input price per million tokens
                  </p>

                  <div className="space-y-4">

                    {provider.modelLinks
                      .slice(0, 4)
                      .map((item) => (
                        <Link
                          key={item.id}
                          href={`/models/${item.model.slug}`}
                          className="flex justify-between gap-3 text-sm hover:text-indigo-300"
                        >
                          <span>{item.model.name}</span>

                          <span className="shrink-0 text-emerald-400">
                            {item.inputPricePerMillion !== null
                              ? `${item.currency} ${item.inputPricePerMillion}`
                              : "N/A"}
                          </span>
                        </Link>
                      ))}
                  </div>

                  {provider.modelLinks.length > 4 && (
                    <details className="mt-5">
                      <summary className="cursor-pointer text-sm text-indigo-400">
                        Show {provider.modelLinks.length - 4} more models
                      </summary>

                      <div className="mt-4 space-y-3">

                        {provider.modelLinks
                          .slice(4)
                          .map((item) => (
                            <Link
                              key={item.id}
                              href={`/models/${item.model.slug}`}
                              className="flex justify-between gap-3 text-sm hover:text-indigo-300"
                            >
                              <span>{item.model.name}</span>

                              <span className="text-emerald-400">
                                {item.inputPricePerMillion !== null
                                  ? `${item.currency} ${item.inputPricePerMillion}`
                                  : "N/A"}
                              </span>
                            </Link>
                          ))}
                      </div>
                    </details>
                  )}
                </div>
              </article>
            ))}
          </div>

          {!filtered.length && (
            <p className="text-center text-slate-400">
              No providers found.
            </p>
          )}
        </>
      )}
    </div>
  );
}