import { ChevronDown, ListFilter } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface OptionFiltre {
  valeur: string;
  libelle: string;
}

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (valeur: string) => void;
  options: OptionFiltre[];
  icone?: LucideIcon;
}

export default function FilterSelect({
  label,
  value,
  onChange,
  options,
  icone: Icone = ListFilter,
}: FilterSelectProps) {
  const actif = value !== '';

  return (
    <div className="relative">
      <Icone
        size={18}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-blue-700"
      />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={`Filtrer par ${label.toLowerCase()}`}
        className={`cursor-pointer appearance-none rounded-2xl border bg-white py-3 pl-11 pr-10 text-sm shadow-sm shadow-blue-900/5 outline-none field-sizing-content focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 ${
          actif ? 'border-blue-600 text-slate-900' : 'border-slate-100 text-slate-600'
        }`}
      >
        <option value="">{label} : Tous</option>
        {options.map((option) => (
          <option key={option.valeur} value={option.valeur}>
            {option.libelle}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-blue-700"
      />
    </div>
  );
}