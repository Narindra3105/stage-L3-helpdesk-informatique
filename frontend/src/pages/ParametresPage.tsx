import { useState } from 'react';
import { Settings } from 'lucide-react';
import EnTetePage from '../components/common/EnTetePage';
import CategoriesSection from '../components/parametres/CategoriesSection';
import PrioritesSection from '../components/parametres/PrioritesSection';
import SlaSection from '../components/parametres/SlaSection';
import StatutsSection from '../components/parametres/StatutsSection';

export default function ParametresPage() {
  const [versionPriorites, setVersionPriorites] = useState<number>(0);

  return (
    <div>
      <EnTetePage
        icone={Settings}
        tuile
        titre="Paramètres"
        sousTitre="Délais SLA, priorités, statuts et catégories"
      />

      <div className="mt-6 space-y-6">
        <SlaSection key={versionPriorites} />

        <div className="grid gap-6 xl:grid-cols-2">
          <PrioritesSection onModification={() => setVersionPriorites((v) => v + 1)} />
          <StatutsSection />
        </div>

        <CategoriesSection />
      </div>
    </div>
  );
}