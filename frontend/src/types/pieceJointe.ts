export interface PieceJointe {
  id: number;
  ticket_id: number;
  utilisateur_id: number;
  auteur_nom: string;
  auteur_prenom: string | null;
  nom_original: string;
  type_mime: string;
  taille: number;
  date_creation: string;
}