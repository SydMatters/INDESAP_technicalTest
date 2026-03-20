import { ZodError } from "zod";

import { errorResponse, successResponse } from "@/lib/api-response";
import { startSessionSchema } from "@/lib/validations";
import { AppError, startWorkSession } from "@/lib/work-sessions";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userCode } = startSessionSchema.parse(body);
    const payload = await startWorkSession(userCode);

    return successResponse(payload, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse("Código inválido.", 422, error.flatten());
    }

    if (error instanceof AppError) {
      return errorResponse(error.message, error.status, { code: error.code });
    }

    return errorResponse("No fue posible iniciar la jornada.", 500);
  }
}
