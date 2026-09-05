import { useState } from 'react';
import { signInWithGoogle } from '../../lib/auth';
import { Button } from '../ui/button';

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.85-.08-1.67-.22-2.46H12v4.66h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.88l-3.88-3c-1.08.72-2.46 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.31A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.58.37-2.31V6.6H1.27A12 12 0 0 0 0 12c0 1.94.46 3.78 1.27 5.4l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.14 15.23 0 12 0A12 12 0 0 0 1.27 6.6l4 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

type GoogleButtonProps = {
  disabled?: boolean;
  redirectTo?: string;
};

export function GoogleButton({
  disabled = false,
  redirectTo,
}: GoogleButtonProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function handleClick() {
    setPending(true);
    setError(undefined);

    try {
      const { error: authError } = await signInWithGoogle(redirectTo);

      if (authError) {
        setError(authError);
      }
    } catch {
      setError('Não foi possível autenticar. Tente de novo.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        type="button"
        disabled={disabled}
        loading={pending}
        onClick={() => {
          void handleClick();
        }}
      >
        <GoogleMark />
        {pending ? 'Redirecionando…' : 'Continuar com Google'}
      </Button>
      {error ? <p className="text-sm text-danger">{error}</p> : undefined}
    </div>
  );
}
