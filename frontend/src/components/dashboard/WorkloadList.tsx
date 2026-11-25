import { Link } from 'react-router-dom';
import { ArrowRight, Users } from 'lucide-react';
import type { ChargeTechnicien } from '../../types/stats';
import { nomComplet } from '../../utils/format';

interface WorkloadListProps {
  techniciens: ChargeTechnicien[];
  lienVoirPlus?: string;
}

export default function WorkloadList({ techniciens, lienVoirPlus }: WorkloadListProps) {
  const max = Math.max(1, ...techniciens.map((t) => t.tickets_en_cours));

  return (
    <div className="h-full rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <div className="flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
          <Users size={22} className="text-blue-700" />
          Charge par technicien
        </h2>
        {lienVoirPlus && (
          <Link
            to={lienVoirPlus}
            className="flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
          >
            Voir plus
            <ArrowRight size={16} />
          </Link>
        )}
      </div>

      {techniciens.length === 0 ? (
        <p className="mt-6 text-sm text-slate-500">Aucun technicien actif.</p>
      ) : (
        <ul className="mt-6 space-y-5">
          {techniciens.map((t) => (
            <li key={t.id}>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-700">{nomComplet(t.prenom, t.nom)}</span>
                <span className="font-bold text-slate-900">{t.tickets_en_cours}</span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                <div
                  className="h-2 rounded-full bg-blue-600"
                  style={{ width: `${(t.tickets_en_cours / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}