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
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-900">Avancement</h2>

      <ol className="mt-4">
        {ETAPES.map((etape, index) => {
          const atteinte = index <= courante;
          const derniere = index === ETAPES.length - 1;
          const enCours = index === courante && !ticket.est_final;

          return (
            <li key={etape} className="relative flex gap-3 pb-5 last:pb-0">
              {!derniere && (
                <span
                  className={`absolute bottom-0 left-[7px] top-5 w-0.5 ${
                    index < courante ? 'bg-blue-700' : 'bg-slate-200'
                  }`}
                />
              )}
              <span
                className={`relative z-10 mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 ${
                  atteinte ? 'border-blue-700 bg-blue-700' : 'border-slate-300 bg-white'
                } ${enCours ? 'ring-4 ring-blue-100' : ''}`}
              />
              <span
                className={`text-sm ${
                  atteinte ? 'font-semibold text-slate-900' : 'text-slate-400'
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