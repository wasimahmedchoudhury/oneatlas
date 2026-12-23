
import "server-only";

import { NextResponse, connection } from "next/server";
import { Prisma } from "./generated/prisma/client";
import { ModelType } from "./generated/prisma/enums";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

export async function api(handler: () => Promise<Response>) {
  await connection();

  try {
    return await handler();
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: error.status }
      );
    }

    console.error("OneAtlas API error:", error);

    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

export function ok(data: unknown, meta?: object) {
  return NextResponse.json({
    success: true,
    data,
    meta: {
      dataset: "DEMO",
      ...meta,
    },
  });
}

export function positiveInteger(
  value: string | null,
  fallback: number,
  maximum: number
) {
  if (value === null) return fallback;

  if (!/^[1-9]\d*$/.test(value)) {
    throw new ApiError(400, "Expected a positive integer");
  }

  const number = Number(value);

  if (!Number.isSafeInteger(number) || number > maximum) {
    throw new ApiError(400, `Value cannot exceed ${maximum}`);
  }

  return number;
}

export function readModelType(value: string | null) {
  if (!value) return null;

  const normalized = value.toUpperCase() as ModelType;

  if (!Object.values(ModelType).includes(normalized)) {
    throw new ApiError(400, "Invalid model type");
  }

  return normalized;
}

export const modelInclude = {
  lab: true,
  providers: {
    where: {
      isAvailable: true,
      provider: { isActive: true },
    },
    include: { provider: true },
  },
  capabilities: {
    include: { capability: true },
  },
  modalities: {
    include: { modality: true },
  },
  benchmarkResults: {
    include: { benchmark: true },
    orderBy: { evaluatedAt: "desc" },
  },
} satisfies Prisma.ModelInclude;
