
import "dotenv/config";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../lib/generated/prisma/client";
import type { ModelType } from "../lib/generated/prisma/enums";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing from .env");
}

const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

const labs = [
  { name: "OpenAI", slug: "openai", website: "https://openai.com" },
  { name: "Anthropic", slug: "anthropic", website: "https://anthropic.com" },
  { name: "Google DeepMind", slug: "google", website: "https://deepmind.google" },
  { name: "Meta AI", slug: "meta", website: "https://ai.meta.com" },
  { name: "Mistral AI", slug: "mistral", website: "https://mistral.ai" },
  { name: "DeepSeek", slug: "deepseek", website: "https://deepseek.com" },
  { name: "Qwen", slug: "qwen", website: "https://qwenlm.github.io" },
  { name: "Cohere", slug: "cohere", website: "https://cohere.com" },
];

const providers = [
  { name: "OpenAI API", slug: "openai", website: "https://platform.openai.com" },
  { name: "Anthropic API", slug: "anthropic", website: "https://console.anthropic.com" },
  { name: "Google AI", slug: "google", website: "https://ai.google.dev" },
  { name: "Meta AI", slug: "meta", website: "https://ai.meta.com" },
  { name: "Mistral La Plateforme", slug: "mistral", website: "https://console.mistral.ai" },
  { name: "DeepSeek API", slug: "deepseek", website: "https://platform.deepseek.com" },
  { name: "Alibaba Cloud", slug: "qwen", website: "https://alibabacloud.com" },
  { name: "Cohere API", slug: "cohere", website: "https://cohere.com" },
  { name: "OpenRouter", slug: "openrouter", website: "https://openrouter.ai" },
];

const capabilities = [
  { name: "Reasoning", slug: "reasoning" },
  { name: "Vision", slug: "vision" },
  { name: "Tool Calling", slug: "tool-calling" },
  { name: "JSON Mode", slug: "json-mode" },
  { name: "Code Generation", slug: "coding" },
  { name: "Multilingual", slug: "multilingual" },
];

const modalities = [
  { name: "Text", slug: "text" },
  { name: "Image", slug: "image" },
  { name: "Audio", slug: "audio" },
  { name: "Video", slug: "video" },
];

const benchmarks = [
  {
    name: "MMLU",
    slug: "mmlu",
    category: "KNOWLEDGE",
    description: "General knowledge evaluation. Demo scores only.",
  },
  {
    name: "HumanEval",
    slug: "humaneval",
    category: "CODING",
    description: "Programming evaluation. Demo scores only.",
  },
  {
    name: "GSM8K",
    slug: "gsm8k",
    category: "MATH",
    description: "Mathematics evaluation. Demo scores only.",
  },
  {
    name: "GPQA",
    slug: "gpqa",
    category: "REASONING",
    description: "Advanced reasoning evaluation. Demo scores only.",
  },
] as const;

// Each row contains:
// lab, model name, slug, model type,
// context window, input price, output price, open weights

type DemoModel = [
  string,
  string,
  string,
  ModelType,
  number,
  number,
  number | null,
  boolean
];

