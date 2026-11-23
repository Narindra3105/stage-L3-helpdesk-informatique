import axios, { isAxiosError } from 'axios';
import { notifier } from '../utils/notifications';

const URLS_SANS_MESSAGE = ['/auth/login', '/auth/register'];

interface MessagesAction {
  succes: string;
  echec: string;
}

const MESSAGES_PAR_METHODE: Partial<Record<string, MessagesAction>> = {
  post: { succes: 'Ajout avec succès', echec: 'Ajout échoué' },
  put: { succes: 'Modification avec succès', echec: 'Modification échouée' },
  patch: { succes: 'Modification avec succès', echec: 'Modification échouée' },
  delete: { succes: 'Suppression avec succès', echec: 'Suppression échouée' },
};

const messagesPour = (
  methode: string | undefined,
  url: string | undefined
): MessagesAction | undefined => {
  if (!methode) {
    return undefined;
  }
  if (url && URLS_SANS_MESSAGE.some((exclue) => url.includes(exclue))) {
    return undefined;
  }
  return MESSAGES_PAR_METHODE[methode.toLowerCase()];
};

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => {
    const messages = messagesPour(response.config.method, response.config.url);
    if (messages) {
      notifier('succes', messages.succes);
    }
    return response;
  },
  (error) => {
    if (isAxiosError(error)) {
      const url = error.config?.url;
      const estConnexion = url !== undefined && url.includes('/auth/login');

      if (error.response?.status === 401 && !estConnexion) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login?session=expiree';
        return Promise.reject(error);
      }

      const messages = messagesPour(error.config?.method, url);
      if (messages) {
        notifier('echec', messages.echec);
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;