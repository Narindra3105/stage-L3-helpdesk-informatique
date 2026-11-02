import { useAuth } from '../hooks/useAuth';
import DashboardDemandeurPage from './DashboardDemandeurPage';
import DashboardPage from './DashboardPage';
import DashboardTechnicienPage from './DashboardTechnicienPage';

export default function HomePage() {
  const { user } = useAuth();

  if (user === null) {
    return null;
  }

  switch (user.role) {
    case 'admin':
      return <DashboardPage />;
    case 'technicien':
      return <DashboardTechnicienPage />;
    case 'demandeur':
      return <DashboardDemandeurPage />;
  }
}