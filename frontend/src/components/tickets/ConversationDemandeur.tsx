import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { creerCommentaire, getCommentaires } from '../../api/commentaireService';
import { useAuth } from '../../hooks/useAuth';
import { dateMessage } from '../../utils/demandeur';
import { messageErreur } from '../../utils/erreurs';
import { nomComplet } from '../../utils/format';
import type { Commentaire } from '../../types/commentaire';
import type { Ticket } from '../../types/ticket';

interface BulleProps {
  auteur: string;
  date: string;
  texte: string;
  moi: boolean;
}

function Bulle({ auteur, date, texte, moi }: BulleProps) {
  return (
    <li className={`flex ${moi ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-xl px-4 py-3 ${
          moi ? 'bg-blue-50 text-slate-800' : 'border border-slate-200 bg-white text-slate-800'
        }`}
      >
        <p className="whitespace-pre-wrap text-sm">{texte}</p>
        <p className="mt-1.5 text-xs text-slate-400">
          {auteur} · {date}
        </p>
      </div>
    </li>
  );
}

interface ConversationDemandeurProps {
  ticket: Ticket;
}

export default function ConversationDemandeur({ ticket }: ConversationDemandeurProps) {
  const { user } = useAuth();

  const [commentaires, setCommentaires] = useState<Commentaire[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [contenu, setContenu] = useState<string>('');
  const [envoi, setEnvoi] = useState<boolean>(false);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);

  useEffect(() => {
    const charger = async () => {
      try {
        setCommentaires(await getCommentaires(ticket.id));
      } catch (e) {
        setErreur(messageErreur(e, 'Impossible de charger la conversation.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, [ticket.id]);

  const envoyer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const texte = contenu.trim();
    if (texte === '') {
      return;
    }

    setErreurEnvoi(null);
    setEnvoi(true);
    try {
      const cree = await creerCommentaire({ ticket_id: ticket.id, contenu: texte, type: 'public' });
      setCommentaires((prev) => [...prev, cree]);
      setContenu('');
    } catch (e) {
      setErreurEnvoi(messageErreur(e, "Impossible d'envoyer votre message."));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-900">Conversation</h2>

      {loading && <p className="mt-4 text-sm text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {!loading && !erreur && (
        <>
          <ul className="mt-4 space-y-3">
            {ticket.description && (
              <Bulle
                auteur="Vous"
                date={dateMessage(ticket.date_creation)}
                texte={ticket.description}
                moi
              />
            )}

            {commentaires.map((commentaire) => {
              const moi = user !== null && commentaire.utilisateur_id === user.id;
              return (
                <Bulle
                  key={commentaire.id}
                  auteur={
                    moi ? 'Vous' : nomComplet(commentaire.auteur_prenom, commentaire.auteur_nom)
                  }
                  date={dateMessage(commentaire.date_creation)}
                  texte={commentaire.contenu}
                  moi={moi}
                />
              );
            })}
          </ul>

          {ticket.est_final ? (
            <p className="mt-6 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-500">
              Ce ticket est résolu. Pour un nouveau problème, créez un autre ticket.
            </p>
          ) : (
            <form onSubmit={envoyer} className="mt-6 flex gap-3 border-t border-slate-100 pt-5">
              <input
                type="text"
                value={contenu}
                onChange={(e) => setContenu(e.target.value)}
                maxLength={5000}
                placeholder="Écrire un message…"
                aria-label="Écrire un message"
                className="min-w-0 flex-1 rounded-xl border border-indigo-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              />
              <button
                type="submit"
                disabled={envoi || contenu.trim() === ''}
                className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {envoi ? 'Envoi...' : 'Envoyer'}
              </button>
            </form>
          )}

          {erreurEnvoi && (
            <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreurEnvoi}</p>
          )}
        </>
      )}
    </div>
  );
}