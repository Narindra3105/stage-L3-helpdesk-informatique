import type { ReactNode } from 'react';

interface BoutonAjouterProps {
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  children: ReactNode;
}

export default function BoutonAjouter({
  onClick,
  type = 'button',
  disabled = false,
  children,
}: BoutonAjouterProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="shrink-0 rounded-xl border border-blue-600 bg-blue-600/5 px-4 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-600/10 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}