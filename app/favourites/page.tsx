"use client";

import Link from "next/link";
import {
  Heart,
  ArrowUpRight,
  Layers3,
  Bookmark,
} from "lucide-react";

import FavouriteButton, {
  useFavourites,
} from "../../components/favourite-button";

export default function FavouritesPage() {
  const favourites = useFavourites();

  return (
    <div className="mx-auto max-w-7xl space-y-6 text-slate-100">

      {/* Header */}

      <section
        className="relative overflow-hidden rounded-2xl
          border border-indigo-400/15
          bg-gradient-to-br from-[#111b35]
          via-[#19182f] to-[#32194b]
          p-6 sm:p-8"
      >
        <div
          className="pointer-events-none absolute
            -right-16 -top-20 h-72 w-72 rounded-full
            bg-pink-500/10 blur-3xl"
        />

        <div className="relative">
          <div
            className="mb-4 flex items-center gap-2
              text-sm font-medium text-pink-300"
          >
            <Heart size={20} />
            Personal Collection
          </div>

          <h1
            className="text-3xl font-bold tracking-tight
              sm:text-4xl"
          >
            Favourite{" "}
            <span
              className="bg-gradient-to-r from-indigo-400
                to-pink-400 bg-clip-text text-transparent"
            >
              AI Models
            </span>
          </h1>

          <p
            className="mt-3 max-w-2xl text-sm
              leading-7 text-slate-400 sm:text-base"
          >
            Keep your preferred AI models together and
            quickly access their specifications, pricing
            and benchmark results.
          </p>
        </div>
      </section>

      {/* Favourite count */}

      <div
        className="flex flex-wrap items-center
          justify-between gap-4"
      >
        <div className="flex items-center gap-2">
          <Bookmark size={20} className="text-indigo-400" />

          <h2 className="text-lg font-semibold">
            Saved Models
          </h2>

          <span
            className="rounded-lg border border-indigo-400/20
              bg-indigo-500/10 px-3 py-1
              text-sm text-indigo-300"
          >
            {favourites.length}
          </span>
        </div>

        <Link
          href="/models"
          className="inline-flex items-center gap-2
            rounded-xl bg-indigo-600 px-4 py-3
            text-sm font-medium text-white
            transition hover:bg-indigo-500"
        >
          <Layers3 size={17} />
          Explore Models
        </Link>
      </div>

      {/* Empty state */}

      {favourites.length === 0 ? (
        <section
          className="flex min-h-80 flex-col items-center
            justify-center rounded-2xl border
            border-dashed border-slate-700
            bg-[#101521] p-8 text-center"
        >
          <div
            className="mb-5 flex h-20 w-20
              items-center justify-center rounded-2xl
              border border-pink-400/15 bg-pink-500/10"
          >
            <Heart size={36} className="text-pink-400" />
          </div>

          <h2 className="text-xl font-semibold">
            No favourites yet
          </h2>

          <p
            className="mt-3 max-w-md text-sm
              leading-6 text-slate-400"
          >
            Click the heart icon on any model in the
            model directory to save it here.
          </p>

          <Link
            href="/models"
            className="mt-6 inline-flex items-center
              gap-2 rounded-xl bg-gradient-to-r
              from-indigo-600 to-purple-600
              px-5 py-3 text-sm font-semibold
              text-white transition hover:opacity-90"
          >
            Discover AI Models
            <ArrowUpRight size={18} />
          </Link>
        </section>
      ) : (
        <div
          className="grid grid-cols-1 gap-5
            md:grid-cols-2 xl:grid-cols-3"
        >
          {favourites.map((model) => (
            <article
              key={model.slug}
              className="group rounded-2xl border
                border-white/10 bg-[#101521] p-5
                transition-all duration-200
                hover:border-indigo-400/40
                hover:shadow-lg hover:shadow-indigo-500/5"
            >
              <div
                className="flex items-start
                  justify-between gap-4"
              >
                <div
                  className="flex h-12 w-12
                    items-center justify-center
                    rounded-xl border border-indigo-400/20
                    bg-indigo-500/10 text-xl font-bold
                    text-indigo-300"
                >
                  {model.name.charAt(0).toUpperCase()}
                </div>

                <FavouriteButton
                  name={model.name}
                  slug={model.slug}
                />
              </div>

              <h3
                className="mt-5 break-words
                  text-lg font-semibold"
              >
                {model.name}
              </h3>

              <p
                className="mt-2 flex items-center
                  gap-2 text-xs text-pink-300"
              >
                <Heart size={14} fill="currentColor" />
                Saved to favourites
              </p>

              <div className="mt-5 border-t border-white/10 pt-4">
                <Link
                  href={`/models/${encodeURIComponent(model.slug)}`}
                  className="flex items-center
                    justify-between text-sm
                    font-medium text-indigo-300
                    hover:text-indigo-200"
                >
                  View model details

                  <ArrowUpRight
                    size={18}
                    className="transition-transform
                      group-hover:-translate-y-0.5
                      group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Storage information */}

      <div
        className="rounded-xl border border-white/10
          bg-[#101521] p-4 text-sm text-slate-400"
      >
        Your favourites are saved locally in this browser.
        No account is required.
      </div>
    </div>
  );
}