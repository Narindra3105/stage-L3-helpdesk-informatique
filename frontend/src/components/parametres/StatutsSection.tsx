import { useEffect, useState } from 'react';
import { getStatuts, supprimerStatut } from '../../api/referentielService';
import Badge from '../common/Badge';
import { BoutonModifier, BoutonSupprimer } from '../common/BoutonsActions';
import ListeStylee from '../common/ListeStylee';
import type { ColonneListe } from '../common/ListeStylee';
import Modal from '../common/Modal';
import StatutForm from './StatutForm';
import { couleurStatut } from '../../utils/badges';
import { messageErreur } from '../../utils/erreurs';
import { infosCodesStatut } from '../../utils/statuts';
import type { Statut } from '../../types/referentiel';

type EtatModal = { mode: 'creation' } | { mode: 'edition'; statut: Statut } | null;

export default function StatutsSection() {
  const [statuts, setStatuts] = useState<Statut[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [erreurAction, setErreurAction] = useState<string | null>(null);
  const [modal, setModal] = useState<EtatModal>(null);
  const [rechargement, setRechargement] = useState<number>(0);

  useEffect(() => {
    const charger = async () => {
      try {
        const liste = await getStatuts();
        setStatuts(liste);
      } catch (e) {
        setErreur(messageErreur(e, 'Impossible de charger les statuts.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, [rechargement]);

  const tries = [...statuts].sort((a, b) => a.ordre - b.ordre || a.nom.localeCompare(b.nom));
  const idInitial = tries.length > 0 ? tries[0].id : null;

  const ordreSuggere = Math.min(255, Math.max(0, ...statuts.map((s) => s.ordre)) + 1);

  const fermer = () => setModal(null);

  const apresEnregistrement = () => {
    setModal(null);
    setRechargement((n) => n + 1);
  };

  const supprimer = async (statut: Statut) => {
    if (!window.confirm(`Supprimer le statut « ${statut.nom} » ?`)) {
      return;
    }

    setErreurAction(null);
    try {
      await supprimerStatut(statut.id);
      setRechargement((n) => n + 1);
    } catch (e) {
      setErreurAction(messageErreur(e, 'Impossible de supprimer le statut.'));
    }
  };

  const colonnes: ColonneListe<Statut>[] = [
    {
      cle: 'ordre',
      titre: 'Ordre',
      poids: 0.5,
      rendu: (s) => s.ordre,
    },
    {
      cle: 'statut',
      titre: 'Statut',
      poids: 1.6,
      rendu: (s) => (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Badge couleur={couleurStatut(s.code)}>{s.nom}</Badge>
          {s.id === idInitial && <span className="text-xs text-slate-400">statut initial</span>}
        </div>
      ),
    },
    {
      cle: 'role',
      titre: 'Rôle',
      secondaire: true,
      rendu: (s) => {
        const role = infosCodesStatut.find((i) => i.code === s.code);
        return <span className="text-slate-600">{role ? role.libelle : '—'}</span>;
      },
    },
    {
      cle: 'type',
      titre: 'Type',
      poids: 0.8,
      rendu: (s) =>
        s.est_final ? (
          <Badge couleur="vert">Final</Badge>
        ) : (
          <span className="text-slate-500">Non final</span>
        ),
    },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Statuts</h2>
          <p className="mt-1 text-sm text-slate-500">
            Chaque statut est une colonne du tableau des tickets. Un statut utilisé par des tickets
            ou qui porte un rôle ne peut pas être supprimé.
          </p>
        </div>
        <button
          onClick={() => setModal({ mode: 'creation' })}
          className="shrink-0 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Ajouter un statut
        </button>
      </div>

      {loading && <p className="mt-4 text-sm text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {erreurAction && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreurAction}</p>
      )}

      {!loading && !erreur && tries.length === 0 && (
        <p className="mt-4 text-sm text-slate-500">Aucun statut pour le moment.</p>
      )}

      {tries.length > 0 && (
        <div className="mt-4">
          <ListeStylee
            integree
            colonnes={colonnes}
            lignes={tries}
            cleLigne={(s) => s.id}
            largeurActions="6rem"
            unite={{ singulier: 'statut', pluriel: 'statuts' }}
            actions={(s) => (
              <>
                <BoutonModifier onClick={() => setModal({ mode: 'edition', statut: s })} />
                <BoutonSupprimer
                  onClick={() => supprimer(s)}
                  disabled={s.code !== null}
                  titre={s.code !== null ? "Ce statut a un rôle : retirez-le d'abord" : 'Supprimer'}
                />
              </>
            )}
          />
        </div>
      )}

      {modal && (
        <Modal
          titre={modal.mode === 'creation' ? 'Ajouter un statut' : 'Modifier le statut'}
          onFermer={fermer}
        >
          <StatutForm
            statut={modal.mode === 'edition' ? modal.statut : undefined}
            ordreSuggere={ordreSuggere}
            onSucces={apresEnregistrement}
            onAnnuler={fermer}
          />
        </Modal>
      )}
    </div>
  );
}