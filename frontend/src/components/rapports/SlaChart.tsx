import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TrendingUp } from 'lucide-react';
import {
  COULEUR_BARRE,
  COULEUR_GRILLE,
  COULEUR_SURVOL,
  COULEUR_TEXTE,
} from '../../utils/couleursGraphique';
import type { SlaSemaine } from '../../types/stats';

interface SlaChartProps {
  semaines: SlaSemaine[];
}

export default function SlaChart({ semaines }: SlaChartProps) {
  const aucuneDonnee = semaines.every((s) => s.respect_sla === null);

  return (
    <div className="rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
          <TrendingUp size={22} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-blue-950">Respect du SLA par semaine (%)</h2>
          <p className="text-sm text-slate-500">Évolution sur les 6 dernières semaines</p>
        </div>
      </div>

      {aucuneDonnee ? (
        <div className="mt-6 flex flex-col items-center py-10 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-300">
            <TrendingUp size={40} strokeWidth={1.5} />
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Aucun ticket avec un délai SLA sur cette période.
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={semaines} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={COULEUR_GRILLE} vertical={false} strokeDasharray="4 4" />
              <XAxis
                dataKey="semaine"
                tick={{ fill: COULEUR_TEXTE, fontSize: 12 }}
                axisLine={{ stroke: COULEUR_GRILLE }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(valeur) => `${valeur}%`}
                tick={{ fill: COULEUR_TEXTE, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={44}
              />
              <Tooltip
                cursor={{ fill: COULEUR_SURVOL }}
                formatter={(valeur) => `${valeur} %`}
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 12px rgba(30, 58, 138, 0.08)',
                }}
              />
              <Bar
                dataKey="respect_sla"
                name="Respect du SLA"
                fill={COULEUR_BARRE}
                radius={[8, 8, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="mt-4 text-xs text-slate-500">
        S6 correspond aux 7 derniers jours, S1 aux jours les plus anciens (6 semaines au total).
      </p>
    </div>
  );
}