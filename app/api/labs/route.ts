
import { prisma } from "@/lib/prisma";
import { api, ok, ApiError } from "@/lib/api";

export async function GET(request: Request) {
  return api(async () => {
    const params = new URL(request.url).searchParams;
    const slug = params.get("slug");

    const include = {
      _count: {
        select: { models: true },
      },
      models: {
        select: {
          id: true,
          name: true,
          slug: true,
          modelType: true,
          releaseDate: true,
          contextWindow: true,
        },
      },
    };

    if (slug) {
      const lab = await prisma.lab.findUnique({
        where: { slug },
        include,
      });

      if (!lab) {
        throw new ApiError(404, "Lab not found");
      }

      return ok(lab);
    }

    const labs = await prisma.lab.findMany({
      include,
      orderBy: { name: "asc" },
    });

    return ok(labs, { total: labs.length });
  });
}
