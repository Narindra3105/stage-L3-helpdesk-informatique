import { Tag, User } from 'lucide-react';
import FilterSelect from '../common/FilterSelect';
import SearchInput from '../common/SearchInput';
import type { Categorie, Priorite } from '../../types/referentiel';

interface OptionTechnicien {
  id: number;
  nom: string;
}

interface TicketFiltersProps {
  recherche: string;
  onRecherche: (valeur: string) => void;
  placeholderRecherche?: string;
  priorite: string;
  onPriorite: (valeur: string) => void;
  priorites: Priorite[];
  technicien?: string;
  onTechnicien?: (valeur: string) => void;
  techniciens?: OptionTechnicien[];
  categorie?: string;
  onCategorie?: (valeur: string) => void;
  categories?: Categorie[];
}

export default function TicketFilters({
  recherche,
  onRecherche,
  placeholderRecherche = 'Rechercher un ticket',
  priorite,
  onPriorite,
  priorites,
  technicien,
  onTechnicien,
  techniciens,
  categorie,
  onCategorie,
  categories,
}: TicketFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchInput value={recherche} onChange={onRecherche} placeholder={placeholderRecherche} />

      <FilterSelect
        label="Priorité"
        value={priorite}
        onChange={onPriorite}
        options={priorites.map((p) => ({ valeur: String(p.id), libelle: p.nom }))}
      />

      {categories && onCategorie && categorie !== undefined && (
        <FilterSelect
          label="Catégorie"
          icone={Tag}
          value={categorie}
          onChange={onCategorie}
          options={categories.map((c) => ({ valeur: String(c.id), libelle: c.nom }))}
        />
      )}

      {techniciens && onTechnicien && technicien !== undefined && (
        <FilterSelect
          label="Technicien"
          icone={User}
          value={technicien}
          onChange={onTechnicien}
          options={[
            { valeur: 'aucun', libelle: 'Non assigné' },
            ...techniciens.map((t) => ({ valeur: String(t.id), libelle: t.nom })),
          ]}
        />
      )}
    </div>
  );
}