const models: DemoModel[] = [
  // OpenAI
  ["openai", "GPT-4o", "gpt-4o", "MULTIMODAL", 128000, 2.5, 10, false],
  ["openai", "GPT-4o Mini", "gpt-4o-mini", "MULTIMODAL", 128000, 0.15, 0.6, false],
  ["openai", "GPT-4.1", "gpt-4-1", "MULTIMODAL", 1000000, 2, 8, false],
  ["openai", "Text Embedding 3 Small", "text-embedding-3-small", "EMBEDDING", 8192, 0.02, null, false],

  // Anthropic
  ["anthropic", "Claude 3 Opus", "claude-3-opus", "MULTIMODAL", 200000, 15, 75, false],
  ["anthropic", "Claude 3 Haiku", "claude-3-haiku", "MULTIMODAL", 200000, 0.25, 1.25, false],
  ["anthropic", "Claude 3.5 Sonnet", "claude-3-5-sonnet", "MULTIMODAL", 200000, 3, 15, false],
  ["anthropic", "Claude 3.7 Sonnet", "claude-3-7-sonnet", "MULTIMODAL", 200000, 3, 15, false],

  // Google
  ["google", "Gemini 1.5 Pro", "gemini-1-5-pro", "MULTIMODAL", 2000000, 1.25, 5, false],
  ["google", "Gemini 1.5 Flash", "gemini-1-5-flash", "MULTIMODAL", 1000000, 0.075, 0.3, false],
  ["google", "Gemini 2.0 Flash", "gemini-2-0-flash", "MULTIMODAL", 1000000, 0.1, 0.4, false],
  ["google", "Gemini 2.5 Pro", "gemini-2-5-pro", "MULTIMODAL", 1000000, 1.25, 10, false],

  // Meta
  ["meta", "Llama 3.1 8B", "llama-3-1-8b", "CHAT", 128000, 0.05, 0.08, true],
  ["meta", "Llama 3.1 70B", "llama-3-1-70b", "CHAT", 128000, 0.4, 0.4, true],
  ["meta", "Llama 3.1 405B", "llama-3-1-405b", "CHAT", 128000, 2, 2, true],
  ["meta", "Llama 3.3 70B", "llama-3-3-70b", "CHAT", 128000, 0.3, 0.4, true],

  // Mistral
  ["mistral", "Mistral Large", "mistral-large", "CHAT", 128000, 2, 6, false],
  ["mistral", "Mistral Small", "mistral-small", "CHAT", 32000, 0.2, 0.6, true],
  ["mistral", "Codestral", "codestral", "CHAT", 256000, 0.3, 0.9, false],
  ["mistral", "Pixtral 12B", "pixtral-12b", "MULTIMODAL", 128000, 0.15, 0.15, true],

  // DeepSeek
  ["deepseek", "DeepSeek V2", "deepseek-v2", "CHAT", 128000, 0.14, 0.28, true],
  ["deepseek", "DeepSeek V3", "deepseek-v3", "CHAT", 128000, 0.27, 1.1, true],
  ["deepseek", "DeepSeek R1", "deepseek-r1", "CHAT", 128000, 0.55, 2.19, true],
  ["deepseek", "DeepSeek Coder V2", "deepseek-coder-v2", "CHAT", 128000, 0.2, 0.6, true],

  // Qwen
  ["qwen", "Qwen 2.5 7B", "qwen-2-5-7b", "CHAT", 32768, 0.05, 0.1, true],
  ["qwen", "Qwen 2.5 72B", "qwen-2-5-72b", "CHAT", 128000, 0.4, 0.4, true],
  ["qwen", "Qwen 2.5 Coder", "qwen-2-5-coder", "CHAT", 128000, 0.1, 0.2, true],

  // Cohere
  ["cohere", "Command R", "command-r", "CHAT", 128000, 0.15, 0.6, false],
  ["cohere", "Command R Plus", "command-r-plus", "CHAT", 128000, 2.5, 10, false],
  ["cohere", "Embed v3", "cohere-embed-v3", "EMBEDDING", 512, 0.1, null, false],
];

