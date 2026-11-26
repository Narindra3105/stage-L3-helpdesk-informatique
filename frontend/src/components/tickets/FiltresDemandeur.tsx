import { Tag } from 'lucide-react';
import FilterSelect from '../common/FilterSelect';
import type { OptionFiltre } from '../common/FilterSelect';
import SearchInput from '../common/SearchInput';

interface FiltresDemandeurProps {
  recherche: string;
  onRecherche: (valeur: string) => void;
  placeholderRecherche?: string;
  statut: string;
  onStatut: (valeur: string) => void;
  statuts: OptionFiltre[];
  priorite: string;
  onPriorite: (valeur: string) => void;
  priorites: OptionFiltre[];
}

export default function FiltresDemandeur({
  recherche,
  onRecherche,
  placeholderRecherche = 'Rechercher dans mes tickets',
  statut,
  onStatut,
  statuts,
  priorite,
  onPriorite,
  priorites,
}: FiltresDemandeurProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchInput value={recherche} onChange={onRecherche} placeholder={placeholderRecherche} />
      <FilterSelect label="Statut" value={statut} onChange={onStatut} options={statuts} />
      <FilterSelect
        label="Priorité"
        icone={Tag}
        value={priorite}
        onChange={onPriorite}
        options={priorites}
      />
    </div>
  );
}