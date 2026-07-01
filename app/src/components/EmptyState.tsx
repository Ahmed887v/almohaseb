import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  message: string;
  submessage?: string;
}

export default function EmptyState({ icon, message, submessage }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-16 h-16 rounded-full bg-[#F5F0EB] flex items-center justify-center mb-4 text-[#8A8A8A]">
        {icon}
      </div>
      <p className="text-[#5C5C5C] font-medium text-base">{message}</p>
      {submessage && <p className="text-[#8A8A8A] text-sm mt-1">{submessage}</p>}
    </div>
  );
}
