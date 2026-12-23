
import { prisma } from "@/lib/prisma";
import { api, ok, ApiError } from "@/lib/api";

export async function GET(request: Request) {
  return api(async () => {
    const params = new URL(request.url).searchParams;
    const slug = params.get("slug");

    const include = {
      modelLinks: {
        where: { isAvailable: true },
        include: {
          model: {
            select: {
              name: true,
              slug: true,
              modelType: true,
              contextWindow: true,
            },
          },
        },
      },
    };

    if (slug) {
      const provider = await prisma.provider.findUnique({
        where: { slug, isActive: true },
        include,
      });

      if (!provider) {
        throw new ApiError(404, "Provider not found");
      }

      return ok({
        ...provider,
        modelCount: provider.modelLinks.length,
      });
    }

    const providers = await prisma.provider.findMany({
      where: { isActive: true },
      include,
      orderBy: { name: "asc" },
    });

    return ok(
      providers.map((provider) => ({
        ...provider,
        modelCount: provider.modelLinks.length,
      })),
      { total: providers.length }
    );
  });
}
