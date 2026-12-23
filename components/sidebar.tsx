"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Orbit,
  LayoutDashboard,
  Layers3,
  GitCompareArrows,
  Trophy,
  FlaskConical,
  Server,
  Menu,
  X,
  Database,
  Calculator,
  Heart,
  ChartColumn,
  Compass,
} from "lucide-react";

const navigation = [
  {
    name: "Overview",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Explore Models",
    href: "/models",
    icon: Layers3,
  },
  {
    name: "Compare Models",
    href: "/compare",
    icon: GitCompareArrows,
  },
  {
    name: "Rankings",
    href: "/rankings",
    icon: Trophy,
  },
  {
    name: "AI Labs",
    href: "/labs",
    icon: FlaskConical,
  },
  {
    name: "Providers",
    href: "/providers",
    icon: Server,
  },
];

const tools = [
  {
    name: "Cost Calculator",
    href: "/calculator",
    icon: Calculator,
  },
  {
    name: "Favourites",
    href: "/favourites",
    icon: Heart,
  },
  {
    name: "Analytics",
    href: "/analytics",
    icon: ChartColumn,
  },
  {
    name: "Model Finder",
    href: "/finder",
    icon: Compass,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed left-4 top-4 z-50 rounded-lg
          border border-slate-700 bg-[#111827] p-2
          text-white lg:hidden"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        aria-controls="main-sidebar"
      >
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Mobile background overlay */}

      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60
            backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Main sidebar */}

      <aside
        id="main-sidebar"
        className={`fixed left-0 top-0 z-40 flex h-dvh
          w-64 flex-col overflow-y-auto
          border-r border-slate-800
          bg-[#0d1320] transition-transform duration-300
          lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* OneAtlas logo */}

        <Link
          href="/"
          onClick={() => setIsOpen(false)}
          className="flex items-center gap-3 px-6
            pb-8 pt-20 lg:pt-8"
        >
          <div
            className="rounded-xl bg-gradient-to-br
              from-blue-500 to-violet-600 p-2.5"
          >
            <Orbit size={25} className="text-white" />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">
              One
              <span className="text-indigo-400">
                Atlas
              </span>
            </h1>

            <p className="text-xs text-slate-500">
              AI Model Intelligence
            </p>
          </div>
        </Link>

        {/* Workspace navigation */}

        <div className="px-4">
          <p
            className="mb-4 px-3 text-xs font-semibold
              uppercase tracking-widest text-slate-500"
          >
            Workspace
          </p>

          <nav
            aria-label="Workspace"
            className="space-y-1.5"
          >
            {navigation.map((item) => {
              const Icon = item.icon;

              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3
                    rounded-lg px-3 py-3 text-sm font-medium
                    transition-colors duration-200
                    ${
                      active
                        ? "bg-indigo-500/15 text-indigo-300"
                        : "text-slate-400 hover:bg-slate-800/70 hover:text-white"
                    }`}
                >
                  <Icon size={19} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Tools section */}

        <div className="mt-6 px-4">
          <div className="mb-5 border-t border-slate-800" />

          <p
            className="mb-4 px-3 text-xs font-semibold
              uppercase tracking-widest text-slate-500"
          >
            Tools
          </p>

          <nav
            aria-label="Tools"
            className="space-y-1.5"
          >
            {tools.map((item) => {
              const Icon = item.icon;

              const active =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between
                    rounded-lg px-3 py-3 text-sm font-medium
                    transition-colors duration-200
                    ${
                      active
                        ? "bg-indigo-500/15 text-indigo-300"
                        : "text-slate-400 hover:bg-slate-800/70 hover:text-white"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={19} />
                    {item.name}
                  </div>

                  <span
                    className="rounded-md border
                      border-indigo-400/20
                      bg-indigo-500/10 px-1.5 py-0.5
                      text-[9px] font-semibold
                      uppercase tracking-wide
                      text-indigo-300"
                  >
                    New
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar footer */}

        <div className="mt-auto p-4 pt-8">
          <div
            className="rounded-xl border border-slate-800
              bg-slate-900/60 p-4"
          >
            <div
              className="mb-2 flex items-center gap-2
                text-sm font-medium text-slate-300"
            >
              <Database
                size={16}
                className="text-indigo-400"
              />

              Demo Dataset
            </div>

            <p className="text-xs leading-relaxed text-slate-500">
              Explore illustrative AI model specifications,
              pricing and benchmark results.
            </p>
          </div>

          <p className="mt-4 text-center text-xs text-slate-600">
            OneAtlas · v2.0
          </p>
        </div>
      </aside>
    </>
  );
}