import { ZodError } from "zod";

import { errorResponse, successResponse } from "@/lib/api-response";
import { loginSchema } from "@/lib/validations";
import { AppError, loginWithCode } from "@/lib/work-sessions";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userCode } = loginSchema.parse(body);
    const payload = await loginWithCode(userCode);

    return successResponse(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse("Código inválido.", 422, error.flatten());
    }

    if (error instanceof AppError) {
      return errorResponse(error.message, error.status, { code: error.code });
    }

    return errorResponse("Ocurrió un error inesperado al validar el acceso.", 500);
  }
}
