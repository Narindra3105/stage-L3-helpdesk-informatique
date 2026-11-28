import axiosClient from './axiosClient';
import type { NouveauTicketPayload, Ticket } from '../types/ticket';

export type VueTickets = 'mes-tickets' | 'file-attente';

export const getTickets = async (vue?: VueTickets): Promise<Ticket[]> => {
  const { data } = await axiosClient.get<Ticket[]>('/tickets', {
    params: vue ? { vue } : undefined,
  });
  return data;
};

export const getTicket = async (id: number): Promise<Ticket> => {
  const { data } = await axiosClient.get<Ticket>(`/tickets/${id}`);
  return data;
};

export const creerTicket = async (payload: NouveauTicketPayload): Promise<Ticket> => {
  const { data } = await axiosClient.post<Ticket>('/tickets', payload);
  return data;
};

export const changerStatut = async (id: number, statutId: number): Promise<Ticket> => {
  const { data } = await axiosClient.patch<Ticket>(`/tickets/${id}/statut`, {
    statut_id: statutId,
  });
  return data;
};

export const assignerTicket = async (
  id: number,
  technicienId: number | null
): Promise<Ticket> => {
  const { data } = await axiosClient.patch<Ticket>(`/tickets/${id}/assignation`, {
    technicien_id: technicienId,
  });
  return data;
};

export const prendreTicket = async (id: number): Promise<Ticket> => {
  const { data } = await axiosClient.patch<Ticket>(`/tickets/${id}/prendre`);
  return data;
};

export const transfererTicket = async (id: number, technicienId: number): Promise<Ticket> => {
  const { data } = await axiosClient.patch<Ticket>(`/tickets/${id}/transfert`, {
    technicien_id: technicienId,
  });
  return data;
};
export const supprimerTicket = async (id: number): Promise<void> => {
  await axiosClient.delete(`/tickets/${id}`);
};