-- CreateEnum
CREATE TYPE "ModelType" AS ENUM ('CHAT', 'EMBEDDING', 'IMAGE', 'AUDIO', 'VIDEO', 'MULTIMODAL', 'RERANKING');

-- CreateEnum
CREATE TYPE "ModelStatus" AS ENUM ('ACTIVE', 'PREVIEW', 'DEPRECATED');

-- CreateEnum
CREATE TYPE "LabKind" AS ENUM ('AI_COMPANY', 'RESEARCH_LAB', 'ORGANIZATION');

-- CreateEnum
CREATE TYPE "ModalityDirection" AS ENUM ('INPUT', 'OUTPUT');

-- CreateEnum
CREATE TYPE "BenchmarkCategory" AS ENUM ('GENERAL', 'KNOWLEDGE', 'REASONING', 'MATH', 'CODING', 'MULTIMODAL', 'INSTRUCTION_FOLLOWING');

-- CreateTable
CREATE TABLE "labs" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "kind" "LabKind" NOT NULL DEFAULT 'AI_COMPANY',
    "description" TEXT,
    "website" TEXT,
    "logoUrl" TEXT,
    "country" TEXT,
    "foundedYear" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "labs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "providers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "website" TEXT,
    "logoUrl" TEXT,
    "country" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "models" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "modelType" "ModelType" NOT NULL DEFAULT 'CHAT',
    "status" "ModelStatus" NOT NULL DEFAULT 'ACTIVE',
    "releaseDate" TIMESTAMP(3),
    "version" TEXT,
    "contextWindow" INTEGER,
    "maxOutputTokens" INTEGER,
    "knowledgeCutoff" TEXT,
    "openWeights" BOOLEAN NOT NULL DEFAULT false,
    "license" TEXT,
    "labId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "models_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_providers" (
    "id" TEXT NOT NULL,
    "modelId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "apiModelId" TEXT,
    "docsUrl" TEXT,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "inputPricePerMillion" DECIMAL(12,6),
    "outputPricePerMillion" DECIMAL(12,6),
    "currency" VARCHAR(3) NOT NULL DEFAULT 'USD',
    "contextWindowOverride" INTEGER,
    "maxOutputOverride" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "model_providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "capabilities" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "capabilities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_capabilities" (
    "modelId" TEXT NOT NULL,
    "capabilityId" TEXT NOT NULL,

    CONSTRAINT "model_capabilities_pkey" PRIMARY KEY ("modelId","capabilityId")
);

-- CreateTable
CREATE TABLE "modalities" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "modalities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_modalities" (
    "modelId" TEXT NOT NULL,
    "modalityId" TEXT NOT NULL,
    "direction" "ModalityDirection" NOT NULL,

    CONSTRAINT "model_modalities_pkey" PRIMARY KEY ("modelId","modalityId","direction")
);

-- CreateTable
CREATE TABLE "benchmarks" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "category" "BenchmarkCategory" NOT NULL,
    "description" TEXT,
    "sourceUrl" TEXT,
    "higherIsBetter" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "benchmarks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_benchmarks" (
    "id" TEXT NOT NULL,
    "modelId" TEXT NOT NULL,
    "benchmarkId" TEXT NOT NULL,
    "score" DECIMAL(12,4) NOT NULL,
    "scoreUnit" VARCHAR(32),
    "sampleCount" INTEGER,
    "sourceUrl" TEXT,
    "notes" TEXT,
    "evaluatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_benchmarks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "labs_slug_key" ON "labs"("slug");

-- CreateIndex
CREATE INDEX "labs_kind_idx" ON "labs"("kind");

-- CreateIndex
CREATE UNIQUE INDEX "providers_slug_key" ON "providers"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "models_slug_key" ON "models"("slug");

-- CreateIndex
CREATE INDEX "models_modelType_status_idx" ON "models"("modelType", "status");

-- CreateIndex
CREATE INDEX "models_labId_idx" ON "models"("labId");

-- CreateIndex
CREATE INDEX "models_releaseDate_idx" ON "models"("releaseDate");

-- CreateIndex
CREATE INDEX "model_providers_providerId_isAvailable_idx" ON "model_providers"("providerId", "isAvailable");

-- CreateIndex
CREATE UNIQUE INDEX "model_providers_modelId_providerId_key" ON "model_providers"("modelId", "providerId");

-- CreateIndex
CREATE UNIQUE INDEX "capabilities_slug_key" ON "capabilities"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "modalities_slug_key" ON "modalities"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "benchmarks_name_key" ON "benchmarks"("name");

-- CreateIndex
CREATE UNIQUE INDEX "benchmarks_slug_key" ON "benchmarks"("slug");

-- CreateIndex
CREATE INDEX "benchmarks_category_idx" ON "benchmarks"("category");

-- CreateIndex
CREATE INDEX "model_benchmarks_modelId_benchmarkId_idx" ON "model_benchmarks"("modelId", "benchmarkId");

-- CreateIndex
CREATE INDEX "model_benchmarks_benchmarkId_score_idx" ON "model_benchmarks"("benchmarkId", "score");

-- CreateIndex
CREATE INDEX "model_benchmarks_evaluatedAt_idx" ON "model_benchmarks"("evaluatedAt");

-- AddForeignKey
ALTER TABLE "models" ADD CONSTRAINT "models_labId_fkey" FOREIGN KEY ("labId") REFERENCES "labs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_providers" ADD CONSTRAINT "model_providers_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "models"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_providers" ADD CONSTRAINT "model_providers_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_capabilities" ADD CONSTRAINT "model_capabilities_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "models"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_capabilities" ADD CONSTRAINT "model_capabilities_capabilityId_fkey" FOREIGN KEY ("capabilityId") REFERENCES "capabilities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_modalities" ADD CONSTRAINT "model_modalities_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "models"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_modalities" ADD CONSTRAINT "model_modalities_modalityId_fkey" FOREIGN KEY ("modalityId") REFERENCES "modalities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_benchmarks" ADD CONSTRAINT "model_benchmarks_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "models"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_benchmarks" ADD CONSTRAINT "model_benchmarks_benchmarkId_fkey" FOREIGN KEY ("benchmarkId") REFERENCES "benchmarks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
