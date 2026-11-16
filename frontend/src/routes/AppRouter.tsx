import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './protectedRoute';
import Layout from '../components/layout/Layout';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import HomePage from '../pages/HomePage';
import TicketsEntryPage from '../pages/TicketsEntryPage';
import MesTicketsPage from '../pages/MesTicketsPage';
import FileAttentePage from '../pages/FileAttentePage';
import ActivitePage from '../pages/ActivitePage';
import ProfilPage from '../pages/ProfilPage';
import TicketDetailEntryPage from '../pages/TicketDetailEntryPage';
import ArticleDetailPage from '../pages/ArticleDetailPage';
import ArticleEditorPage from '../pages/ArticleEditorPage';
import TechniciensPage from '../pages/TechniciensPage';
import UtilisateursPage from '../pages/UtilisateursPage';
import RapportsSlaPage from '../pages/RapportsSlaPage';
import ParametresPage from '../pages/ParametresPage';
import ArticlesEntryPage from '../pages/ArticlesEntryPage';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/tickets" element={<TicketsEntryPage />} />
            <Route path="/tickets/:id" element={<TicketDetailEntryPage />} />
            <Route path="/base-connaissances" element={<ArticlesEntryPage />} />
            <Route path="/base-connaissances/:id" element={<ArticleDetailPage />} />
            <Route path="/profil" element={<ProfilPage />} />
            <Route element={<ProtectedRoute roles={['technicien']} />}>
              <Route path="/mes-tickets" element={<MesTicketsPage />} />
              <Route path="/file-attente" element={<FileAttentePage />} />
              <Route path="/mon-activite" element={<ActivitePage />} />
            </Route>
            <Route element={<ProtectedRoute roles={['admin', 'technicien']} />}>
              <Route path="/base-connaissances/nouveau" element={<ArticleEditorPage />} />
              <Route path="/base-connaissances/:id/modifier" element={<ArticleEditorPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="/techniciens" element={<TechniciensPage />} />
              <Route path="/utilisateurs" element={<UtilisateursPage />} />
              <Route path="/rapports-sla" element={<RapportsSlaPage />} />
              <Route path="/parametres" element={<ParametresPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}