"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import {
  Calculator,
  DollarSign,
  RefreshCcw,
  ArrowDownToLine,
  ArrowUpFromLine,
  CalendarDays,
  TrendingUp,
  AlertCircle,
  LoaderCircle,
  Wallet,
  Info,
} from "lucide-react";

type ModelInfo = {
  name: string;
  slug: string;
  modelType: string;
};

type ModelLink = {
  id: string;
  isAvailable: boolean;
  inputPricePerMillion: string | number | null;
  outputPricePerMillion: string | number | null;
  currency: string;
  model: ModelInfo;
};

type Provider = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  modelLinks: ModelLink[];
};

type Offer = {
  id: string;
  tiered?: boolean;
  providerName: string;
  modelName: string;
  modelSlug: string;
  inputPrice: number;
  outputPrice: number;
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});

const numberFormat = new Intl.NumberFormat("en-US");

const inputStyle =
  "w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 py-3.5 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";

const panelStyle =
  "rounded-2xl border border-white/10 bg-[#101521] p-5 sm:p-6";

function readTokens(value: string) {
  if (!/^\d+$/.test(value)) return null;

  const amount = Number(value);

  if (!Number.isSafeInteger(amount) || amount > 1_000_000_000_000) {
    return null;
  }

  return amount;
}

const catalogUrl = "https://openrouter.ai/api/v1/models";

function perMillion(value: unknown) {
  if (typeof value !== "string" && typeof value !== "number") return null;
  if (!String(value).trim()) return null;
  const rate = Number(value) * 1_000_000;
  return Number.isFinite(rate) && rate >= 0 ? Number(rate.toPrecision(12)) : null;
}

type CatalogRow = {
  id?: string;
  name?: string;
  architecture?: {input_modalities?: string[]; output_modalities?: string[]};
  pricing?: { prompt?: unknown; completion?: unknown; overrides?: unknown[] };
};

function parseCatalog(rows: CatalogRow[]) {
  const unique = new Map<string, Offer>();
  for (const row of rows) {
    if (!row || typeof row.id !== "string" || !row.id.trim() ||
        typeof row.name !== "string" || !row.name.trim() ||
        !row.architecture?.input_modalities?.includes("text") ||
        !row.architecture.output_modalities?.includes("text")) continue;
    const inputPrice = perMillion(row.pricing?.prompt);
    const outputPrice = perMillion(row.pricing?.completion);
    if (inputPrice === null || outputPrice === null) continue;
    unique.set(row.id, {
      id: row.id, modelSlug: row.id, modelName: row.name,
      providerName: "OpenRouter", inputPrice, outputPrice,
      tiered: Boolean(row.pricing?.overrides?.length),
    });
  }
  return [...unique.values()].sort((a,b) => a.modelName.localeCompare(b.modelName));
}

