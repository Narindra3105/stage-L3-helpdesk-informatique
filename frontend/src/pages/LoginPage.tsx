import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { Lock, Mail } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { messageErreur } from '../utils/erreurs';
import { classeChamp, classeLabel } from '../utils/styles';
import type { LoginPayload } from '../types/auth';

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [parametres] = useSearchParams();
  const sessionExpiree = parametres.get('session') === 'expiree';
  const [erreur, setErreur] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginPayload>();

  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (data: LoginPayload) => {
    setErreur(null);
    try {
      await login(data);
      navigate('/', { replace: true });
    } catch (e) {
      if (isAxiosError(e) && e.response) {
        const status = e.response.status;
        if (status === 429) {
          setErreur(messageErreur(e, 'Trop de tentatives. Réessayez dans quelques minutes.'));
        } else if (status === 400 || status === 401) {
          setErreur('Adresse e-mail ou mot de passe incorrect.');
        } else if (status === 403) {
          setErreur('Ce compte a été désactivé. Contactez un administrateur.');
        } else {
          setErreur('Une erreur est survenue sur le serveur. Réessayez plus tard.');
        }
      } else {
        setErreur('Impossible de joindre le serveur.');
      }
    }
  };

  return (
    <AuthLayout
      titre="Connexion"
      sousTitre="Accédez à votre espace."
      pied={
        <>
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-semibold text-blue-700 hover:underline">
            Créer un compte
          </Link>
        </>
      }
    >
      {sessionExpiree && (
        <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Votre session a expiré ou a été fermée depuis un autre appareil. Reconnectez-vous.
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
        <div>
          <label htmlFor="email" className={classeLabel}>
            Adresse e-mail
          </label>
          <div className="relative">
            <Mail
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 mt-0.5 -translate-y-1/2 text-blue-600"
            />
            <input
              id="email"
              type="email"
              placeholder="nom@entreprise.com"
              className={`${classeChamp} pl-11!`}
              {...register('email', {
                required: "L'adresse e-mail est obligatoire",
                pattern: {
                  value: /^\S+@\S+\.\S+$/,
                  message: 'Adresse e-mail invalide',
                },
              })}
            />
          </div>
          {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="mdp" className={classeLabel}>
            Mot de passe
          </label>
          <div className="relative">
            <Lock
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 mt-0.5 -translate-y-1/2 text-blue-600"
            />
            <input
              id="mdp"
              type="password"
              placeholder="••••••••"
              className={`${classeChamp} pl-11!`}
              {...register('mdp', { required: 'Le mot de passe est obligatoire' })}
            />
          </div>
          {errors.mdp && <p className="mt-1 text-sm text-red-600">{errors.mdp.message}</p>}
        </div>

        {erreur && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-blue-700 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-700/30 hover:bg-blue-800 disabled:opacity-60"
        >
          {isSubmitting ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>
    </AuthLayout>
  );
}