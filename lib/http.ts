import { AppError, isAppError } from "@/lib/errors";

function serializeError(error: unknown): Record<string, unknown> {
  if (error instanceof Error) {
    const serialized: Record<string, unknown> = {
      message: error.message,
      name: error.name,
    };

    if ("code" in error) {
      serialized.code = String(error.code);
    }

    if ("status" in error && typeof error.status === "number") {
      serialized.status = error.status;
    }

    if (error.stack) {
      serialized.stack = error.stack;
    }

    if ("cause" in error && error.cause) {
      serialized.cause = serializeError(error.cause);
    }

    return serialized;
  }

  return {
    value: error,
  };
}

export function jsonError(error: unknown, requestId: string) {
  console.error("Request error", {
    error: serializeError(error),
    requestId,
  });

  if (isAppError(error)) {
    return Response.json(
      {
        error: {
          code: error.code,
          message: error.message,
          requestId,
        },
      },
      { status: error.status },
    );
  }

  return Response.json(
    {
      error: {
        code: "internal_error",
        message: "Something went wrong while processing the resume.",
        requestId,
      },
    },
    { status: 500 },
  );
}

export function requireString(value: FormDataEntryValue | null, fieldName: string) {
  if (typeof value !== "string") {
    throw new AppError(`Missing ${fieldName}.`, { code: "invalid_form_data", status: 400 });
  }

  return value;
}
