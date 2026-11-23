import type { ReactNode } from 'react';
import IllustrationHelpdesk from './IllustrationHelpdesk';
import LogoHelpdesk from './LogoHelpdesk';

interface AuthLayoutProps {
  titre: string;
  sousTitre: string;
  pied: ReactNode;
  children: ReactNode;
}

export default function AuthLayout({ titre, sousTitre, pied, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen bg-white">
      <div className="relative z-10 flex w-full flex-col justify-center px-8 py-10 sm:px-16 lg:w-[42%] lg:px-20">
        <div className="mx-auto w-full max-w-md">
          <LogoHelpdesk />

          <div className="mt-10">
            <h1 className="text-3xl font-bold text-slate-900">{titre}</h1>
            <div className="mt-3 h-1 w-12 rounded-full bg-blue-700" />
            <p className="mt-3 text-sm text-slate-500">{sousTitre}</p>

            {children}

            <p className="mt-6 text-center text-sm text-slate-500">{pied}</p>
          </div>
        </div>
      </div>

      <div className="relative hidden flex-1 overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 lg:block">
        <svg
          viewBox="0 0 100 600"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-y-0 -left-px h-full w-32 text-white"
        >
          <path d="M0 0 H35 C80 90 15 170 45 300 S85 480 30 600 H0 Z" fill="currentColor" />
        </svg>

        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full border border-white/10" />
        <div className="absolute -bottom-28 right-16 h-72 w-72 rounded-full bg-white/5" />

        <div className="relative flex h-full min-h-screen flex-col items-center justify-center py-10 pl-28 pr-12 text-center text-white">
          <IllustrationHelpdesk className="w-full max-w-lg" />
          <p className="mt-8 max-w-sm text-2xl font-semibold leading-snug">
            Un problème informatique ? Signalez-le en quelques clics.
          </p>
          <p className="mt-3 max-w-sm text-blue-100">
            Créez un ticket, suivez son avancement et échangez avec le technicien en charge.
          </p>
        </div>
      </div>
    </div>
  );
}