import Modal from './Modal';
import { AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message }: ConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="420px">
      <div className="flex flex-col items-center text-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[#FCEAE7] flex items-center justify-center">
          <AlertTriangle className="w-7 h-7 text-[#B8321A]" />
        </div>
        <p className="text-[#5C5C5C] text-sm leading-relaxed">{message}</p>
        <div className="flex gap-3 w-full mt-2">
          <button onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-lg border border-[#D9D3CC] text-[#5C5C5C] text-sm font-medium hover:bg-[#F5F0EB] transition-colors">
            إلغاء
          </button>
          <button onClick={() => { onConfirm(); onClose(); }}
            className="flex-1 px-4 py-2.5 rounded-lg bg-[#B8321A] text-white text-sm font-medium hover:bg-[#9A2B16] transition-colors">
            حذف
          </button>
        </div>
      </div>
    </Modal>
  );
}
