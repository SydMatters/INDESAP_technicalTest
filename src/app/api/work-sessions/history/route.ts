import { ZodError } from "zod";

import { errorResponse, successResponse } from "@/lib/api-response";
import { userCodeQuerySchema } from "@/lib/validations";
import { AppError, getWorkSessionHistory } from "@/lib/work-sessions";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const { userCode } = userCodeQuerySchema.parse({
      userCode: searchParams.get("userCode") ?? ""
    });

    const payload = await getWorkSessionHistory(userCode);
    return successResponse(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse("Código inválido.", 422, error.flatten());
    }

    if (error instanceof AppError) {
      return errorResponse(error.message, error.status, { code: error.code });
    }

    return errorResponse("No fue posible obtener el historial.", 500);
  }
}
