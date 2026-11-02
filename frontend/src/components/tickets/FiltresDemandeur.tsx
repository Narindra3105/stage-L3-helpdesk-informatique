interface OptionFiltre {
  valeur: string;
  libelle: string;
}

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

const base =
  'rounded-xl border bg-white px-5 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20';

const classeSelect = (actif: boolean): string =>
  `${base} cursor-pointer appearance-none field-sizing-content ${
    actif ? 'border-blue-600 text-slate-900' : 'border-indigo-200 text-slate-500'
  }`;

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
      <input
        type="text"
        value={recherche}
        onChange={(e) => onRecherche(e.target.value)}
        placeholder={placeholderRecherche}
        aria-label={placeholderRecherche}
        className={`${base} w-full border-indigo-200 text-slate-700 placeholder:text-slate-500 sm:w-96`}
      />

      <select
        value={statut}
        onChange={(e) => onStatut(e.target.value)}
        aria-label="Filtrer par statut"
        className={classeSelect(statut !== '')}
      >
        <option value="">Statut</option>
        {statuts.map((s) => (
          <option key={s.valeur} value={s.valeur}>
            {s.libelle}
          </option>
        ))}
      </select>

      <select
        value={priorite}
        onChange={(e) => onPriorite(e.target.value)}
        aria-label="Filtrer par priorité"
        className={classeSelect(priorite !== '')}
      >
        <option value="">Priorité</option>
        {priorites.map((p) => (
          <option key={p.valeur} value={p.valeur}>
            {p.libelle}
          </option>
        ))}
      </select>
    </div>
  );
}