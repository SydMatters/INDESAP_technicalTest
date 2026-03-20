import { z } from "zod";

const userCodeSchema = z
  .string()
  .trim()
  .min(3, "El código debe tener al menos 3 caracteres.")
  .max(20, "El código debe tener máximo 20 caracteres.")
  .regex(/^[A-Za-z0-9_-]+$/, "El código solo admite letras, números, guiones y guion bajo.")
  .transform((value) => value.toUpperCase());

export const loginSchema = z.object({
  userCode: userCodeSchema
});

export const userCodeQuerySchema = z.object({
  userCode: userCodeSchema
});

export const startSessionSchema = z.object({
  userCode: userCodeSchema
});

export const endSessionSchema = z.object({
  userCode: userCodeSchema
});

export type LoginInput = z.infer<typeof loginSchema>;
export type StartSessionInput = z.infer<typeof startSessionSchema>;
export type EndSessionInput = z.infer<typeof endSessionSchema>;
