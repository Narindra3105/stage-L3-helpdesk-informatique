import { useRef, useState } from 'react';
import type { DragEvent } from 'react';
import { FileText, Upload, X } from 'lucide-react';
import { ACCEPT, formatTaille } from '../../utils/fichiers';

interface ZoneDepotFichiersProps {
  fichiers: File[];
  onAjouter: (nouveaux: File[]) => void;
  onRetirer: (index: number) => void;
  disabled?: boolean;
}

export default function ZoneDepotFichiers({
  fichiers,
  onAjouter,
  onRetirer,
  disabled = false,
}: ZoneDepotFichiersProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [survol, setSurvol] = useState<boolean>(false);

  const surSurvol = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) {
      setSurvol(true);
    }
  };

  const surDepot = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setSurvol(false);
    if (!disabled) {
      onAjouter(Array.from(event.dataTransfer.files));
    }
  };

  return (
    <div>
      <div
        onDragOver={surSurvol}
        onDragLeave={() => setSurvol(false)}
        onDrop={surDepot}
        className={`flex flex-wrap items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 py-6 text-center text-sm text-slate-500 ${
          survol ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT}
          disabled={disabled}
          className="hidden"
          onChange={(event) => {
            onAjouter(Array.from(event.target.files ?? []));
            event.target.value = '';
          }}
        />
        <Upload size={22} className="shrink-0 text-slate-500" />
        <span>
          Déposez un fichier ici ou{' '}
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="font-semibold text-blue-700 hover:underline disabled:opacity-60"
          >
            parcourez
          </button>
        </span>
      </div>

      {fichiers.length > 0 && (
        <ul className="mt-3 space-y-2">
          {fichiers.map((fichier, index) => (
            <li
              key={`${fichier.name}-${index}`}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2"
            >
              <FileText size={16} className="shrink-0 text-slate-400" />
              <span className="min-w-0 flex-1 truncate text-sm text-slate-700">{fichier.name}</span>
              <span className="shrink-0 text-xs text-slate-400">{formatTaille(fichier.size)}</span>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onRetirer(index)}
                title="Retirer"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}