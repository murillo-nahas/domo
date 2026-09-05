import { z } from 'zod';

const email = z.email('Informe um e-mail válido');
const password = z
  .string()
  .min(8, 'A senha precisa ter pelo menos 8 caracteres')
  .max(72, 'A senha pode ter no máximo 72 caracteres');

export const loginSchema = z.object({
  email,
  password,
});

export const registerSchema = loginSchema.extend({
  name: z
    .string()
    .trim()
    .min(2, 'Informe seu nome')
    .max(80, 'O nome pode ter no máximo 80 caracteres'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

export function fieldErrors(
  error: z.ZodError,
): Partial<Record<string, string>> {
  const result: Partial<Record<string, string>> = {};

  for (const issue of error.issues) {
    const key = issue.path[0];

    if (typeof key === 'string' && !result[key]) {
      result[key] = issue.message;
    }
  }

  return result;
}
