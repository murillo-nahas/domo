import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthDivider } from '../components/auth/auth-divider';
import { GoogleButton } from '../components/auth/google-button';
import { Button } from '../components/ui/button';
import { Field } from '../components/ui/field';
import { AuthLayout } from '../layouts/auth-layout';
import {
  fieldErrors,
  loginSchema,
  safeAppPath,
  signInWithEmail,
} from '../lib/auth';

type LoginFields = 'email' | 'password';

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from =
    typeof location.state === 'object' &&
    location.state &&
    'from' in location.state
      ? safeAppPath(location.state.from)
      : '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Partial<Record<LoginFields, string>>>(
    {},
  );
  const [formError, setFormError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function handleSubmit() {
    const parsed = loginSchema.safeParse({ email, password });

    if (!parsed.success) {
      setFormError(undefined);
      setErrors(fieldErrors(parsed.error));

      return;
    }

    setErrors({});
    setFormError(undefined);
    setPending(true);

    try {
      const { error } = await signInWithEmail(
        parsed.data.email,
        parsed.data.password,
      );

      if (error) {
        setFormError(error);

        return;
      }

      navigate(from, { replace: true });
    } catch {
      setFormError('Não foi possível autenticar. Tente de novo.');
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-[1.75rem] font-extrabold tracking-tight">
        Entrar no Domo
      </h1>
      <p className="mt-2 text-muted">Bem-vindo de volta.</p>
      <div className="mt-8 flex flex-col gap-6">
        <GoogleButton disabled={pending} redirectTo={from} />
        <AuthDivider />
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSubmit();
          }}
        >
          <Field
            id="login-email"
            label="E-mail"
            type="email"
            value={email}
            placeholder="voce@email.com"
            autoComplete="email"
            error={errors.email}
            onChange={(value) => {
              setEmail(value);
              setErrors((current) => ({ ...current, email: undefined }));
            }}
          />
          <Field
            id="login-password"
            label="Senha"
            type="password"
            value={password}
            placeholder="••••••••"
            autoComplete="current-password"
            error={errors.password}
            onChange={(value) => {
              setPassword(value);
              setErrors((current) => ({ ...current, password: undefined }));
            }}
          />
          {formError ? (
            <p className="text-sm text-danger">{formError}</p>
          ) : undefined}
          <Button type="submit" loading={pending}>
            {pending ? 'Entrando…' : 'Entrar'}
          </Button>
        </form>
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        Ainda não tem conta?{' '}
        <Link to="/register" className="font-semibold text-accent">
          Criar conta
        </Link>
      </p>
    </AuthLayout>
  );
}
