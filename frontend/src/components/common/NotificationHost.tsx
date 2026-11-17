import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { ecouterNotifications } from '../../utils/notifications';
import type { Toast, TypeToast } from '../../utils/notifications';

const DUREE_MS = 4000;
const NOMBRE_MAX = 4;

const stylesToast: Record<TypeToast, string> = {
  succes: 'border-emerald-700/30 bg-emerald-600/15 text-emerald-800',
  echec: 'border-red-400/60 bg-red-500/15 text-red-600',
};

const stylesPastille: Record<TypeToast, string> = {
  succes: 'bg-lime-300/50 text-green-600',
  echec: 'bg-red-400/40 text-red-600',
};

export default function NotificationHost() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const minuteurs = new Set<number>();

    const arreter = ecouterNotifications((toast) => {
      setToasts((precedents) => [...precedents, toast].slice(-NOMBRE_MAX));

      const minuteur = window.setTimeout(() => {
        setToasts((precedents) => precedents.filter((t) => t.id !== toast.id));
        minuteurs.delete(minuteur);
      }, DUREE_MS);
      minuteurs.add(minuteur);
    });

    return () => {
      arreter();
      minuteurs.forEach((minuteur) => window.clearTimeout(minuteur));
    };
  }, []);

  const fermer = (id: number) => {
    setToasts((precedents) => precedents.filter((t) => t.id !== id));
  };

  return (
    <div className="pointer-events-none fixed right-6 top-6 z-[60] flex w-80 flex-col gap-3 print:hidden">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.type === 'echec' ? 'alert' : 'status'}
          className="pointer-events-auto cursor-pointer rounded-xl bg-white shadow-md"
          onClick={() => fermer(toast.id)}
        >
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-base font-bold ${stylesToast[toast.type]}`}
          >
            <span>{toast.texte}</span>
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${stylesPastille[toast.type]}`}
            >
              {toast.type === 'succes' ? (
                <Check size={20} strokeWidth={3} />
              ) : (
                <X size={20} strokeWidth={3} />
              )}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}