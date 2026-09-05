import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type AuthLayoutProps = {
  children: ReactNode;
};

function BrandMark() {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 text-white">
      <img src="/domo-logo.png" alt="" className="size-8 rounded-lg" />
      <span className="text-lg font-extrabold tracking-tight">Domo</span>
    </Link>
  );
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-dvh">
      <aside className="hidden w-1/2 flex-col bg-accent px-10 py-8 text-white lg:flex">
        <BrandMark />
        <div className="flex flex-1 items-center">
          <div className="max-w-md">
            <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight">
              Saia da planilha. Veja o mês inteiro numa tela.
            </h1>
            <p className="mt-4 text-base text-white/80">
              Salário, faturas, parcelas e reserva de emergência — tudo
              consolidado e editável em um clique.
            </p>
          </div>
        </div>
      </aside>
      <div className="flex flex-1 flex-col bg-bg">
        <div className="bg-accent px-5 py-4 lg:hidden">
          <BrandMark />
        </div>
        <div className="flex flex-1 items-center justify-center px-6 py-10">
          <div className="w-full max-w-95">{children}</div>
        </div>
      </div>
    </div>
  );
}
