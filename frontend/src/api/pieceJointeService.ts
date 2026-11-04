import axiosClient from './axiosClient';
import type { PieceJointe } from '../types/pieceJointe';

export const getPiecesJointes = async (ticketId: number): Promise<PieceJointe[]> => {
  const { data } = await axiosClient.get<PieceJointe[]>('/pieces-jointes', {
    params: { ticket_id: ticketId },
  });
  return data;
};

export const envoyerPiecesJointes = async (
  ticketId: number,
  fichiers: File[]
): Promise<PieceJointe[]> => {
  const formData = new FormData();
  formData.append('ticket_id', String(ticketId));
  fichiers.forEach((fichier) => formData.append('fichiers', fichier));

  const { data } = await axiosClient.post<PieceJointe[]>('/pieces-jointes', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const telechargerPieceJointe = async (piece: PieceJointe): Promise<void> => {
  const { data } = await axiosClient.get<Blob>(`/pieces-jointes/${piece.id}/telecharger`, {
    responseType: 'blob',
  });

  const url = URL.createObjectURL(data);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = piece.nom_original;
  lien.click();
  URL.revokeObjectURL(url);
};

export const supprimerPieceJointe = async (id: number): Promise<void> => {
  await axiosClient.delete(`/pieces-jointes/${id}`);
};