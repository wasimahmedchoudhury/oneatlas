
import type {
  AIModel,
  ApiResponse,
  Lab,
  Provider,
  Benchmark,
} from "./types";

export async function fetchApi<T>(
  endpoint: string,
  signal?: AbortSignal
): Promise<ApiResponse<T>> {
  const response = await fetch(endpoint, {
    cache: "no-store",
    signal,
  });

  const result: ApiResponse<T> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.error || "Failed to fetch data");
  }

  return result;
}

export function getModels(
  params = "",
  signal?: AbortSignal
) {
  return fetchApi<AIModel[]>(
    `/api/models${params ? `?${params}` : ""}`,
    signal
  );
}

export function getModel(slug: string) {
  return fetchApi<AIModel>(
    `/api/models/${encodeURIComponent(slug)}`
  );
}

export function getLabs() {
  return fetchApi<Lab[]>("/api/labs");
}

export function getProviders() {
  return fetchApi<Provider[]>("/api/providers");
}

export function getBenchmarks() {
  return fetchApi<Benchmark[]>("/api/benchmarks");
}

export function getRankings<T>(params = "") {
  return fetchApi<T>(
    `/api/rankings${params ? `?${params}` : ""}`
  );
}

export function compareModels(slugs: string[]) {
  const params = new URLSearchParams({
    models: slugs.join(","),
  });

  return fetchApi<AIModel[]>(
    `/api/compare?${params.toString()}`
  );
}

export function getFilters<T>() {
  return fetchApi<T>("/api/filters");
}
