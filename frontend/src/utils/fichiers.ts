export const TYPES_AUTORISES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
];

export const ACCEPT = TYPES_AUTORISES.join(',');
export const TAILLE_MAX = 5 * 1024 * 1024;
export const MAX_FICHIERS = 3;

export const formatTaille = (octets: number): string => {
  if (octets < 1024 * 1024) {
    return `${Math.max(1, Math.round(octets / 1024))} Ko`;
  }
  return `${(octets / (1024 * 1024)).toFixed(1)} Mo`;
};

export const ajouterFichiers = (
  existants: File[],
  nouveaux: File[]
): { fichiers: File[]; erreur: string | null } => {
  const fichiers = [...existants];
  let erreur: string | null = null;

  for (const fichier of nouveaux) {
    if (!TYPES_AUTORISES.includes(fichier.type)) {
      erreur = `« ${fichier.name} » : type non autorisé (images, PDF ou texte)`;
      continue;
    }
    if (fichier.size > TAILLE_MAX) {
      erreur = `« ${fichier.name} » dépasse 5 Mo`;
      continue;
    }
    if (fichiers.length >= MAX_FICHIERS) {
      erreur = `${MAX_FICHIERS} fichiers maximum`;
      break;
    }
    fichiers.push(fichier);
  }

  return { fichiers, erreur };
};