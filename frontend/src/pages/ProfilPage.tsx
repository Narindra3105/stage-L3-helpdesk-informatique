import { useEffect, useState } from 'react';
import { getEquipes } from '../api/referentielService';
import { getProfil } from '../api/profilService';
import DisponibiliteCard from '../components/profil/DisponibiliteCard';
import MotDePasseForm from '../components/profil/MotDePasseForm';
import ProfilInfosForm from '../components/profil/ProfilInfosForm';
import { useAuth } from '../hooks/useAuth';
import { messageErreur } from '../utils/erreurs';
import type { Equipe } from '../types/referentiel';
import type { Role, Utilisateur } from '../types/user';

const sousTitres: Record<Role, string> = {
  admin: 'Vos informations et paramètres de compte',
  technicien: 'Vos informations et votre disponibilité',
  demandeur: 'Vos informations et préférences',
};

export default function ProfilPage() {
  const { mettreAJourUtilisateur } = useAuth();

  const [profil, setProfil] = useState<Utilisateur | null>(null);
  const [equipes, setEquipes] = useState<Equipe[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    const charger = async () => {
      try {
        const [donneesProfil, listeEquipes] = await Promise.all([getProfil(), getEquipes()]);
        setProfil(donneesProfil);
        setEquipes(listeEquipes);
      } catch (e) {
        setErreur(messageErreur(e, 'Impossible de charger votre profil.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, []);

  const apresModification = (utilisateur: Utilisateur) => {
    setProfil(utilisateur);
    mettreAJourUtilisateur(utilisateur);
  };

  const equipeNom =
    profil && profil.equipe_id !== null
      ? (equipes.find((e) => e.id === profil.equipe_id)?.nom ?? null)
      : null;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Mon profil</h1>
      <p className="mt-1 text-sm text-slate-500">
        {profil ? sousTitres[profil.role] : 'Vos informations et paramètres de compte'}
      </p>

      {loading && <p className="mt-8 text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-8 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {profil && (
        <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
          <ProfilInfosForm
            profil={profil}
            equipeNom={equipeNom}
            variante={profil.role === 'demandeur' ? 'demandeur' : 'complet'}
            onSucces={apresModification}
          />

          <div className="space-y-6">
            {profil.role === 'technicien' && (
              <DisponibiliteCard profil={profil} onChange={apresModification} />
            )}

            <MotDePasseForm
              replie={profil.role === 'demandeur'}
              derniereConnexion={profil.role === 'demandeur' ? profil.derniere_activite : undefined}
            />
          </div>
        </div>
      )}
    </div>
  );
}