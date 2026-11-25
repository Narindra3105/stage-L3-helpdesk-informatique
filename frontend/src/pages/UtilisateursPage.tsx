import { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, Plus, Settings, ShieldCheck, User, Users } from 'lucide-react';
import { getEquipes } from '../api/referentielService';
import { getUtilisateurs, supprimerUtilisateur } from '../api/utilisateurService';
import Avatar from '../components/common/Avatar';
import Badge from '../components/common/Badge';
import type { CouleurBadge } from '../components/common/Badge';
import {
  BoutonModifier,
  BoutonMotDePasse,
  BoutonSupprimer,
} from '../components/common/BoutonsActions';
import EnTetePage from '../components/common/EnTetePage';
import FilterSelect from '../components/common/FilterSelect';
import ListeStylee from '../components/common/ListeStylee';
import type { ColonneListe } from '../components/common/ListeStylee';
import Modal from '../components/common/Modal';
import SearchInput from '../components/common/SearchInput';
import ReinitialiserMdpForm from '../components/utilisateurs/ReinitialiserMdpForm';
import UtilisateurForm from '../components/utilisateurs/UtilisateurForm';
import { useAuth } from '../hooks/useAuth';
import { formatDateHeure } from '../utils/date';
import { messageErreur } from '../utils/erreurs';
import { initiales, nomComplet } from '../utils/format';
import { libellesRole } from '../utils/roles';
import {
  infosStatutUtilisateur,
  listeRoles,
  listeStatutsUtilisateur,
} from '../utils/utilisateurs';
import type { Equipe } from '../types/referentiel';
import type { Utilisateur } from '../types/user';

type EtatModal =
  | { mode: 'creation' }
  | { mode: 'edition'; utilisateur: Utilisateur }
  | { mode: 'mdp'; utilisateur: Utilisateur }
  | null;

const couleursRolePage: Record<Utilisateur['role'], CouleurBadge> = {
  admin: 'bleu',
  technicien: 'orange',
  demandeur: 'gris',
};

const titreModal = (etat: Exclude<EtatModal, null>): string => {
  switch (etat.mode) {
    case 'creation':
      return 'Ajouter un utilisateur';
    case 'edition':
      return "Modifier l'utilisateur";
    case 'mdp':
      return 'Réinitialiser le mot de passe';
  }
};

