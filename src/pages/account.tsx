import { useState } from 'react';
import { PageHeader } from '../components/page-header';
import { Button } from '../components/ui/button';
import { UserAvatar } from '../components/user-avatar';
import { useSession } from '../hooks/use-session';
import { signOut } from '../lib/auth';

const summaryItems = [
  { label: 'Recebido no ano', value: '—' },
  { label: 'Reserva atual', value: '—' },
  { label: 'Parcelas ativas', value: '—' },
  { label: 'Assinaturas', value: '—' },
] as const;

export function Account() {
  const { user } = useSession();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  const name = user?.name ?? 'Conta';
  const email = user?.email ?? '';

  async function handleSignOut() {
    setError(undefined);
    setPending(true);

    try {
      const { error: signOutError } = await signOut();

      if (signOutError) {
        setError(signOutError);
      }
    } catch {
      setError('Não foi possível sair. Tente de novo.');
    } finally {
      setPending(false);
    }
  }

  return (
    <main>
      <PageHeader title="Conta" description="Seus dados de acesso" />
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <section className="rounded-lg border border-border bg-surface p-6">
          <div className="flex items-center gap-4">
            <UserAvatar name={name} avatarUrl={user?.avatarUrl} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-lg font-extrabold tracking-tight">
                {name}
              </p>
              {email ? (
                <p className="truncate text-sm text-muted">{email}</p>
              ) : undefined}
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-3">
            {error ? <p className="text-sm text-danger">{error}</p> : undefined}
            <Button
              variant="danger"
              loading={pending}
              onClick={() => {
                void handleSignOut();
              }}
            >
              {pending ? 'Saindo…' : 'Sair da conta'}
            </Button>
          </div>
        </section>
        <section className="rounded-lg border border-border bg-surface p-6">
          <h2 className="text-base font-extrabold tracking-tight">
            Resumo da conta
          </h2>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            {summaryItems.map((item) => (
              <div
                key={item.label}
                className="rounded-md bg-surface-muted px-4 py-3"
              >
                <dt className="text-xs text-muted">{item.label}</dt>
                <dd className="mt-1 text-lg font-extrabold">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
