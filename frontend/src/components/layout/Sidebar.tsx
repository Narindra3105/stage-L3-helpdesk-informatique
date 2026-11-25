import { NavLink } from 'react-router-dom';
import { ChevronRight, Headset, LogOut } from 'lucide-react';
import { menusParRole } from '../../config/navigation';
import { useAuth } from '../../hooks/useAuth';
import { initiales, nomComplet } from '../../utils/format';
import { libellesRole } from '../../utils/roles';
import { libellesDisponibilite, pointsStatut } from '../../utils/utilisateurs';

export default function Sidebar() {
  const { user, logout } = useAuth();

  const liens = user ? menusParRole[user.role] : [];
  const nomUtilisateur = user ? nomComplet(user.prenom, user.nom) : '';
  const initialesUtilisateur = user ? initiales(user.prenom, user.nom) : '';

  return (
    <aside className="my-4 ml-4 flex h-[calc(100%-2rem)] w-64 shrink-0 flex-col rounded-3xl bg-white shadow-xl shadow-blue-900/10 ring-1 ring-slate-100 print:hidden">
      <div className="mx-5 flex items-center gap-4 border-b border-slate-100 py-6">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white shadow-md shadow-blue-700/30">
          <Headset size={26} />
        </div>
        <div className="min-w-0">
          <p className="text-xl font-bold text-blue-950">HelpDesk</p>
          <p className="truncate text-xs text-slate-500">Assistance & Support</p>
        </div>
      </div>

      <nav className="scroll-invisible flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-5">
        {liens.map((lien) => {
          const Icone = lien.icone;
          return (
            <NavLink
              key={lien.to}
              to={lien.to}
              end={lien.end}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition-colors ${
                  isActive
                    ? 'bg-blue-50 font-semibold text-blue-700'
                    : 'font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -left-3 bottom-2 top-2 w-1 rounded-full bg-blue-700" />
                  )}
                  <Icone size={20} className={isActive ? 'text-blue-700' : 'text-slate-600'} />
                  <span className="min-w-0 flex-1 truncate">{lien.label}</span>
                  {!isActive && <ChevronRight size={16} className="shrink-0 text-slate-400" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="mx-5 flex items-center gap-3 border-t border-slate-100 py-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-700 text-sm font-bold text-white">
          {initialesUtilisateur}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-blue-950">{nomUtilisateur}</p>
          {user && user.role === 'technicien' ? (
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className={`h-2 w-2 rounded-full ${pointsStatut[user.statut]}`} />
              {libellesDisponibilite[user.statut]}
            </p>
          ) : (
            <p className="text-xs text-slate-500">{user ? libellesRole[user.role] : ''}</p>
          )}
        </div>
        <button
          onClick={logout}
          title="Déconnexion"
          aria-label="Déconnexion"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <LogOut size={20} />
        </button>
      </div>
    </aside>
  );
}