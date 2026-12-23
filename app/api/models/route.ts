
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma/client";
import {
  api,
  ok,
  ApiError,
  modelInclude,
  positiveInteger,
  readModelType,
} from "@/lib/api";

export async function GET(request: Request) {
  return api(async () => {
    const params = new URL(request.url).searchParams;

    const q = (params.get("q") ?? "").trim();
    const lab = params.get("lab");
    const provider = params.get("provider");
    const capability = params.get("capability");
    const type = readModelType(params.get("type"));
    const sort = params.get("sort") ?? "newest";

    const page = positiveInteger(params.get("page"), 1, 100000);
    const limit = positiveInteger(params.get("limit"), 12, 100);
    const offset = (page - 1) * limit;

    if (q.length > 100) {
      throw new ApiError(400, "Search query is too long");
    }

    const conditions: Prisma.Sql[] = [Prisma.sql`TRUE`];

    if (q) {
      conditions.push(Prisma.sql`
        (
          strpos(lower(m.name), lower(${q})) > 0
          OR strpos(lower(coalesce(m.description, '')), lower(${q})) > 0
          OR EXISTS (
            SELECT 1 FROM labs l
            WHERE l.id = m."labId"
              AND strpos(lower(l.name), lower(${q})) > 0
          )
        )
      `);
    }

    if (lab) {
      conditions.push(Prisma.sql`
        EXISTS (
          SELECT 1 FROM labs l
          WHERE l.id = m."labId"
            AND l.slug = ${lab}
        )
      `);
    }

    if (provider) {
      conditions.push(Prisma.sql`
        EXISTS (
          SELECT 1
          FROM model_providers mp
          JOIN providers p ON p.id = mp."providerId"
          WHERE mp."modelId" = m.id
            AND p.slug = ${provider}
            AND mp."isAvailable" = TRUE
            AND p."isActive" = TRUE
        )
      `);
    }

    if (capability) {
      conditions.push(Prisma.sql`
        EXISTS (
          SELECT 1
          FROM model_capabilities mc
          JOIN capabilities c ON c.id = mc."capabilityId"
          WHERE mc."modelId" = m.id
            AND c.slug = ${capability}
        )
      `);
    }

    if (type) {
      conditions.push(
        Prisma.sql`m."modelType"::text = ${type}`
      );
    }

    const where = Prisma.join(conditions, " AND ");

    // When filtering by provider, compare prices
    // from that provider only.
    const providerCondition = provider
      ? Prisma.sql`AND p.slug = ${provider}`
      : Prisma.empty;

    const sorting: Record<string, Prisma.Sql> = {
      newest: Prisma.sql`m."releaseDate" DESC NULLS LAST`,
      oldest: Prisma.sql`m."releaseDate" ASC NULLS LAST`,
      context: Prisma.sql`m."contextWindow" DESC NULLS LAST`,
      input_price: Prisma.sql`prices.min_input ASC NULLS LAST`,
      output_price: Prisma.sql`prices.min_output ASC NULLS LAST`,
      name: Prisma.sql`m.name ASC`,
    };

    if (!Object.hasOwn(sorting, sort)) {
      throw new ApiError(400, "Invalid sort option");
    }

    const [rows, counts] = await Promise.all([
      prisma.$queryRaw<
        {
          id: string;
          minInputPrice: number | null;
          minOutputPrice: number | null;
        }[]
      >(Prisma.sql`
        SELECT
          m.id,
          prices.min_input::double precision AS "minInputPrice",
          prices.min_output::double precision AS "minOutputPrice"
        FROM models m
        LEFT JOIN LATERAL (
          SELECT
            MIN(mp."inputPricePerMillion") AS min_input,
            MIN(mp."outputPricePerMillion") AS min_output
          FROM model_providers mp
          JOIN providers p ON p.id = mp."providerId"
          WHERE mp."modelId" = m.id
            AND mp."isAvailable" = TRUE
            AND p."isActive" = TRUE
            AND mp.currency = 'USD'
            ${providerCondition}
        ) prices ON TRUE
        WHERE ${where}
        ORDER BY ${sorting[sort]}, m.id ASC
        LIMIT ${limit} OFFSET ${offset}
      `),

      prisma.$queryRaw<{ total: number }[]>(Prisma.sql`
        SELECT COUNT(*)::int AS total
        FROM models m
        WHERE ${where}
      `),
    ]);

    const records = await prisma.model.findMany({
      where: {
        id: { in: rows.map((row) => row.id) },
      },
      include: modelInclude,
    });

    const recordMap = new Map(
      records.map((model) => [model.id, model])
    );

    const data = rows.flatMap((row) => {
      const model = recordMap.get(row.id);

      if (!model) return [];

      return [{
        ...model,
        minInputPrice: row.minInputPrice,
        minOutputPrice: row.minOutputPrice,
      }];
    });

    const total = counts[0]?.total ?? 0;

    return ok(data, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      priceCurrency: "USD",
      priceUnit: "per million tokens",
    });
  });
}
