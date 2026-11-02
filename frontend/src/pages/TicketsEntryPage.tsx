import { useAuth } from '../hooks/useAuth';
import MesTicketsDemandeurPage from './MesTicketsDemandeurPage';
import TicketsPage from './TicketsPage';

export default function TicketsEntryPage() {
  const { user } = useAuth();

  if (user === null) {
    return null;
  }

  return user.role === 'demandeur' ? <MesTicketsDemandeurPage /> : <TicketsPage />;
}