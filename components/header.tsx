
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Database } from "lucide-react";

export default function Header() {
  const [search, setSearch] = useState("");
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = search.trim();

    router.push(
      query
        ? `/models?q=${encodeURIComponent(query)}`
        : "/models"
    );
  }

  return (
    <header className="sticky top-0 z-20 flex h-16
      items-center justify-between gap-4 border-b
      border-slate-800 bg-[#090d17]/95
      px-4 pl-16 backdrop-blur-xl lg:px-8">

      <form
        onSubmit={handleSearch}
        className="relative w-full max-w-xl"
      >
        <Search
          size={18}
          className="absolute left-3 top-1/2
            -translate-y-1/2 text-slate-500"
        />

        <input
          ref={input} type="search" maxLength={100}
          aria-label="Search AI models"
          placeholder="Search all models · Ctrl K"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full rounded-lg border border-slate-800
            bg-[#111827] py-2.5 pl-10 pr-4 text-sm
            text-white outline-none placeholder:text-slate-500
            focus:border-indigo-500"
        />
      </form>

      <div className="hidden items-center gap-2
        whitespace-nowrap text-xs text-slate-400 sm:flex">
        <Database size={15} className="text-indigo-400" />
        Demo Dataset
      </div>
    </header>
  );
}
