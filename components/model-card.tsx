
import Link from "next/link";
import {
  ArrowUpRight,
  Cpu,
  Coins,
  Layers3,
} from "lucide-react";

import type { AIModel } from "@/lib/types";

function formatContext(value: number | null) {
  if (value === null) return "N/A";

  return Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatPrice(value: string | null | undefined) {
  if (value == null) return "N/A";

  return `$${Number(value).toLocaleString("en-US", {
    maximumFractionDigits: 6,
  })}`;
}

export default function ModelCard({
  model,
}: {
  model: AIModel;
}) {
  const provider = [...model.providers]
    .filter(
      (item) =>
        item.isAvailable &&
        item.currency === "USD" &&
        item.inputPricePerMillion !== null
    )
    .sort(
      (a, b) =>
        Number(a.inputPricePerMillion) -
        Number(b.inputPricePerMillion)
    )[0];

  return (
    <Link
      href={`/models/${model.slug}`}
      className="group flex h-full flex-col rounded-2xl
        border border-slate-800 bg-[#111725] p-5
        hover:border-indigo-500/60 hover:bg-[#151c2e]"
    >
      <div className="mb-4 flex items-start justify-between">
        <div className="flex h-11 w-11 items-center
          justify-center rounded-xl border border-indigo-500/20
          bg-indigo-500/10 text-lg font-bold text-indigo-300">
          {model.lab?.name.charAt(0) || "AI"}
        </div>

        <ArrowUpRight
          size={18}
          className="text-slate-500 group-hover:text-indigo-400"
        />
      </div>

      <h3 className="text-lg font-semibold text-white">
        {model.name}
      </h3>

      <p className="mt-1 text-sm text-slate-400">
        {model.lab?.name || "Independent"}
      </p>

      <div className="my-4 flex flex-wrap gap-2">
        <span className="rounded-md bg-indigo-500/10
          px-2 py-1 text-xs text-indigo-300">
          {model.modelType.replaceAll("_", " ")}
        </span>

        {model.openWeights && (
          <span className="rounded-md bg-emerald-500/10
            px-2 py-1 text-xs text-emerald-300">
            Open weights
          </span>
        )}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-4
        border-t border-slate-800 pt-4">
        <div>
          <p className="flex items-center gap-1.5
            text-xs text-slate-500">
            <Cpu size={14} />
            Context
          </p>

          <p className="mt-2 font-semibold text-slate-200">
            {formatContext(model.contextWindow)}
          </p>
        </div>

        <div>
          <p className="flex items-center gap-1.5
            text-xs text-slate-500">
            <Coins size={14} />
            Input / 1M
          </p>

          <p className="mt-2 font-semibold text-slate-200">
            {formatPrice(provider?.inputPricePerMillion)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2
        text-xs text-slate-500">
        <Layers3 size={14} />
        {model.providers.length} available provider(s)
      </div>
    </Link>
  );
}
