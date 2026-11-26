import { useEffect, useState } from 'react';
import { Download, FileText, Paperclip, Trash2 } from 'lucide-react';
import {
  envoyerPiecesJointes,
  getPiecesJointes,
  supprimerPieceJointe,
  telechargerPieceJointe,
} from '../../api/pieceJointeService';
import BoutonAjouter from '../common/BoutonAjouter';
import { useAuth } from '../../hooks/useAuth';
import { messageErreur } from '../../utils/erreurs';
import { ajouterFichiers, formatTaille } from '../../utils/fichiers';
import ZoneDepotFichiers from './ZoneDepotFichiers';
import type { PieceJointe } from '../../types/pieceJointe';
import type { Ticket } from '../../types/ticket';

interface PiecesJointesTicketProps {
  ticket: Ticket;
}

export default function PiecesJointesTicket({ ticket }: PiecesJointesTicketProps) {
  const { user } = useAuth();

  const [pieces, setPieces] = useState<PieceJointe[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [fichiers, setFichiers] = useState<File[]>([]);
  const [erreurFichiers, setErreurFichiers] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState<boolean>(false);

  useEffect(() => {
    const charger = async () => {
      try {
        setPieces(await getPiecesJointes(ticket.id));
      } catch (e) {
        setErreur(messageErreur(e, 'Impossible de charger les fichiers.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, [ticket.id]);

  const ajouter = (nouveaux: File[]) => {
    const resultat = ajouterFichiers(fichiers, nouveaux);
    setFichiers(resultat.fichiers);
    setErreurFichiers(resultat.erreur);
  };

  const retirer = (index: number) => {
    setFichiers((prev) => prev.filter((_, i) => i !== index));
    setErreurFichiers(null);
  };

  const envoyer = async () => {
    setErreur(null);
    setEnvoi(true);
    try {
      setPieces(await envoyerPiecesJointes(ticket.id, fichiers));
      setFichiers([]);
    } catch (e) {
      setErreur(messageErreur(e, "Les fichiers n'ont pas pu être envoyés."));
    } finally {
      setEnvoi(false);
    }
  };

  const telecharger = async (piece: PieceJointe) => {
    setErreur(null);
    try {
      await telechargerPieceJointe(piece);
    } catch (e) {
      setErreur(messageErreur(e, 'Impossible de télécharger le fichier.'));
    }
  };

  const supprimer = async (piece: PieceJointe) => {
    if (!window.confirm(`Supprimer « ${piece.nom_original} » ?`)) {
      return;
    }
    setErreur(null);
    try {
      await supprimerPieceJointe(piece.id);
      setPieces((prev) => prev.filter((p) => p.id !== piece.id));
    } catch (e) {
      setErreur(messageErreur(e, 'Impossible de supprimer le fichier.'));
    }
  };

  const ouvert = !ticket.est_final;

  if (!loading && pieces.length === 0 && !ouvert) {
    return null;
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
        <Paperclip size={22} className="text-blue-700" />
        Fichiers joints
      </h2>

      {loading && <p className="mt-4 text-sm text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {!loading && (
        <>
          {pieces.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Aucun fichier joint.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {pieces.map((piece) => {
                const peutSupprimer = ouvert && user !== null && piece.utilisateur_id === user.id;
                return (
                  <li
                    key={piece.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2"
                  >
                    <FileText size={16} className="shrink-0 text-slate-400" />
                    <span className="min-w-0 flex-1 truncate text-sm text-slate-700">
                      {piece.nom_original}
                    </span>
                    <span className="shrink-0 text-xs text-slate-400">
                      {formatTaille(piece.taille)}
                    </span>
                    <button
                      onClick={() => telecharger(piece)}
                      title="Télécharger"
                      className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-blue-700"
                    >
                      <Download size={16} />
                    </button>
                    {peutSupprimer && (
                      <button
                        onClick={() => supprimer(piece)}
                        title="Supprimer"
                        className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {ouvert && (
            <div className="mt-4">
              <ZoneDepotFichiers
                fichiers={fichiers}
                onAjouter={ajouter}
                onRetirer={retirer}
                disabled={envoi}
              />
              {erreurFichiers && <p className="mt-1 text-sm text-red-600">{erreurFichiers}</p>}
              {fichiers.length > 0 && (
                <div className="mt-3">
                  <BoutonAjouter onClick={envoyer} disabled={envoi}>
                    {envoi ? 'Envoi...' : 'Envoyer les fichiers'}
                  </BoutonAjouter>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}