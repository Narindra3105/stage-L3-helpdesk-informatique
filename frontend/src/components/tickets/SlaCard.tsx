import { Timer } from 'lucide-react';
import { calculerDelai, resolutionDansLesDelais } from '../../utils/sla';
import { formatDuree } from '../../utils/format';
import type { Ticket } from '../../types/ticket';

interface SlaCardProps {
  ticket: Ticket;
}

export default function SlaCard({ ticket }: SlaCardProps) {
  let valeur = '—';
  let detail = 'Aucun délai SLA défini';
  let enRetard = false;
  let respecte = false;

  if (ticket.date_limite_resolution) {
    if (ticket.est_final) {
      const dansLesDelais = resolutionDansLesDelais(ticket);
      if (dansLesDelais !== null) {
        valeur = dansLesDelais ? 'Respecté' : 'Dépassé';
        detail = dansLesDelais ? 'Résolu dans les délais' : 'Résolu après la date limite';
        enRetard = !dansLesDelais;
        respecte = dansLesDelais;
      }
    } else {
      const delai = calculerDelai(ticket);
      if (delai) {
        if (delai.restantMinutes >= 0) {
          valeur = formatDuree(delai.restantMinutes);
          detail = `restantes sur ${formatDuree(delai.totalMinutes)}`;
        } else {
          valeur = formatDuree(-delai.restantMinutes);
          detail = 'de dépassement';
          enRetard = true;
        }
      }
    }
  }

  const couleurValeur = enRetard ? 'text-red-600' : respecte ? 'text-green-600' : 'text-slate-900';

  return (
    <div className="rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
        <Timer size={22} className="text-blue-700" />
        Délai SLA
      </h2>
      <p className={`mt-4 text-3xl font-bold ${couleurValeur}`}>{valeur}</p>
      <p className="mt-1 text-sm text-slate-500">{detail}</p>
    </div>
  );
}