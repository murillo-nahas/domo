import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAppPath, peekAppPath } from '../lib/auth';
import { supabase } from '../lib/supabase';

function mapOauthError(raw: string | undefined) {
  if (!raw) {
    return undefined;
  }

  const normalized = raw.toLowerCase();

  if (normalized.includes('unable to exchange external code')) {
    return 'O Google rejeitou as credenciais. Confira Client ID, Client Secret e a redirect URI no Cloud Console.';
  }

  return 'Não foi possível concluir o login com Google.';
}

function readOauthError() {
  if (!supabase) {
    return 'Supabase não está configurado.';
  }

  const params = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));

  return mapOauthError(
    params.get('error_description') ??
      params.get('error') ??
      hash.get('error_description') ??
      hash.get('error') ??
      undefined,
  );
}

export function AuthCallback() {
  const navigate = useNavigate();
  const [error, setError] = useState(readOauthError);

  useEffect(() => {
    if (!supabase || error) {
      return;
    }

    let cancelled = false;
    let timeout = 0;
    const nextPath = peekAppPath();

    const goHome = () => {
      if (cancelled) {
        return;
      }

      window.clearTimeout(timeout);
      clearAppPath();
      navigate(nextPath, { replace: true });
    };

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        goHome();
      }
    });

    supabase.auth
      .getSession()
      .then(({ data: sessionData, error: sessionError }) => {
        if (cancelled) {
          return;
        }

        if (sessionError) {
          setError(sessionError.message);

          return;
        }

        if (sessionData.session) {
          goHome();
        }
      });

    timeout = window.setTimeout(() => {
      if (!cancelled) {
        setError('Não foi possível concluir o login com Google.');
      }
    }, 8000);

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
      window.clearTimeout(timeout);
    };
  }, [error, navigate]);

  if (error) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-bg px-6 text-ink">
        <p className="text-sm text-danger">{error}</p>
        <Link to="/login" className="font-semibold text-accent">
          Voltar ao login
        </Link>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-bg text-muted">
      Entrando…
    </main>
  );
}
