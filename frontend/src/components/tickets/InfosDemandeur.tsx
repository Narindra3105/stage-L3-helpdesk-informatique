import { formatDateHeure } from '../../utils/date';
import { resolutionEstimee } from '../../utils/demandeur';
import type { Ticket } from '../../types/ticket';

interface InfosDemandeurProps {
  ticket: Ticket;
}

export default function InfosDemandeur({ ticket }: InfosDemandeurProps) {
  const lignes = [
    { label: 'Technicien', valeur: ticket.technicien_nom ?? "En attente d'attribution" },
    { label: 'Créé le', valeur: formatDateHeure(ticket.date_creation) },
    {
      label: ticket.est_final ? 'Résolu le' : 'Résolution estimée',
      valeur: resolutionEstimee(ticket),
    },
    { label: 'Catégorie', valeur: ticket.categorie_nom ?? '—' },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-900">Informations</h2>
      <dl className="mt-3 divide-y divide-slate-100">
        {lignes.map((ligne) => (
          <div key={ligne.label} className="flex items-center justify-between gap-4 py-2.5 text-sm">
            <dt className="text-slate-500">{ligne.label}</dt>
            <dd className="text-right font-medium text-slate-900">{ligne.valeur}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}