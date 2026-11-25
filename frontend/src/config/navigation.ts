import {
  Activity,
  BookOpen,
  Clock,
  Headset,
  Inbox,
  LayoutDashboard,
  Settings,
  Ticket,
  User,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Role } from '../types/user';

export interface LienMenu {
  to: string;
  label: string;
  icone: LucideIcon;
  end?: boolean;
}

export const menusParRole: Record<Role, LienMenu[]> = {
  admin: [
    { to: '/', label: 'Tableau de bord', icone: LayoutDashboard, end: true },
    { to: '/tickets', label: 'Tickets', icone: Ticket },
    { to: '/base-connaissances', label: 'Base de connaissances', icone: BookOpen },
    { to: '/techniciens', label: 'Techniciens', icone: Headset },
    { to: '/utilisateurs', label: 'Utilisateurs', icone: Users },
    { to: '/rapports-sla', label: 'Rapports SLA', icone: Clock },
    { to: '/parametres', label: 'Paramètres', icone: Settings },
    { to: '/profil', label: 'Mon profil', icone: User },
  ],
  technicien: [
    { to: '/', label: 'Tableau de bord', icone: LayoutDashboard, end: true },
    { to: '/mes-tickets', label: 'Mes tickets', icone: Ticket },
    { to: '/file-attente', label: "File d'attente", icone: Inbox },
    { to: '/base-connaissances', label: 'Base de connaissances', icone: BookOpen },
    { to: '/mon-activite', label: 'Mon activité', icone: Activity },
    { to: '/profil', label: 'Mon profil', icone: User },
  ],
  demandeur: [
    { to: '/', label: 'Accueil', icone: LayoutDashboard, end: true },
    { to: '/tickets', label: 'Mes tickets', icone: Ticket },
    { to: '/base-connaissances', label: 'Aide', icone: BookOpen },
    { to: '/profil', label: 'Mon profil', icone: User },
  ],
};

export const retourListeTickets: Record<Role, { to: string; label: string }> = {
  admin: { to: '/tickets', label: 'Retour à la liste des tickets' },
  technicien: { to: '/mes-tickets', label: 'Retour à mes tickets' },
  demandeur: { to: '/tickets', label: 'Retour à mes tickets' },
};