import { Headset } from 'lucide-react';

interface LogoHelpdeskProps {
  taille?: 'petit' | 'normal';
}

export default function LogoHelpdesk({ taille = 'normal' }: LogoHelpdeskProps) {
  const petit = taille === 'petit';

  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-800 text-white shadow-md shadow-blue-700/30 ${
          petit ? 'h-8 w-8' : 'h-11 w-11'
        }`}
      >
        <Headset size={petit ? 16 : 22} strokeWidth={2.2} />
      </div>
      <span className={`font-bold tracking-tight text-blue-700 ${petit ? 'text-xl' : 'text-2xl'}`}>
        Helpdesk
      </span>
    </div>
  );
}