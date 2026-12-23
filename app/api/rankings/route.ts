
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma/client";

import {
  api,
  ok,
  ApiError,
  positiveInteger,
  readModelType,
} from "@/lib/api";

export async function GET(request: Request) {
  return api(async () => {
    const params = new URL(request.url).searchParams;

    const benchmarkSlug = params.get("benchmark") ?? "mmlu";
    const type = readModelType(params.get("type"));
    const limit = positiveInteger(params.get("limit"), 30, 100);

    const benchmark = await prisma.benchmark.findUnique({
      where: { slug: benchmarkSlug },
    });

    if (!benchmark) {
      throw new ApiError(404, "Benchmark not found");
    }

    const typeCondition = type
      ? Prisma.sql`AND m."modelType"::text = ${type}`
      : Prisma.empty;

    const direction = benchmark.higherIsBetter
      ? Prisma.sql`DESC`
      : Prisma.sql`ASC`;

    const rows = await prisma.$queryRaw<
      {
        modelId: string;
        name: string;
        slug: string;
        labName: string | null;
        score: number;
        scoreUnit: string;
        evaluatedAt: Date;
      }[]
    >(Prisma.sql`
      WITH latest AS (
        SELECT DISTINCT ON (mb."modelId")
          mb."modelId",
          mb.score,
          mb."scoreUnit",
          mb."evaluatedAt"
        FROM model_benchmarks mb
        WHERE mb."benchmarkId" = ${benchmark.id}
          AND mb."scoreUnit" = '%'
        ORDER BY
          mb."modelId",
          mb."evaluatedAt" DESC,
          mb.id ASC
      )
      SELECT
        latest."modelId",
        m.name,
        m.slug,
        l.name AS "labName",
        latest.score::double precision AS score,
        latest."scoreUnit",
        latest."evaluatedAt"
      FROM latest
      JOIN models m ON m.id = latest."modelId"
      LEFT JOIN labs l ON l.id = m."labId"
      WHERE TRUE
        ${typeCondition}
      ORDER BY latest.score ${direction}, m.id ASC
      LIMIT ${limit}
    `);

    const rankings = rows.map((row, index) => ({
      rank: index + 1,
      ...row,
    }));

    return ok(rankings, {
      benchmark: benchmark.name,
      benchmarkSlug: benchmark.slug,
      higherIsBetter: benchmark.higherIsBetter,
      scoreUnit: "%",
      totalReturned: rankings.length,
    });
  });
}
