import { useEffect, useState } from 'react';
import { PageHeader } from '../components/page-header';
import { Button } from '../components/ui/button';
import { Field } from '../components/ui/field';
import { UserAvatar } from '../components/user-avatar';
import { useSession } from '../hooks/use-session';
import { fieldErrors, signOut } from '../lib/auth';
import { formatBRL, parseBRL } from '../lib/money';
import {
  getSalaryCents,
  salarySchema,
  updateSalaryCents,
} from '../lib/profile';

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
  const [salary, setSalary] = useState('');
  const [salaryError, setSalaryError] = useState<string>();
  const [salaryPending, setSalaryPending] = useState(false);
  const [salarySaved, setSalarySaved] = useState(false);

  const name = user?.name ?? 'Conta';
  const email = user?.email ?? '';

  useEffect(() => {
    void getSalaryCents().then((result) => {
      if (result.error) {
        setError(result.error);

        return;
      }

      setSalary(formatBRL(result.data ?? 0));
    });
  }, []);

  async function handleSaveSalary() {
    const salaryCents = salary.trim() === '' ? 0 : parseBRL(salary);

    if (salaryCents === undefined) {
      setSalarySaved(false);
      setSalaryError('Informe um valor válido');

      return;
    }

    const parsed = salarySchema.safeParse({ salaryCents });

    if (!parsed.success) {
      setSalarySaved(false);
      setSalaryError(
        fieldErrors(parsed.error).salaryCents ?? 'Informe um valor válido',
      );

      return;
    }

    setSalaryError(undefined);
    setSalaryPending(true);

    try {
      const { data, error: saveError } = await updateSalaryCents(
        parsed.data.salaryCents,
      );

      if (saveError || data === undefined) {
        setSalarySaved(false);
        setSalaryError(saveError ?? 'Não foi possível salvar o salário.');

        return;
      }

      setSalary(formatBRL(data));
      setSalarySaved(true);
    } catch {
      setSalarySaved(false);
      setSalaryError('Não foi possível salvar o salário.');
    } finally {
      setSalaryPending(false);
    }
  }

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
        <section className="rounded-lg border border-border bg-surface p-4 sm:p-6">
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
          <form
            className="mt-8 flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSaveSalary();
            }}
          >
            <Field
              id="account-salary"
              label="Salário atual (R$)"
              type="money"
              value={salary}
              placeholder="0,00"
              error={salaryError}
              onChange={(value) => {
                setSalary(value);
                setSalarySaved(false);
                setSalaryError(undefined);
              }}
            />
            <div className="flex items-center gap-3">
              <Button
                type="submit"
                variant="soft"
                size="pill"
                loading={salaryPending}
              >
                {salaryPending ? 'Salvando…' : 'Salvar salário'}
              </Button>
              {salarySaved ? (
                <p className="text-sm text-success">Salário atualizado.</p>
              ) : undefined}
            </div>
          </form>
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
        <section className="rounded-lg border border-border bg-surface p-4 sm:p-6">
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
