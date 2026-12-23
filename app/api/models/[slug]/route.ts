
import { prisma } from "@/lib/prisma";
import { api, ok, ApiError, modelInclude } from "@/lib/api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  return api(async () => {
    const { slug } = await params;

    const model = await prisma.model.findUnique({
      where: { slug },
      include: modelInclude,
    });

    if (!model) {
      throw new ApiError(404, "Model not found");
    }

    return ok(model);
  });
}
