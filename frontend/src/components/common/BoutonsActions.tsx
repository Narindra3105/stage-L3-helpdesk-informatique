import type { ReactNode } from 'react';
import { KeyRound, Pencil, Trash2 } from 'lucide-react';

type VarianteBouton = 'bleu' | 'orange' | 'rouge';

const classesVariante: Record<VarianteBouton, string> = {
  bleu: 'border-blue-700 bg-blue-700 text-white hover:bg-blue-800',
  orange: 'border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100',
  rouge: 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100',
};

interface BoutonActionProps {
  onClick: () => void;
  titre?: string;
  disabled?: boolean;
}

interface BoutonRondProps {
  onClick: () => void;
  titre: string;
  disabled: boolean;
  variante: VarianteBouton;
  children: ReactNode;
}

function BoutonRond({ onClick, titre, disabled, variante, children }: BoutonRondProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={titre}
      aria-label={titre}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${classesVariante[variante]}`}
    >
      {children}
    </button>
  );
}

export function BoutonModifier({
  onClick,
  titre = 'Modifier',
  disabled = false,
}: BoutonActionProps) {
  return (
    <BoutonRond onClick={onClick} titre={titre} disabled={disabled} variante="bleu">
      <Pencil size={16} strokeWidth={2.2} />
    </BoutonRond>
  );
}

export function BoutonSupprimer({
  onClick,
  titre = 'Supprimer',
  disabled = false,
}: BoutonActionProps) {
  return (
    <BoutonRond onClick={onClick} titre={titre} disabled={disabled} variante="rouge">
      <Trash2 size={16} strokeWidth={2.2} />
    </BoutonRond>
  );
}

export function BoutonMotDePasse({
  onClick,
  titre = 'Réinitialiser le mot de passe',
  disabled = false,
}: BoutonActionProps) {
  return (
    <BoutonRond onClick={onClick} titre={titre} disabled={disabled} variante="orange">
      <KeyRound size={16} strokeWidth={2.2} />
    </BoutonRond>
  );
}