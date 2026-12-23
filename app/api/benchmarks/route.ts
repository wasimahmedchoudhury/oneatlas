
import { prisma } from "@/lib/prisma";
import { BenchmarkCategory } from "@/lib/generated/prisma/enums";
import { api, ok, ApiError } from "@/lib/api";

export async function GET(request: Request) {
  return api(async () => {
    const params = new URL(request.url).searchParams;
    const category = params.get("category")?.toUpperCase();

    if (
      category &&
      !Object.values(BenchmarkCategory).includes(
        category as BenchmarkCategory
      )
    ) {
      throw new ApiError(400, "Invalid benchmark category");
    }

    const benchmarks = await prisma.benchmark.findMany({
      where: category
        ? { category: category as BenchmarkCategory }
        : {},
      include: {
        _count: {
          select: { results: true },
        },
      },
      orderBy: { name: "asc" },
    });

    return ok(benchmarks, {
      total: benchmarks.length,
    });
  });
}
