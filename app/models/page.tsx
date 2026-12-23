"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  AlertCircle,
} from "lucide-react";

import CatalogResults from "@/components/catalog-results";
import { getModels, getFilters } from "@/lib/client-api";
import type { AIModel } from "@/lib/types";

interface FilterOption {
  name: string;
  slug: string;
}

interface Filters {
  labs: FilterOption[];
  providers: FilterOption[];
  capabilities: FilterOption[];
  modelTypes: string[];
}

const selectStyle =
  "w-full rounded-xl border border-slate-800 bg-[#101520] px-3 py-2 text-sm text-slate-300 outline-none focus:border-indigo-500";

function ModelExplorer() {
  const searchParams = useSearchParams();

  const initialSearch = searchParams.get("q") ?? "";

  const [search, setSearch] = useState(initialSearch);
  const [query, setQuery] = useState(initialSearch);

  const [lab, setLab] = useState("");
  const [provider, setProvider] = useState("");
  const [capability, setCapability] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("newest");

  const [models, setModels] = useState<AIModel[]>([]);

  const [filters, setFilters] = useState<Filters>({
    labs: [],
    providers: [],
    capabilities: [],
    modelTypes: [],
  });

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterError, setFilterError] = useState("");
  const [retry, setRetry] = useState(0);

  const [previousSearch, setPreviousSearch] = useState(initialSearch);

