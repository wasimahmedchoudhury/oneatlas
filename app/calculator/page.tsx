"use client";

import { useEffect, useMemo, useState } from "react";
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

export default function CalculatorPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [selectedModel, setSelectedModel] = useState("");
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

  const models = useMemo(() => {
    const uniqueModels = new Map<string, string>();

    for (const offer of offers) {
      uniqueModels.set(offer.modelSlug, offer.modelName);
    }

    return Array.from(uniqueModels, ([slug, name]) => ({
      slug,
      name,
    }));
  }, [offers]);

  const activeModel = selectedModel || models[0]?.slug || "";

  const providerOptions = offers.filter(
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
    setSelectedModel("");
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

      {/* Page header */}

      <section className="relative overflow-hidden rounded-2xl border border-indigo-400/15 bg-gradient-to-br from-[#111b35] via-[#15172d] to-[#28184b] p-6 sm:p-8">

        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-purple-500/15 blur-3xl" />

        <div className="relative">
          <div className="mb-4 flex items-center gap-2 text-sm font-medium text-indigo-300">
            <Calculator size={20} />
            OneAtlas Pricing Tools
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            AI Cost{" "}
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Calculator
            </span>
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
            Estimate your AI API expenses using model pricing,
            provider rates and monthly token consumption.
          </p>
        </div>
      </section>

      {loading ? (
        <div className={`${panelStyle} flex items-center justify-center gap-3 py-20`}>
          <LoaderCircle
            className="animate-spin text-indigo-400"
            size={26}
          />
          <span className="text-slate-400">
            Loading model pricing...
          </span>
        </div>
      ) : error || offers.length === 0 ? (
        <div className={`${panelStyle} text-center`}>
          <AlertCircle
            className="mx-auto mb-3 text-red-400"
            size={30}
          />

          <p className="text-slate-300">
            {error || "No complete USD token pricing is available."}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Try again
          </button>
        </div>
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
                  Select AI model
                </label>

                <select
                  id="calculator-model"
                  value={activeModel}
                  onChange={(event) => {
                    setSelectedModel(event.target.value);
                    setSelectedOffer("");
                  }}
                  className={inputStyle}
                >
                  {models.map((model) => (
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
                  Illustrative demo pricing in USD per million tokens.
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