import { useAuth } from '../hooks/useAuth';
import AidePage from './AidePage';
import ArticlesPage from './ArticlesPage';

export default function ArticlesEntryPage() {
  const { user } = useAuth();

  if (user === null) {
    return null;
  }

  return user.role === 'demandeur' ? <AidePage /> : <ArticlesPage />;
}