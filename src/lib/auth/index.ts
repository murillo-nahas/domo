import { supabase } from '../supabase';

const genericAuthError = 'Não foi possível autenticar. Tente de novo.';

function mapAuthError(message: string) {
  const normalized = message.toLowerCase();

  if (normalized.includes('invalid login')) {
    return 'E-mail ou senha incorretos.';
  }

  if (normalized.includes('already registered')) {
    return 'Este e-mail já tem uma conta.';
  }

  if (
    normalized.includes('not configured') ||
    normalized.includes('provider is not enabled')
  ) {
    return 'Este provedor ainda não está configurado.';
  }

  return genericAuthError;
}

const redirectStorageKey = 'domo:auth-redirect';

export function safeAppPath(value: unknown) {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//')
  ) {
    return '/';
  }

  return value;
}

export function rememberAppPath(value: unknown) {
  const path = safeAppPath(value);

  if (path === '/') {
    sessionStorage.removeItem(redirectStorageKey);

    return;
  }

  sessionStorage.setItem(redirectStorageKey, path);
}

export function peekAppPath() {
  return safeAppPath(sessionStorage.getItem(redirectStorageKey));
}

export function clearAppPath() {
  sessionStorage.removeItem(redirectStorageKey);
}

export async function signInWithEmail(email: string, password: string) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: mapAuthError(error.message) };
  }

  return {};
}

export async function signUpWithEmail(
  name: string,
  email: string,
  password: string,
) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  });

  if (error) {
    return { error: mapAuthError(error.message) };
  }

  if (!data.session) {
    return { error: 'Conta criada. Confirme o e-mail antes de entrar.' };
  }

  return {};
}

export async function signInWithGoogle(redirectTo?: string) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  rememberAppPath(redirectTo);

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  });

  if (error) {
    return { error: mapAuthError(error.message) };
  }

  return {};
}

export async function signOut() {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { error } = await supabase.auth.signOut();

  if (error) {
    return { error: mapAuthError(error.message) };
  }

  clearAppPath();

  return {};
}

export { fieldErrors, loginSchema, registerSchema } from './schema';
export type { LoginInput, RegisterInput } from './schema';
