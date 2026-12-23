
import { prisma } from "@/lib/prisma";
import { api, ok, ApiError, modelInclude } from "@/lib/api";

export async function GET(request: Request) {
  return api(async () => {
    const params = new URL(request.url).searchParams;

    const slugs = [
      ...new Set(
        (params.get("models") ?? "")
          .split(",")
          .map((slug) => slug.trim())
          .filter(Boolean)
      ),
    ];

    if (slugs.length < 2 || slugs.length > 4) {
      throw new ApiError(
        400,
        "Select between 2 and 4 different models"
      );
    }

    const models = await prisma.model.findMany({
      where: {
        slug: { in: slugs },
      },
      include: modelInclude,
    });

    const modelMap = new Map(
      models.map((model) => [model.slug, model])
    );

    const missing = slugs.filter(
      (slug) => !modelMap.has(slug)
    );

    if (missing.length > 0) {
      throw new ApiError(
        404,
        `Models not found: ${missing.join(", ")}`
      );
    }

    const comparison = slugs.map(
      (slug) => modelMap.get(slug)!
    );

    return ok(comparison, {
      total: comparison.length,
    });
  });
}
