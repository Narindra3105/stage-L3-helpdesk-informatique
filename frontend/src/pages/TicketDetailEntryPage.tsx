import { useAuth } from '../hooks/useAuth';
import TicketDetailPage from './TicketDetailPage';
import TicketSuiviDemandeurPage from './TicketSuiviDemandeurPage';

export default function TicketDetailEntryPage() {
  const { user } = useAuth();

  if (user === null) {
    return null;
  }

  return user.role === 'demandeur' ? <TicketSuiviDemandeurPage /> : <TicketDetailPage />;
}