if (previousSearch !== initialSearch) {
  setPreviousSearch(initialSearch);
  setSearch(initialSearch);
  setQuery(initialSearch);
  setPage(1);
}

  useEffect(() => {
    let cancelled = false;

    async function loadFilters() {
      try {
        setFilterError("");

        const response = await getFilters<Filters>();

        if (!cancelled) {
          setFilters(response.data);
        }
      } catch {
        if (!cancelled) {
          setFilterError("Unable to load filter options.");
        }
      }
    }

    loadFilters();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadModels() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();

        if (query) params.set("q", query);
        if (lab) params.set("lab", lab);
        if (provider) params.set("provider", provider);
        if (capability) params.set("capability", capability);
        if (type) params.set("type", type);

        params.set("sort", sort);
        params.set("page", String(page));
        params.set("limit", "12");

        const response = await getModels(
          params.toString(),
          controller.signal
        );

        if (controller.signal.aborted) return;

        setModels(response.data);
        setTotal(response.meta?.total ?? 0);
        setTotalPages(response.meta?.totalPages ?? 1);
      } catch {
        if (!controller.signal.aborted) {
          setError("Unable to load AI models.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadModels();

    return () => controller.abort();
  }, [
    query,
    lab,
    provider,
    capability,
    type,
    sort,
    page,
    retry,
  ]);

  function resetFilters() {
    setSearch("");
    setQuery("");
    setLab("");
    setProvider("");
    setCapability("");
    setType("");
    setSort("newest");
    setPage(1);
  }

  return (
    <div className="fade-up space-y-4">

      {/* Heading */}

      <section>
        

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Explore AI Models
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Discover models by capability, provider,
          pricing and context window.
        </p>
      </section>

      {/* Search bar */}

      <div className="relative">
        <Search
          size={21}
          className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500"
        />

        <input
          type="search"
          value={search}
          maxLength={100}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          placeholder="Search GPT, Claude, Gemini, Llama..."
          aria-label="Search models"
          className="w-full rounded-2xl border border-slate-800 bg-[#101520] py-4 pl-14 pr-5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
        />
      </div>

      {/* Filter panel */}

      <section className="rounded-2xl border border-slate-800 bg-[#101520] p-4">

        <div className="mb-3 flex items-center justify-between">

          <div className="flex items-center gap-2">
            <SlidersHorizontal
              size={18}
              className="text-indigo-400"
            />

            <h2 className="font-medium">
              Filters
            </h2>
          </div>

          <button
            onClick={resetFilters}
            className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300"
          >
            <RotateCcw size={15} />
            Reset filters
          </button>
        </div>

        {filterError && (
          <div className="mb-4 flex gap-3 text-sm text-red-300">
            {filterError}
            <button
              onClick={() => setRetry((value) => value + 1)}
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div>
            <label
              htmlFor="lab"
              className="mb-2 block text-xs text-slate-400"
            >
              AI Company
            </label>

            <select
              id="lab"
              className={selectStyle}
              value={lab}
              onChange={(event) => {
                setLab(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All companies</option>

              {filters.labs.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="provider"
              className="mb-2 block text-xs text-slate-400"
            >
              Provider
            </label>

            <select
              id="provider"
              className={selectStyle}
              value={provider}
              onChange={(event) => {
                setProvider(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All providers</option>

              {filters.providers.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="capability"
              className="mb-2 block text-xs text-slate-400"
            >
              Capability
            </label>

            <select
              id="capability"
              className={selectStyle}
              value={capability}
              onChange={(event) => {
                setCapability(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All capabilities</option>

              {filters.capabilities.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="model-type"
              className="mb-2 block text-xs text-slate-400"
            >
              Model Type
            </label>

            <select
              id="model-type"
              className={selectStyle}
              value={type}
              onChange={(event) => {
                setType(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All model types</option>

              {filters.modelTypes.map((item) => (
                <option key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>

        </div>
      </section>

      {/* Results and sorting */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <p className="text-sm text-slate-400">
          {loading ? (
            "Loading models..."
          ) : (
            <>
              <span className="font-semibold text-white">
                {total}
              </span>{" "}
              models found
            </>
          )}
        </p>

        <select
          aria-label="Sort models"
          value={sort}
          onChange={(event) => {
            setSort(event.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-800 bg-[#101520] px-4 py-3 text-sm text-slate-300"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name A–Z</option>
          <option value="input_price">Lowest input price</option>
          <option value="output_price">Lowest output price</option>
          <option value="context">Largest context window</option>
        </select>
      </div>

      {/* Loading state */}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="skeleton h-72"
            />
          ))}

        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-10 text-center">

          <AlertCircle
            size={36}
            className="mx-auto mb-4 text-red-400"
          />

          <p className="text-red-300">{error}</p>

          <button
            onClick={() => setRetry((value) => value + 1)}
            className="atlas-button mt-5 rounded-lg px-5 py-2"
          >
            Retry
          </button>
        </div>
      ) : models.length > 0 ? (

        <CatalogResults models={models} provider={provider} />

      ) : (

        <div className="rounded-2xl border border-dashed border-slate-700 p-16 text-center">

          <Search
            size={40}
            className="mx-auto mb-4 text-slate-600"
          />

          <h3 className="text-lg font-semibold">
            No models found
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Try a different search or remove some filters.
          </p>

          <button
            onClick={resetFilters}
            className="atlas-button mt-5 rounded-xl px-5 py-3 text-sm"
          >
            Clear all filters
          </button>

        </div>
      )}

      {/* Pagination */}

      {!loading && !error && totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-3 py-5">

          <button
            disabled={page <= 1}
            onClick={() => setPage((value) => value - 1)}
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#101520] px-4 py-3 text-sm hover:border-indigo-500"
          >
            <ChevronLeft size={17} />
            Previous
          </button>

          <span className="text-sm text-slate-400">
            Page {page} of {totalPages}
          </span>

          <button
            disabled={page >= totalPages}
            onClick={() => setPage((value) => value + 1)}
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#101520] px-4 py-3 text-sm hover:border-indigo-500"
          >
            Next
            <ChevronRight size={17} />
          </button>

        </div>
      )}

      <p className="text-center text-xs text-slate-500">
        Specifications and pricing are illustrative demo data.
      </p>
    </div>
  );
}

export default function ModelsPage() {
  return (
    <Suspense
      fallback={
        <div className="skeleton h-80 w-full" />
      }
    >
      <ModelExplorer />
    </Suspense>
  );
}