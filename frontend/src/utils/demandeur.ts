import { format, isSameMonth, isToday, isYesterday } from 'date-fns';
import type { CouleurBadge } from '../components/common/Badge';
import type { Ticket } from '../types/ticket';
import { couleurStatut } from './badges';

export type GroupeTicket = 'envoyes' | 'traitement' | 'resolus';

export const libelleNomStatut = (nom: string): string =>
  nom.toLowerCase() === 'en attente' ? 'En attente de vous' : nom;

export const estEnAttenteDeReponse = (ticket: Ticket): boolean =>
  ticket.statut_nom.toLowerCase() === 'en attente';

export const libelleStatutDemandeur = (ticket: Ticket): string =>
  libelleNomStatut(ticket.statut_nom);

export const couleurStatutDemandeur = (ticket: Ticket): CouleurBadge =>
  estEnAttenteDeReponse(ticket) ? 'orange' : couleurStatut(ticket.statut_nom);

export const groupeTicket = (ticket: Ticket): GroupeTicket => {
  if (ticket.est_final) {
    return 'resolus';
  }
  const nom = ticket.statut_nom.toLowerCase();
  return nom === 'ouvert' || nom === 'nouveau' ? 'envoyes' : 'traitement';
};

export const dateCourte = (valeur: string): string => {
  const date = new Date(valeur);
  if (isToday(date)) {
    return format(date, 'HH:mm');
  }
  if (isYesterday(date)) {
    return 'Hier';
  }
  return format(date, 'dd/MM');
};

export const dateEnvoi = (valeur: string): string => {
  const date = new Date(valeur);
  if (isToday(date)) {
    return `aujourd'hui, ${format(date, 'HH:mm')}`;
  }
  if (isYesterday(date)) {
    return `hier, ${format(date, 'HH:mm')}`;
  }
  return `le ${format(date, 'dd/MM')}`;
};

export const estResoluCeMois = (ticket: Ticket): boolean =>
  Boolean(ticket.est_final) &&
  ticket.date_resolution !== null &&
  isSameMonth(new Date(ticket.date_resolution), new Date());

export const dateMessage = (valeur: string): string => {
  const date = new Date(valeur);
  return isToday(date) ? format(date, 'HH:mm') : format(date, 'dd/MM HH:mm');
};

export const resolutionEstimee = (ticket: Ticket): string => {
  if (ticket.est_final) {
    return ticket.date_resolution
      ? format(new Date(ticket.date_resolution), 'dd/MM/yyyy HH:mm')
      : '—';
  }
  if (!ticket.date_limite_resolution) {
    return 'Non définie';
  }
  const date = new Date(ticket.date_limite_resolution);
  return isToday(date)
    ? `avant ${format(date, 'HH:mm')}`
    : `avant le ${format(date, 'dd/MM')} à ${format(date, 'HH:mm')}`;
};