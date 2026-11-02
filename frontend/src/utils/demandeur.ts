import { format, isSameMonth, isToday, isYesterday } from 'date-fns';
import type { CouleurBadge } from '../components/common/Badge';
import type { Ticket } from '../types/ticket';
import { couleurStatut } from './badges';

export const estEnAttenteDeReponse = (ticket: Ticket): boolean =>
  ticket.statut_nom.toLowerCase() === 'en attente';

export const libelleStatutDemandeur = (ticket: Ticket): string =>
  estEnAttenteDeReponse(ticket) ? 'En attente de vous' : ticket.statut_nom;

export const couleurStatutDemandeur = (ticket: Ticket): CouleurBadge =>
  estEnAttenteDeReponse(ticket) ? 'orange' : couleurStatut(ticket.statut_nom);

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

export const estResoluCeMois = (ticket: Ticket): boolean =>
  Boolean(ticket.est_final) &&
  ticket.date_resolution !== null &&
  isSameMonth(new Date(ticket.date_resolution), new Date());