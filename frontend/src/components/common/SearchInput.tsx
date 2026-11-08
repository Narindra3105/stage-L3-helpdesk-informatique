import { bordureFiltre, classeFiltreBase } from '../../utils/styles';

interface SearchInputProps {
  value: string;
  onChange: (valeur: string) => void;
  placeholder: string;
}

export default function SearchInput({ value, onChange, placeholder }: SearchInputProps) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className={`${classeFiltreBase} ${bordureFiltre} w-full text-slate-700 placeholder:text-slate-500 sm:w-96`}
    />
  );
}