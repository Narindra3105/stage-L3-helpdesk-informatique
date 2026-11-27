import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CalendarDays } from 'lucide-react';
import {
  COULEUR_BARRE,
  COULEUR_GRILLE,
  COULEUR_SURVOL,
  COULEUR_TEXTE,
} from '../../utils/couleursGraphique';
import type { JourActivite } from '../../utils/activiteTechnicien';

interface ActivityChartProps {
  jours: JourActivite[];
}

export default function ActivityChart({ jours }: ActivityChartProps) {
  const aucuneDonnee = jours.every((j) => j.resolus === 0);

  return (
    <div className="rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
          <CalendarDays size={22} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-blue-950">Tickets résolus par jour</h2>
          <p className="text-sm text-slate-500">Votre rythme sur la semaine</p>
        </div>
      </div>

      {aucuneDonnee ? (
        <div className="mt-6 flex flex-col items-center py-10 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-300">
            <CalendarDays size={40} strokeWidth={1.5} />
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Aucun ticket résolu cette semaine.
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={jours} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={COULEUR_GRILLE} vertical={false} strokeDasharray="4 4" />
              <XAxis
                dataKey="jour"
                tick={{ fill: COULEUR_TEXTE, fontSize: 12 }}
                axisLine={{ stroke: COULEUR_GRILLE }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: COULEUR_TEXTE, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip
                cursor={{ fill: COULEUR_SURVOL }}
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 12px rgba(30, 58, 138, 0.08)',
                }}
              />
              <Bar
                dataKey="resolus"
                name="Tickets résolus"
                fill={COULEUR_BARRE}
                radius={[8, 8, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}