async function main() {
  console.log("Starting OneAtlas demo database seeding...");

  for (const lab of labs) {
    await prisma.lab.upsert({
      where: { slug: lab.slug },
      update: lab,
      create: lab,
    });
  }

  console.log("AI labs seeded.");

  for (const provider of providers) {
    await prisma.provider.upsert({
      where: { slug: provider.slug },
      update: provider,
      create: provider,
    });
  }

  console.log("Providers seeded.");

  for (const capability of capabilities) {
    await prisma.capability.upsert({
      where: { slug: capability.slug },
      update: capability,
      create: capability,
    });
  }

  for (const modality of modalities) {
    await prisma.modality.upsert({
      where: { slug: modality.slug },
      update: modality,
      create: modality,
    });
  }

  for (const benchmark of benchmarks) {
    await prisma.benchmark.upsert({
      where: { slug: benchmark.slug },
      update: benchmark,
      create: benchmark,
    });
  }

  console.log("Capabilities, modalities and benchmarks seeded.");

  const labRecords = await prisma.lab.findMany();
  const providerRecords = await prisma.provider.findMany();
  const capabilityRecords = await prisma.capability.findMany();
  const modalityRecords = await prisma.modality.findMany();
  const benchmarkRecords = await prisma.benchmark.findMany();

  for (const [index, row] of models.entries()) {
    const [
      labSlug,
      name,
      slug,
      modelType,
      contextWindow,
      inputPrice,
      outputPrice,
      openWeights,
    ] = row;

    const lab = labRecords.find((item) => item.slug === labSlug)!;

    const modelData = {
      name,
      slug,
      description:
        `${name}, developed by ${lab.name}. ` +
        "Illustrative demo record; specifications and prices are not verified.",
      modelType,
      contextWindow,
      openWeights,
      labId: lab.id,
      releaseDate: new Date(Date.UTC(2024 + (index % 2), index % 12, 15)),
      maxOutputTokens: modelType === "EMBEDDING" ? null : 4096,
    };

    const model = await prisma.model.upsert({
      where: { slug },
      update: modelData,
      create: modelData,
    });

    const providerSlugs = [labSlug];

    if (modelType !== "EMBEDDING") {
      providerSlugs.push("openrouter");
    }

    for (const providerSlug of providerSlugs) {
      const provider = providerRecords.find(
        (item) => item.slug === providerSlug
      )!;

      const multiplier = providerSlug === "openrouter" ? 1.1 : 1;

      const pricing = {
        inputPricePerMillion: (inputPrice * multiplier).toFixed(6),
        outputPricePerMillion:
          outputPrice === null
            ? null
            : (outputPrice * multiplier).toFixed(6),
        currency: "USD",
        isAvailable: true,
      };

      await prisma.modelProvider.upsert({
        where: {
          modelId_providerId: {
            modelId: model.id,
            providerId: provider.id,
          },
        },
        update: pricing,
        create: {
          modelId: model.id,
          providerId: provider.id,
          ...pricing,
        },
      });
    }

    const supportedCapabilities: string[] = ["multilingual"];

    if (modelType !== "EMBEDDING") {
      supportedCapabilities.push("coding", "json-mode");

      if (index % 3 !== 0) {
        supportedCapabilities.push("tool-calling");
      }

      if (index % 2 === 0) {
        supportedCapabilities.push("reasoning");
      }
    }

    if (modelType === "MULTIMODAL") {
      supportedCapabilities.push("vision");
    }

    for (const capabilitySlug of supportedCapabilities) {
      const capability = capabilityRecords.find(
        (item) => item.slug === capabilitySlug
      )!;

      await prisma.modelCapability.upsert({
        where: {
          modelId_capabilityId: {
            modelId: model.id,
            capabilityId: capability.id,
          },
        },
        update: {},
        create: {
          modelId: model.id,
          capabilityId: capability.id,
        },
      });
    }

    const inputModalities = ["text"];

    if (modelType === "MULTIMODAL") {
      inputModalities.push("image");

      if (labSlug === "google") {
        inputModalities.push("audio", "video");
      }
    }

    for (const modalitySlug of inputModalities) {
      const modality = modalityRecords.find(
        (item) => item.slug === modalitySlug
      )!;

      await prisma.modelModality.upsert({
        where: {
          modelId_modalityId_direction: {
            modelId: model.id,
            modalityId: modality.id,
            direction: "INPUT",
          },
        },
        update: {},
        create: {
          modelId: model.id,
          modalityId: modality.id,
          direction: "INPUT",
        },
      });
    }

    if (modelType !== "EMBEDDING") {
      const text = modalityRecords.find(
        (item) => item.slug === "text"
      )!;

      await prisma.modelModality.upsert({
        where: {
          modelId_modalityId_direction: {
            modelId: model.id,
            modalityId: text.id,
            direction: "OUTPUT",
          },
        },
        update: {},
        create: {
          modelId: model.id,
          modalityId: text.id,
          direction: "OUTPUT",
        },
      });

      for (const [benchmarkIndex, benchmark] of benchmarkRecords.entries()) {
        // Synthetic percentage, not a published benchmark result.
        const score = 50 + ((index * 17 + benchmarkIndex * 11) % 490) / 10;

        const benchmarkData = {
          modelId: model.id,
          benchmarkId: benchmark.id,
          score,
          scoreUnit: "%",
          evaluatedAt: new Date("2025-06-01T00:00:00Z"),
          notes: "Synthetic demonstration score. Not a published evaluation.",
        };

        await prisma.modelBenchmark.upsert({
          where: {
            id: `demo-${slug}-${benchmark.slug}`,
          },
          update: benchmarkData,
          create: {
            id: `demo-${slug}-${benchmark.slug}`,
            ...benchmarkData,
          },
        });
      }
    }

    console.log(`Seeded model: ${name}`);
  }

  console.log("\nDatabase seeding completed successfully!");

  console.table({
    labs: await prisma.lab.count(),
    providers: await prisma.provider.count(),
    models: await prisma.model.count(),
    capabilities: await prisma.capability.count(),
    modalities: await prisma.modality.count(),
    benchmarks: await prisma.benchmark.count(),
    modelProviders: await prisma.modelProvider.count(),
    benchmarkResults: await prisma.modelBenchmark.count(),
  });
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
