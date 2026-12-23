
import { prisma } from "@/lib/prisma";
import { api, ok } from "@/lib/api";

export async function GET() {
  return api(async () => {
    const [
      labs,
      providers,
      capabilities,
      modalities,
      modelTypes,
    ] = await Promise.all([
      prisma.lab.findMany({
        select: { name: true, slug: true },
        orderBy: { name: "asc" },
      }),

      prisma.provider.findMany({
        where: { isActive: true },
        select: { name: true, slug: true },
        orderBy: { name: "asc" },
      }),

      prisma.capability.findMany({
        select: { name: true, slug: true },
        orderBy: { name: "asc" },
      }),

      prisma.modality.findMany({
        select: { name: true, slug: true },
        orderBy: { name: "asc" },
      }),

      prisma.model.findMany({
        distinct: ["modelType"],
        select: { modelType: true },
        orderBy: { modelType: "asc" },
      }),
    ]);

    return ok({
      labs,
      providers,
      capabilities,
      modalities,
      modelTypes: modelTypes.map((item) => item.modelType),
    });
  });
}
