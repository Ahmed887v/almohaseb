import { CheckCircle, AlertCircle } from 'lucide-react';

interface StatusBadgeProps {
  isPaid: boolean;
}

export default function StatusBadge({ isPaid }: StatusBadgeProps) {
  if (isPaid) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#E8F0EC] text-[#2D5A3D] text-sm font-medium whitespace-nowrap">
        <CheckCircle className="w-4 h-4" />
        <span>سدد بالكامل</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FCEAE7] text-[#B8321A] text-sm font-medium whitespace-nowrap">
      <AlertCircle className="w-4 h-4" />
      <span>مستحق</span>
    </span>
  );
}
