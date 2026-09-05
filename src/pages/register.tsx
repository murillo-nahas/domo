import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthDivider } from '../components/auth/auth-divider';
import { GoogleButton } from '../components/auth/google-button';
import { Button } from '../components/ui/button';
import { Field } from '../components/ui/field';
import { AuthLayout } from '../layouts/auth-layout';
import { fieldErrors, registerSchema, signUpWithEmail } from '../lib/auth';

type RegisterFields = 'name' | 'email' | 'password';

export function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Partial<Record<RegisterFields, string>>>(
    {},
  );
  const [formError, setFormError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function handleSubmit() {
    const parsed = registerSchema.safeParse({ name, email, password });

    if (!parsed.success) {
      setFormError(undefined);
      setErrors(fieldErrors(parsed.error));

      return;
    }

    setErrors({});
    setFormError(undefined);
    setPending(true);

    try {
      const { error } = await signUpWithEmail(
        parsed.data.name,
        parsed.data.email,
        parsed.data.password,
      );

      if (error) {
        setFormError(error);

        return;
      }

      navigate('/', { replace: true });
    } catch {
      setFormError('Não foi possível autenticar. Tente de novo.');
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-[1.75rem] font-extrabold tracking-tight">
        Criar sua conta
      </h1>
      <p className="mt-2 text-muted">Leva menos de um minuto.</p>
      <div className="mt-8 flex flex-col gap-6">
        <GoogleButton disabled={pending} />
        <AuthDivider />
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSubmit();
          }}
        >
          <Field
            id="register-name"
            label="Nome"
            value={name}
            placeholder="Seu nome"
            autoComplete="name"
            error={errors.name}
            onChange={(value) => {
              setName(value);
              setErrors((current) => ({ ...current, name: undefined }));
            }}
          />
          <Field
            id="register-email"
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
            id="register-password"
            label="Senha"
            type="password"
            value={password}
            placeholder="••••••••"
            autoComplete="new-password"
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
            {pending ? 'Criando conta…' : 'Criar conta'}
          </Button>
        </form>
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        Já tem conta?{' '}
        <Link to="/login" className="font-semibold text-accent">
          Entrar
        </Link>
      </p>
    </AuthLayout>
  );
}