export default function CalculatorPage() {
  const [snapshot, setSnapshot] = useState<{rates: Offer[]; time: string} | null>(null);
  const hasRates = useRef(false);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(true);
  const [source, setSource] = useState<"demo"|"catalog">("catalog");
  const [request, setRequest] = useState(0);
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState("");
  useEffect(() => {
    let disposed = false;
    let active: AbortController | undefined;
    async function update() {
      if (active) return;
      const controller = new AbortController();
      active = controller;
      setPending(true);
      const timer = window.setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch(catalogUrl, {
          signal: controller.signal, credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer",
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!Array.isArray(data?.data)) throw new Error();
        const rates = parseCatalog(data.data);
        if (!rates.length) throw new Error();
        if (!disposed) {
          hasRates.current = true;
          setSnapshot({rates, time: new Date().toLocaleString()});
          setFailed(false);
          setChosen(old => old || rates[0].modelSlug);
        }
      } catch {
        if (!disposed) {setFailed(true); if (!hasRates.current) setSource("demo");}
      } finally {
        window.clearTimeout(timer);
        active = undefined;
        if (!disposed) setPending(false);
      }
    }
    void update();
    const interval = window.setInterval(() => {
      if (!document.hidden) void update();
    }, 900000);
    return () => {
      disposed = true;
      window.clearInterval(interval);
      active?.abort();
    };
  }, [request]);
  const catalog = source === "catalog";
  const [demo, setOffers] = useState<Offer[]>([]);
  const [demoModel, setDemoModel] = useState("");
  const [selectedOffer, setSelectedOffer] = useState("");

  const [inputTokens, setInputTokens] = useState("10000000");
  const [outputTokens, setOutputTokens] = useState("2000000");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadPricing() {
      try {
        const response = await fetch("/api/providers", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load providers.");
        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.data)) {
          throw new Error("Invalid provider response.");
        }

        const providers: Provider[] = result.data;

        const availableOffers: Offer[] = [];

        for (const provider of providers) {
          if (!provider.isActive) continue;

          for (const link of provider.modelLinks ?? []) {
            if (!link.isAvailable || !link.model) continue;

            if (link.currency !== "USD") continue;

            if (
              link.inputPricePerMillion == null ||
              link.outputPricePerMillion == null
            ) {
              continue;
            }

            if (!String(link.inputPricePerMillion).trim() || !String(link.outputPricePerMillion).trim()) continue;
            const inputPrice = Number(link.inputPricePerMillion);
            const outputPrice = Number(link.outputPricePerMillion);

            if (
              !Number.isFinite(inputPrice) ||
              !Number.isFinite(outputPrice) ||
              inputPrice < 0 ||
              outputPrice < 0
            ) {
              continue;
            }

            availableOffers.push({
              id: link.id,
              providerName: provider.name,
              modelName: link.model.name,
              modelSlug: link.model.slug,
              inputPrice,
              outputPrice,
            });
          }
        }

        availableOffers.sort((a, b) =>
          a.modelName.localeCompare(b.modelName) ||
          a.providerName.localeCompare(b.providerName)
        );

        if (!controller.signal.aborted) {
          setOffers(availableOffers);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Could not load pricing. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadPricing();

    return () => controller.abort();
  }, []);

  const offers = catalog ? snapshot?.rates ?? null : demo;
  const selectedModel = catalog ? chosen : demoModel;
  const setSelectedModel = catalog ? setChosen : setDemoModel;
  const models = useMemo(() => {
    const uniqueModels = new Map<string, string>();

    for (const offer of offers ?? []) {
      uniqueModels.set(offer.modelSlug, offer.modelName);
    }

    return Array.from(uniqueModels, ([slug, name]) => ({
      slug,
      name,
    }));
  }, [offers]);

  const activeModel = selectedModel || models[0]?.slug || "";

  const providerOptions = (offers ?? []).filter(
    (offer) => offer.modelSlug === activeModel
  );

  const currentOffer =
    providerOptions.find((offer) => offer.id === selectedOffer) ??
    providerOptions[0];

  const inputAmount = readTokens(inputTokens);
  const outputAmount = readTokens(outputTokens);

  const validUsage =
    inputAmount !== null && outputAmount !== null;

  const inputCost =
    currentOffer && inputAmount !== null
      ? (inputAmount / 1_000_000) * currentOffer.inputPrice
      : 0;

  const outputCost =
    currentOffer && outputAmount !== null
      ? (outputAmount / 1_000_000) * currentOffer.outputPrice
      : 0;

  const totalCost = inputCost + outputCost;

  const inputPercentage =
    totalCost > 0 ? (inputCost / totalCost) * 100 : 0;

  const outputPercentage =
    totalCost > 0 ? (outputCost / totalCost) * 100 : 0;

  function resetCalculator() {
    setQuery("");
    setSelectedModel(models[0]?.slug ?? "");
    setSelectedOffer("");
    setInputTokens("10000000");
    setOutputTokens("2000000");
  }

  const presets = [
    {
      name: "Small",
      input: "1000000",
      output: "200000",
    },
    {
      name: "Medium",
      input: "10000000",
      output: "2000000",
    },
    {
      name: "Large",
      input: "100000000",
      output: "20000000",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 text-slate-100">

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-300">
            <Calculator size={18}/> OneAtlas pricing tools
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">AI Cost Calculator</h1>
          <p className="mt-2 text-sm text-slate-400">Plan your monthly spend using text token rates in USD.</p>
        </div>
        <div className="flex rounded-xl border border-white/10 bg-slate-900 p-1">
          {(["catalog","demo"] as const).map(mode =>
            <button key={mode} type="button" aria-pressed={catalog === (mode==="catalog")}
              onClick={() => {setSource(mode);setQuery(""); if(mode==="catalog" && failed && !pending)setRequest(n=>n+1)}}
              className={"rounded-lg px-4 py-2 text-sm font-medium "+(catalog === (mode==="catalog")?"bg-indigo-600 text-white":"text-slate-300 hover:bg-white/5")}>
              {mode==="catalog"?"OpenRouter":"Demo"}
            </button>)}
        </div>
      </header>
      <section className="rounded-2xl border border-white/10 bg-gradient-to-r from-[#101d34] to-[#201938] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div aria-live="polite">
            <p className="font-semibold">{catalog ? snapshot ? "OpenRouter · "+models.length+" text models" : "Fetching OpenRouter rates…" : "Demo prices · Illustrative data only"}</p>
            <p className="mt-1 text-sm text-slate-300">{catalog && snapshot ? "Fetched "+snapshot.time+" · Checks every 15 minutes while visible" : catalog ? "Public catalog · No API key" : "Estimates use the OneAtlas sample dataset."}</p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <a className="text-indigo-200 underline underline-offset-4" href="https://openrouter.ai/models" target="_blank" rel="noopener noreferrer">OpenRouter models ↗</a>
            <button type="button" disabled={pending} onClick={()=>setRequest(n=>n+1)} className="flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 hover:bg-white/10 disabled:opacity-60">
              <RefreshCcw size={15} className={pending?"animate-spin":""}/> {pending?"Checking":"Refresh rates"}
            </button>
          </div>
        </div>
        {failed && <p role="alert" className="mt-3 text-sm text-amber-300">{catalog?"Refresh failed. Showing the last successful rates, which may be outdated.":"OpenRouter unavailable. Demo prices are shown."}</p>}
        {catalog && snapshot && <p className="mt-3 text-xs leading-5 text-slate-300">Base text rates only. Routing, caching, long prompts and extra fees may change your bill. {currentOffer?.tiered && <strong className="text-amber-300">This model has pricing tiers.</strong>}</p>}
      </section>

      {(catalog ? !snapshot : loading) ? (
        <div className={`${panelStyle} flex items-center justify-center gap-3 py-20`}>
          <LoaderCircle
            className="animate-spin text-indigo-400"
            size={26}
          />
          <span className="text-slate-400">
            Loading model pricing...
          </span>
        </div>
      ) : (!catalog && error) || !offers?.length ? (
        <div className={`${panelStyle} text-center`}>
          <AlertCircle
            className="mx-auto mb-3 text-red-400"
            size={30}
          />

          <p className="text-slate-300">
            {(!catalog && error) || "No complete USD token pricing is available."}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Try again
          </button>
        </div>
      ) : catalog && !currentOffer ? (
        <button className={panelStyle} onClick={resetCalculator}>Model no longer listed. Reset calculator</button>
      ) : currentOffer ? (
        <>
          <div className="grid min-w-0 gap-6 lg:grid-cols-2">

            {/* Calculator settings */}

            <section className={`${panelStyle} min-w-0 space-y-6`}>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <Calculator
                    size={20}
                    className="text-indigo-400"
                  />
                  Usage settings
                </h2>

                <button
                  type="button"
                  onClick={resetCalculator}
                  className="flex items-center gap-2 text-sm text-indigo-300 hover:text-indigo-200"
                >
                  <RefreshCcw size={15} />
                  Reset
                </button>
              </div>

              <div>
                <label
                  htmlFor="calculator-model"
                  className="mb-2 block text-sm text-slate-400"
                >
                  Select AI model (current selection stays visible)
                </label>

                <input type="search" aria-label="Filter model options" placeholder="Filter dropdown by model name or ID" value={query} onChange={e=>setQuery(e.target.value)} className={inputStyle+" mb-2"}/>
                <select
                  id="calculator-model"
                  value={activeModel}
                  onChange={(event) => {
                    setSelectedModel(event.target.value);
                    setSelectedOffer("");
                  }}
                  className={inputStyle}
                >
                  {models.filter(m=>m.slug===activeModel || (m.name+" "+m.slug).toLowerCase().includes(query.trim().toLowerCase())).map((model) => (
                    <option key={model.slug} value={model.slug}>
                      {model.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="calculator-provider"
                  className="mb-2 block text-sm text-slate-400"
                >
                  Select API provider
                </label>

                <select
                  id="calculator-provider"
                  value={currentOffer.id}
                  onChange={(event) =>
                    setSelectedOffer(event.target.value)
                  }
                  className={inputStyle}
                >
                  {providerOptions.map((offer) => (
                    <option key={offer.id} value={offer.id}>
                      {offer.providerName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Provider pricing */}

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-blue-400/10 bg-blue-500/5 p-4">
                  <p className="text-xs text-blue-300">
                    Input / 1M tokens
                  </p>

                  <p className="mt-2 break-words text-lg font-semibold text-white">
                    {money.format(currentOffer.inputPrice)}
                  </p>
                </div>

                <div className="rounded-xl border border-purple-400/10 bg-purple-500/5 p-4">
                  <p className="text-xs text-purple-300">
                    Output / 1M tokens
                  </p>

                  <p className="mt-2 break-words text-lg font-semibold text-white">
                    {money.format(currentOffer.outputPrice)}
                  </p>
                </div>
              </div>

              {/* Usage presets */}

              <div>
                <p className="mb-3 text-sm text-slate-400">
                  Quick usage presets
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {presets.map((preset) => {
                    const active =
                      inputTokens === preset.input &&
                      outputTokens === preset.output;

                    return (
                      <button
                        type="button"
                        key={preset.name}
                        aria-pressed={active}
                        onClick={() => {
                          setInputTokens(preset.input);
                          setOutputTokens(preset.output);
                        }}
                        className={`rounded-xl border px-2 py-3 text-sm transition ${
                          active
                            ? "border-indigo-400/50 bg-indigo-500/20 text-indigo-200"
                            : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-indigo-400/40"
                        }`}
                      >
                        {preset.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="input-tokens"
                  className="mb-2 flex items-center gap-2 text-sm text-slate-300"
                >
                  <ArrowDownToLine
                    size={17}
                    className="text-blue-400"
                  />
                  Monthly input tokens
                </label>

                <input
                  id="input-tokens"
                  type="text"
                  inputMode="numeric"
                  value={inputTokens}
                  onChange={(event) =>
                    setInputTokens(event.target.value)
                  }
                  placeholder="10000000"
                  className={inputStyle}
                />

                <p className="mt-2 text-xs text-slate-500">
                  {inputAmount === null
                    ? "Enter a valid whole number."
                    : `${numberFormat.format(inputAmount)} input tokens`}
                </p>
              </div>

              <div>
                <label
                  htmlFor="output-tokens"
                  className="mb-2 flex items-center gap-2 text-sm text-slate-300"
                >
                  <ArrowUpFromLine
                    size={17}
                    className="text-purple-400"
                  />
                  Monthly output tokens
                </label>

                <input
                  id="output-tokens"
                  type="text"
                  inputMode="numeric"
                  value={outputTokens}
                  onChange={(event) =>
                    setOutputTokens(event.target.value)
                  }
                  placeholder="2000000"
                  className={inputStyle}
                />

                <p className="mt-2 text-xs text-slate-500">
                  {outputAmount === null
                    ? "Enter a valid whole number."
                    : `${numberFormat.format(outputAmount)} output tokens`}
                </p>
              </div>

              {!validUsage && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-500/10 p-3 text-sm text-red-300"
                >
                  Enter whole numbers between 0 and
                  1,000,000,000,000 without commas.
                </p>
              )}
            </section>

            {/* Cost results */}

            <section className="min-w-0 space-y-5">

              <div className="relative overflow-hidden rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-[#192653] via-[#211b48] to-[#321955] p-6 sm:p-7">

                <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-indigo-400/10 blur-3xl" />

                <div className="relative">
                  <div className="flex items-center gap-2 text-sm text-indigo-200">
                    <Wallet size={20} />
                    Estimated monthly cost
                  </div>

                  <div
                    aria-live="polite"
                    className="mt-5 break-words text-4xl font-bold tracking-tight text-white sm:text-5xl"
                  >
                    {validUsage ? money.format(totalCost) : "—"}
                  </div>

                  <p className="mt-3 text-sm text-indigo-200/80">
                    {currentOffer.modelName}
                  </p>

                  <p className="mt-1 text-xs text-indigo-200/60">
                    Provided by {currentOffer.providerName}
                  </p>

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="text-xs text-indigo-200/70">
                      Total monthly tokens
                    </p>

                    <p className="mt-1 text-lg font-semibold">
                      {validUsage
                        ? numberFormat.format(
                            (inputAmount ?? 0) + (outputAmount ?? 0)
                          )
                        : "—"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className={panelStyle}>
                  <CalendarDays
                    size={22}
                    className="text-cyan-400"
                  />

                  <p className="mt-4 text-sm text-slate-400">
                    Daily estimate
                  </p>

                  <p className="mt-2 break-words text-xl font-semibold">
                    {validUsage
                      ? money.format(totalCost / 30)
                      : "—"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    30-day month
                  </p>
                </div>

                <div className={panelStyle}>
                  <TrendingUp
                    size={22}
                    className="text-emerald-400"
                  />

                  <p className="mt-4 text-sm text-slate-400">
                    Yearly estimate
                  </p>

                  <p className="mt-2 break-words text-xl font-semibold">
                    {validUsage
                      ? money.format(totalCost * 12)
                      : "—"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    12 months
                  </p>
                </div>
              </div>

              {/* Cost breakdown */}

              <div className={panelStyle}>
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <DollarSign
                    size={20}
                    className="text-indigo-400"
                  />
                  Cost breakdown
                </h2>

                <div className="mt-6 space-y-5">

                  <div>
                    <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
                      <span className="text-slate-400">
                        Input cost
                      </span>

                      <span className="font-medium text-blue-300">
                        {validUsage
                          ? money.format(inputCost)
                          : "—"}
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-white/5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-300"
                        style={{
                          width: `${
                            validUsage ? inputPercentage : 0
                          }%`,
                        }}
                      />
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      {validUsage
                        ? `${inputPercentage.toFixed(1)}% of total`
                        : "—"}
                    </p>
                  </div>

                  <div>
                    <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
                      <span className="text-slate-400">
                        Output cost
                      </span>

                      <span className="font-medium text-purple-300">
                        {validUsage
                          ? money.format(outputCost)
                          : "—"}
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-white/5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-400 transition-all duration-300"
                        style={{
                          width: `${
                            validUsage ? outputPercentage : 0
                          }%`,
                        }}
                      />
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      {validUsage
                        ? `${outputPercentage.toFixed(1)}% of total`
                        : "—"}
                    </p>
                  </div>

                  <div className="flex flex-wrap justify-between gap-2 border-t border-white/10 pt-4">
                    <span className="font-medium">
                      Total monthly cost
                    </span>

                    <span className="break-words font-bold text-emerald-400">
                      {validUsage ? money.format(totalCost) : "—"}
                    </span>
                  </div>

                </div>
              </div>
            </section>
          </div>

          {/* Information section */}

          <section className="rounded-2xl border border-blue-400/15 bg-blue-500/5 p-5">
            <div className="flex items-start gap-3">
              <Info
                size={20}
                className="mt-0.5 shrink-0 text-blue-400"
              />

              <div>
                <h3 className="font-medium text-blue-200">
                  How pricing is calculated
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Input tokens are the information you send to an
                  AI model. Output tokens are generated by the model
                  in its response.
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Monthly cost equals the input token cost plus the
                  output token cost. Both prices come from the same
                  selected provider.
                </p>

                <p className="mt-3 text-xs leading-5 text-slate-500">
                  {catalog ? "OpenRouter base prices in USD per million text tokens." : "Illustrative demo pricing in USD per million tokens."}
                  Only models with complete input and output pricing
                  are included. Estimates exclude taxes, discounts,
                  caching and additional provider charges.
                </p>
              </div>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}