import { Check, Rocket } from 'lucide-react';
import type { Ticket } from '../../types/ticket';

const ETAPES = ['Envoyé', 'Pris en charge', 'En cours', 'Résolu'];

const etapeCourante = (ticket: Ticket): number => {
  if (ticket.est_final) {
    return 3;
  }
  if (ticket.date_premiere_reponse !== null) {
    return 2;
  }
  if (ticket.technicien_id !== null) {
    return 1;
  }
  return 0;
};

interface FriseTicketProps {
  ticket: Ticket;
}

export default function FriseTicket({ ticket }: FriseTicketProps) {
  const courante = etapeCourante(ticket);

  return (
    <div className="rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
        <Rocket size={22} className="text-blue-700" />
        Avancement
      </h2>

      <ol className="mt-5">
        {ETAPES.map((etape, index) => {
          const atteinte = index <= courante;
          const derniere = index === ETAPES.length - 1;
          const enCours = index === courante && !ticket.est_final;

          return (
            <li key={etape} className="relative flex items-center gap-3 pb-5 last:pb-0">
              {!derniere && (
                <span
                  className={`absolute bottom-0 left-[11px] top-6 w-0.5 ${
                    index < courante ? 'bg-blue-700' : 'bg-slate-200'
                  }`}
                />
              )}
              <span
                className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                  atteinte ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-300 bg-white'
                } ${enCours ? 'ring-4 ring-blue-100' : ''}`}
              >
                {atteinte && <Check size={14} strokeWidth={3} />}
              </span>
              <span
                className={`text-sm ${
                  atteinte ? 'font-semibold text-slate-900' : 'text-slate-500'
                }`}
              >
                {etape}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}