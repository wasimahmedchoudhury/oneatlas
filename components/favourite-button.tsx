"use client";

import { Heart } from "lucide-react";
import { useSyncExternalStore } from "react";

export type FavouriteModel = {
  name: string;
  slug: string;
};

const STORAGE_KEY = "oneatlas-favourites";
const CHANGE_EVENT = "oneatlas-favourites-changed";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getSnapshot() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function parseFavourites(value: string): FavouriteModel[] {
  try {
    const data: unknown = JSON.parse(value);

    if (!Array.isArray(data)) return [];

    return data.filter(
      (item): item is FavouriteModel =>
        item !== null &&
        typeof item === "object" &&
        typeof item.name === "string" &&
        typeof item.slug === "string"
    );
  } catch {
    return [];
  }
}

export function useFavourites() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => "[]"
  );

  return parseFavourites(snapshot);
}

export function toggleFavourite(model: FavouriteModel) {
  const favourites = parseFavourites(getSnapshot());

  const exists = favourites.some(
    (item) => item.slug === model.slug
  );

  const updated = exists
    ? favourites.filter((item) => item.slug !== model.slug)
    : [...favourites, model];

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updated)
    );

    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    window.alert(
      "Unable to save favourites. Please allow browser storage."
    );
  }
}

export default function FavouriteButton({
  name,
  slug,
}: FavouriteModel) {
  const favourites = useFavourites();

  const isFavourite = favourites.some(
    (item) => item.slug === slug
  );

  return (
    <button
      type="button"
      onClick={() => toggleFavourite({ name, slug })}
      aria-label={
        isFavourite
          ? `Remove ${name} from favourites`
          : `Add ${name} to favourites`
      }
      aria-pressed={isFavourite}
      title={
        isFavourite
          ? "Remove from favourites"
          : "Add to favourites"
      }
      className={`inline-flex h-9 w-9 shrink-0 items-center
        justify-center rounded-lg border transition-all
        duration-200 hover:scale-105
        ${
          isFavourite
            ? "border-pink-500/30 bg-pink-500/15 text-pink-400"
            : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-pink-500/30 hover:text-pink-400"
        }`}
    >
      <Heart
        size={17}
        fill={isFavourite ? "currentColor" : "none"}
      />
    </button>
  );
}