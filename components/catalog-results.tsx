"use client";
import FavouriteButton from "./favourite-button";
import {useState} from "react";
import Link from "next/link";
import {LayoutGrid, List, ArrowUpRight, GitCompareArrows} from "lucide-react";
import type {AIModel} from "@/lib/types";

const marks:Record<string,string> = {
  openai:"openai", anthropic:"claude-color", google:"gemini-color",
  deepseek:"deepseek-color", meta:"meta-color", mistral:"mistral-color",
  qwen:"qwen-color", cohere:"cohere-color"
};

export function LabMark({model}:{model:AIModel}) {
  const [broken,setBroken]=useState(false);
  const mark=marks[model.lab?.slug ?? ""];
  return <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 font-semibold text-indigo-200">
    {mark && !broken ?
      /* eslint-disable-next-line @next/next/no-img-element */
      <img alt="" width={26} height={26} loading="lazy" referrerPolicy="no-referrer"
        src={"https://unpkg.com/@lobehub/icons-static-png@latest/dark/"+mark+".png"}
        onError={()=>setBroken(true)}/> : model.lab?.name.charAt(0) ?? "AI"}
  </span>
}

function metrics(model:AIModel,provider:string){
  const offers=model.providers.filter(p=>p.isAvailable && p.currency==="USD" && (!provider || p.provider.slug===provider));
  function price(key:"inputPricePerMillion"|"outputPricePerMillion"){
    const values=offers.flatMap(p=>p[key]===null?[]:[Number(p[key])]).filter(Number.isFinite);
    return values.length ? "$"+Math.min(...values).toLocaleString("en-US",{maximumFractionDigits:6}) : "—";
  }
  return [
    model.contextWindow==null?"—":model.contextWindow.toLocaleString("en-US"),
    price("inputPricePerMillion"),price("outputPricePerMillion")
  ];
}

export default function CatalogResults({models,provider}:{models:AIModel[],provider:string}){
  const [list,setList]=useState(false);
  const [chosen,setChosen]=useState<string[]>([]);
  const labels=["Context","Input","Output"];
  function pick(m: AIModel) {
  const active = chosen.includes(m.slug);

  return (
    <div className="inline-flex items-center gap-3">
      <FavouriteButton
        name={m.name}
        slug={m.slug}
      />

      <label
        className="inline-flex cursor-pointer
          items-center gap-2 text-xs text-slate-300"
      >
        <input
          type="checkbox"
          aria-label={"Compare " + m.name}
          checked={active}
          disabled={!active && chosen.length >= 4}
          className="size-4 accent-indigo-500"
          onChange={() =>
            setChosen(
              active
                ? chosen.filter((s) => s !== m.slug)
                : [...chosen, m.slug]
            )
          }
        />

        Compare
      </label>
    </div>
  );
}
  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-slate-400">Lowest demo prices in USD per 1M tokens · Input and output may use different providers.</p>
      <div className="flex gap-1 rounded-xl border border-slate-700 p-1">
        {[LayoutGrid,List].map((Icon,i)=><button key={i} aria-label={i?"Table view":"Grid view"}
          aria-pressed={list===Boolean(i)} onClick={()=>setList(Boolean(i))}
          className="rounded-lg p-2 text-slate-400 aria-pressed:bg-indigo-500/20 aria-pressed:text-indigo-200"><Icon size={17}/></button>)}
      </div>
    </div>
    {list ? <div className="overflow-x-auto rounded-2xl border border-slate-800">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead className="bg-slate-900 text-slate-400"><tr>{["Model",...labels,"Selection"].map(t=><th key={t} className="p-4">{t}</th>)}</tr></thead>
        <tbody>{models.map(m=><tr key={m.id} className="border-t border-slate-800 hover:bg-white/5">
          <td className="p-4"><Link className="flex items-center gap-3 hover:text-indigo-300" href={"/models/"+m.slug}><LabMark model={m}/>{m.name}</Link></td>
          {metrics(m,provider).map((v,i)=><td key={i} className="p-4 tabular-nums">{v}</td>)}
          <td className="p-4">{pick(m)}</td>
        </tr>)}</tbody>
      </table>
    </div> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {models.map(m=><article key={m.id} className="atlas-card flex flex-col gap-5 p-5">
        <Link href={"/models/"+m.slug} className="flex items-center gap-3 hover:text-indigo-300">
          <LabMark model={m}/><div className="min-w-0 flex-1">
            <h2 className="font-semibold">{m.name}</h2><p className="text-xs text-slate-400">{m.lab?.name}</p>
          </div><ArrowUpRight size={17} className="text-slate-500"/>
        </Link>
        <dl className="mt-auto grid grid-cols-3 gap-2 border-y border-slate-800 py-4">
          {metrics(m,provider).map((v,i)=><div key={i}><dt className="text-xs text-slate-400">{labels[i]}</dt>
            <dd className="mt-1 text-sm font-medium tabular-nums">{v}</dd></div>)}
        </dl>
        <div className="flex items-center justify-between gap-2"><span className="text-xs text-indigo-300">{m.modelType}</span>{pick(m)}</div>
      </article>)}
    </div>}
    {chosen.length>0 && <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-4 rounded-2xl border border-indigo-400/40 bg-[#161b33] p-4 shadow-xl">
      <span className="mr-auto text-sm">{chosen.length}/4 selected on this page</span>
      <button className="text-sm text-slate-300" onClick={()=>setChosen([])}>Clear</button>
      {chosen.length>1 ? <Link href={"/compare?model="+encodeURIComponent(chosen.join(","))}
        className="atlas-button inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm"><GitCompareArrows size={17}/>Review comparison</Link>
        : <span className="text-sm text-indigo-200">Choose one more</span>}
    </div>}
  </section>
}
