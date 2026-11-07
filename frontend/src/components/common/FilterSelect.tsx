import { bordureFiltre, bordureFiltreActif, classeFiltreBase } from '../../utils/styles';

export interface OptionFiltre {
  valeur: string;
  libelle: string;
}

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (valeur: string) => void;
  options: OptionFiltre[];
}

export default function FilterSelect({ label, value, onChange, options }: FilterSelectProps) {
  const actif = value !== '';

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={`Filtrer par ${label.toLowerCase()}`}
      className={`${classeFiltreBase} cursor-pointer appearance-none field-sizing-content ${
        actif ? `${bordureFiltreActif} text-slate-900` : `${bordureFiltre} text-slate-500`
      }`}
    >
      <option value="">{label}</option>
      {options.map((option) => (
        <option key={option.valeur} value={option.valeur}>
          {option.libelle}
        </option>
      ))}
    </select>
  );
}