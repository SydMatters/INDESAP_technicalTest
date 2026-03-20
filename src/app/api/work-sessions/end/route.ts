import { ZodError } from "zod";

import { errorResponse, successResponse } from "@/lib/api-response";
import { endSessionSchema } from "@/lib/validations";
import { AppError, endWorkSession } from "@/lib/work-sessions";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userCode } = endSessionSchema.parse(body);
    const payload = await endWorkSession(userCode);

    return successResponse(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse("Código inválido.", 422, error.flatten());
    }

    if (error instanceof AppError) {
      return errorResponse(error.message, error.status, { code: error.code });
    }

    return errorResponse("No fue posible finalizar la jornada.", 500);
  }
}
