
export interface Lab {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  website: string | null;
  logoUrl: string | null;
  country: string | null;
  foundedYear: number | null;
}

export interface Provider {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  description: string | null;
  logoUrl: string | null;
  isActive: boolean;
}

export interface Capability {
  id: string;
  name: string;
  slug: string;
}

export interface Modality {
  id: string;
  name: string;
  slug: string;
}

export interface Benchmark {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  higherIsBetter: boolean;
}

export interface ModelProvider {
  id: string;
  providerId: string;
  inputPricePerMillion: string | null;
  outputPricePerMillion: string | null;
  currency: string;
  isAvailable: boolean;
  provider: Provider;
}

export interface ModelBenchmark {
  id: string;
  score: string;
  scoreUnit: string | null;
  evaluatedAt: string;
  benchmark: Benchmark;
}

export interface AIModel {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  modelType: string;
  status: string;
  releaseDate: string | null;
  contextWindow: number | null;
  maxOutputTokens: number | null;
  openWeights: boolean;
  license: string | null;
  lab: Lab | null;
  providers: ModelProvider[];
  capabilities: {
    capability: Capability;
  }[];
  modalities: {
    modality: Modality;
    direction: "INPUT" | "OUTPUT";
  }[];
  benchmarkResults: ModelBenchmark[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  meta?: {
    dataset?: string;
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}
