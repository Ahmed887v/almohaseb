import { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';
import type { ToastType } from '../utils';

interface ToastProps {
  message: string;
  type: ToastType;
  visible: boolean;
  onDismiss: () => void;
}

export default function Toast({ message, type, visible, onDismiss }: ToastProps) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onDismiss, 3000);
      return () => clearTimeout(timer);
    }
  }, [visible, onDismiss]);

  if (!visible) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] flex items-center gap-3 px-5 py-3 rounded-lg shadow-lg text-white"
      style={{ backgroundColor: type === 'success' ? '#2D5A3D' : '#B8321A', animation: 'slideIn 300ms ease-out' }}>
      {type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <XCircle className="w-5 h-5 shrink-0" />}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onDismiss} className="p-0.5 rounded hover:bg-white/20 transition-colors" aria-label="إغلاق">
        <X className="w-4 h-4" />
      </button>
      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
      `}</style>
    </div>
  );
}