export default function UtilisateursPage() {
  const { user } = useAuth();

  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [equipes, setEquipes] = useState<Equipe[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [erreurAction, setErreurAction] = useState<string | null>(null);
  const [modal, setModal] = useState<EtatModal>(null);
  const [rechargement, setRechargement] = useState<number>(0);

  const [recherche, setRecherche] = useState<string>('');
  const [roleFiltre, setRoleFiltre] = useState<string>('');
  const [statutFiltre, setStatutFiltre] = useState<string>('');

  useEffect(() => {
    const charger = async () => {
      try {
        const [listeUtilisateurs, listeEquipes] = await Promise.all([
          getUtilisateurs(),
          getEquipes(),
        ]);
        setUtilisateurs(listeUtilisateurs);
        setEquipes(listeEquipes);
      } catch (e) {
        setErreur(messageErreur(e, 'Impossible de charger les utilisateurs.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, [rechargement]);

  const equipeParId = new Map(equipes.map((e) => [e.id, e.nom]));

  const utilisateursFiltres = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    return [...utilisateurs]
      .sort((a, b) => a.nom.localeCompare(b.nom))
      .filter((u) => {
        if (terme) {
          const texte = `${u.prenom ?? ''} ${u.nom} ${u.email}`.toLowerCase();
          if (!texte.includes(terme)) {
            return false;
          }
        }
        if (roleFiltre && u.role !== roleFiltre) {
          return false;
        }
        if (statutFiltre && u.statut !== statutFiltre) {
          return false;
        }
        return true;
      });
  }, [utilisateurs, recherche, roleFiltre, statutFiltre]);

  const fermer = () => setModal(null);

  const apresEnregistrement = () => {
    setModal(null);
    setRechargement((n) => n + 1);
  };

  const supprimer = async (cible: Utilisateur) => {
    const confirme = window.confirm(
      `Supprimer ${nomComplet(cible.prenom, cible.nom)} ? Si cet utilisateur a des tickets, des commentaires ou des articles, la suppression sera refusée : passez-le plutôt en « Inactif ».`
    );
    if (!confirme) {
      return;
    }

    setErreurAction(null);
    try {
      await supprimerUtilisateur(cible.id);
      setRechargement((n) => n + 1);
    } catch (e) {
      setErreurAction(messageErreur(e, "Impossible de supprimer l'utilisateur."));
    }
  };

  const colonnes: ColonneListe<Utilisateur>[] = [
    {
      cle: 'utilisateur',
      titre: 'Utilisateur',
      poids: 2.4,
      icone: User,
      rendu: (u) => {
        const estMoi = user !== null && u.id === user.id;
        return (
          <div className="flex items-center gap-3">
            <Avatar texte={initiales(u.prenom, u.nom)} taille="md" />
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-900">
                {nomComplet(u.prenom, u.nom)}
                {estMoi && <span className="ml-2 text-xs font-normal text-slate-400">(vous)</span>}
              </p>
              <p className="truncate text-xs text-slate-500">{u.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      cle: 'role',
      titre: 'Rôle',
      icone: ShieldCheck,
      rendu: (u) => <Badge couleur={couleursRolePage[u.role]}>{libellesRole[u.role]}</Badge>,
    },
    {
      cle: 'equipe',
      titre: 'Équipe',
      icone: Users,
      secondaire: true,
      rendu: (u) =>
        u.equipe_id !== null ? (equipeParId.get(u.equipe_id) ?? `#${u.equipe_id}`) : '—',
    },
    {
      cle: 'statut',
      titre: 'Statut',
      icone: Activity,
      rendu: (u) => (
        <Badge point couleur={infosStatutUtilisateur[u.statut].couleur}>
          {infosStatutUtilisateur[u.statut].libelle}
        </Badge>
      ),
    },
    {
      cle: 'activite',
      titre: 'Dernière activité',
      poids: 1.4,
      icone: CalendarDays,
      secondaire: true,
      rendu: (u) => formatDateHeure(u.derniere_activite),
    },
  ];

  return (
    <div>
      <EnTetePage
        icone={Users}
        titre="Utilisateurs"
        sousTitre="Comptes et rôles de l'application"
        action={
          <button
            onClick={() => setModal({ mode: 'creation' })}
            className="flex items-center gap-2 rounded-2xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-700/30 hover:bg-blue-800"
          >
            <Plus size={18} />
            Ajouter un utilisateur
          </button>
        }
      />

      {loading && <p className="mt-8 text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-8 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {!loading && !erreur && (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <SearchInput
              value={recherche}
              onChange={setRecherche}
              placeholder="Rechercher par nom ou e-mail"
            />
            <FilterSelect
              label="Rôle"
              icone={Users}
              value={roleFiltre}
              onChange={setRoleFiltre}
              options={listeRoles.map((r) => ({ valeur: r, libelle: libellesRole[r] }))}
            />
            <FilterSelect
              label="Statut"
              value={statutFiltre}
              onChange={setStatutFiltre}
              options={listeStatutsUtilisateur.map((s) => ({
                valeur: s,
                libelle: infosStatutUtilisateur[s].libelle,
              }))}
            />
          </div>

          {erreurAction && (
            <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {erreurAction}
            </p>
          )}

          {utilisateursFiltres.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">Aucun utilisateur ne correspond.</p>
          ) : (
            <div className="mt-6">
              <ListeStylee
                colonnes={colonnes}
                lignes={utilisateursFiltres}
                cleLigne={(u) => u.id}
                iconeActions={Settings}
                unite={{ singulier: 'utilisateur', pluriel: 'utilisateurs', icone: Users }}
                signature={`${recherche}|${roleFiltre}|${statutFiltre}`}
                actions={(u) => {
                  const estMoi = user !== null && u.id === user.id;
                  return (
                    <>
                      <BoutonModifier onClick={() => setModal({ mode: 'edition', utilisateur: u })} />
                      <BoutonMotDePasse
                        onClick={() => setModal({ mode: 'mdp', utilisateur: u })}
                      />
                      {!estMoi && <BoutonSupprimer onClick={() => supprimer(u)} />}
                    </>
                  );
                }}
              />
            </div>
          )}
        </>
      )}

      {modal && (
        <Modal titre={titreModal(modal)} onFermer={fermer}>
          {modal.mode === 'mdp' ? (
            <ReinitialiserMdpForm utilisateur={modal.utilisateur} onFermer={fermer} />
          ) : (
            <UtilisateurForm
              utilisateur={modal.mode === 'edition' ? modal.utilisateur : undefined}
              estMoi={modal.mode === 'edition' && user !== null && modal.utilisateur.id === user.id}
              equipes={equipes}
              onSucces={apresEnregistrement}
              onAnnuler={fermer}
            />
          )}
        </Modal>
      )}
    </div>
  );
}