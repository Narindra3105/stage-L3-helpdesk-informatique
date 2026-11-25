interface PriorityBadgeProps {
  nom: string;
  couleur: string;
}

export default function PriorityBadge({ nom, couleur }: PriorityBadgeProps) {
  return (
    <span
      className="inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold"
      style={{ backgroundColor: `${couleur}1A`, color: couleur }}
    >
      {nom}
    </span>
  );
}