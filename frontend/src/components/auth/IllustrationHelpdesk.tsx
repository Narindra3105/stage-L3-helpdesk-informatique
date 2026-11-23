interface IllustrationHelpdeskProps {
  className?: string;
}

const COULEURS_PRIORITE = ['#f59e0b', '#3b82f6', '#22c55e'];
const COLONNES_TOUCHES = [0, 1, 2, 3, 4, 5];
const LIGNES_TOUCHES = [0, 1, 2, 3];

export default function IllustrationHelpdesk({ className }: IllustrationHelpdeskProps) {
  return (
    <svg
      viewBox="0 0 480 420"
      className={className}
      role="img"
      aria-label="Illustration d'un portable affichant des tickets de support, entouré d'un bouclier, d'un casque et d'engrenages"
    >
      <defs>
        <linearGradient id="ih-ecran" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dbeafe" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id="ih-bouclier" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#93c5fd" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
      </defs>

      <g fill="none" stroke="#ffffff">
        <ellipse cx="240" cy="300" rx="222" ry="108" strokeOpacity="0.14" />
        <ellipse cx="240" cy="300" rx="172" ry="84" strokeOpacity="0.22" />
        <ellipse cx="240" cy="300" rx="126" ry="62" strokeOpacity="0.3" />
      </g>

      <ellipse cx="240" cy="352" rx="150" ry="36" fill="#0b1f6b" opacity="0.35" />

      <polygon points="110,280 240,345 240,359 110,294" fill="#93b4f5" />
      <polygon points="240,345 370,280 370,294 240,359" fill="#6f95ee" />
      <polygon points="110,280 240,215 370,280 240,345" fill="#f3f7ff" />

      <g transform="matrix(1 -0.5 1 0.5 110 280)">
        {LIGNES_TOUCHES.map((ligne) =>
          COLONNES_TOUCHES.map((colonne) => (
            <rect
              key={`${ligne}-${colonne}`}
              x={10 + colonne * 18}
              y={12 + ligne * 18}
              width="14"
              height="14"
              rx="3"
              fill="#c9dcff"
            />
          ))
        )}
        <rect x="40" y="94" width="50" height="26" rx="6" fill="#dbe7ff" />
      </g>

      <g transform="matrix(1 -0.5 0 1 110 280)">
        <rect x="0" y="-140" width="130" height="140" rx="6" fill="#1e40af" />
        <rect x="6" y="-134" width="118" height="128" rx="3" fill="url(#ih-ecran)" />
        <rect x="6" y="-134" width="118" height="18" rx="3" fill="#2563eb" />
        <circle cx="16" cy="-125" r="2.5" fill="#ffffff" opacity="0.85" />
        <circle cx="25" cy="-125" r="2.5" fill="#ffffff" opacity="0.6" />
        <circle cx="34" cy="-125" r="2.5" fill="#ffffff" opacity="0.4" />

        {COULEURS_PRIORITE.map((couleur, index) => {
          const y = -108 + index * 30;
          return (
            <g key={couleur}>
              <rect x="14" y={y} width="102" height="22" rx="5" fill="#ffffff" stroke="#bfdbfe" />
              <circle cx="26" cy={y + 11} r="5" fill={couleur} />
              <rect x="38" y={y + 5} width="48" height="4" rx="2" fill="#94a3b8" opacity="0.7" />
              <rect x="38" y={y + 13} width="32" height="3" rx="1.5" fill="#cbd5e1" />
              <rect x="94" y={y + 7} width="16" height="8" rx="4" fill="#dbeafe" />
            </g>
          );
        })}

        <rect x="14" y="-22" width="42" height="10" rx="5" fill="#2563eb" />
      </g>

      <g transform="matrix(1 0.5 0 1 310 52)">
        <rect x="5" y="7" width="100" height="64" rx="8" fill="#0b1f6b" opacity="0.28" />
        <rect x="0" y="0" width="100" height="64" rx="8" fill="#ffffff" />
        <rect x="0" y="0" width="7" height="64" rx="3" fill="#2563eb" />
        <text
          x="16"
          y="17"
          fontSize="10"
          fontWeight="700"
          fill="#1e3a8a"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          Ticket #1042
        </text>
        <rect x="16" y="26" width="62" height="5" rx="2.5" fill="#cbd5e1" />
        <rect x="16" y="36" width="44" height="4" rx="2" fill="#e2e8f0" />
        <rect x="16" y="47" width="36" height="11" rx="5.5" fill="#dcfce7" />
        <text
          x="23"
          y="55"
          fontSize="7.5"
          fontWeight="700"
          fill="#15803d"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          Résolu
        </text>
      </g>

      <g transform="translate(62 150)">
        <circle r="50" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeDasharray="4 7" />
        <path
          d="M0,-34 L26,-24 V2 C26,20 12,32 0,38 C-12,32 -26,20 -26,2 V-24 Z"
          fill="url(#ih-bouclier)"
          stroke="#ffffff"
          strokeWidth="3"
        />
        <path
          d="M-11,2 L-3,11 L13,-8"
          fill="none"
          stroke="#ffffff"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      <g transform="translate(212 40)" fill="none" stroke="#ffffff" strokeLinecap="round">
        <path d="M-20,6 a20,20 0 0 1 40,0" strokeWidth="5" />
        <rect x="-27" y="3" width="11" height="19" rx="5" fill="#ffffff" stroke="none" />
        <rect x="16" y="3" width="11" height="19" rx="5" fill="#ffffff" stroke="none" />
        <path d="M21,20 q0,12 -14,12" strokeWidth="3" />
        <circle cx="6" cy="32" r="3.5" fill="#ffffff" stroke="none" />
      </g>

      <g transform="translate(410 338)">
        <circle r="21" fill="none" stroke="#93c5fd" strokeWidth="8" strokeDasharray="5 5.47" />
        <circle r="18" fill="#60a5fa" />
        <circle r="7" fill="#1e40af" />
      </g>
      <g transform="translate(446 372) scale(0.55)">
        <circle r="21" fill="none" stroke="#bfdbfe" strokeWidth="8" strokeDasharray="5 5.47" />
        <circle r="18" fill="#93c5fd" />
        <circle r="7" fill="#1e40af" />
      </g>

      <g fill="#ffffff">
        <circle cx="40" cy="260" r="3" opacity="0.5" />
        <circle cx="448" cy="210" r="4" opacity="0.4" />
        <circle cx="300" cy="24" r="3" opacity="0.5" />
        <circle cx="90" cy="60" r="2.5" opacity="0.45" />
        <circle cx="430" cy="60" r="2.5" opacity="0.45" />
      </g>
    </svg>
  );
}