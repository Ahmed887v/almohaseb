import { formatCurrency } from '../utils';

interface SummaryCardProps {
  title: string;
  subtitle: string;
  amount: number;
  variant: 'debt' | 'paid' | 'remaining';
}

const variantStyles = {
  debt: { border: 'border-t-[#C4851A]', color: 'text-[#C4851A]' },
  paid: { border: 'border-t-[#2D5A3D]', color: 'text-[#2D5A3D]' },
  remaining: { border: 'border-t-[#B8321A]', color: 'text-[#B8321A]' },
};

export default function SummaryCard({ title, subtitle, amount, variant }: SummaryCardProps) {
  const styles = variantStyles[variant];
  const isZero = amount <= 0;
  const displayColor = variant === 'remaining' && isZero ? 'text-[#2D5A3D]' : styles.color;

  return (
    <div className={`bg-white rounded-lg shadow-md border-t-4 ${styles.border} p-5 transition-all hover:shadow-lg`}>
      <p className="text-sm font-medium text-[#5C5C5C] mb-1">{title}</p>
      <p className={`text-2xl font-semibold ${displayColor} mb-1`} style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>
        {formatCurrency(amount)}
      </p>
      <p className="text-xs text-[#8A8A8A]">{subtitle}</p>
    </div>
  );
}
