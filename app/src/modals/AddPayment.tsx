import { useState } from 'react';
import Modal from '../components/Modal';
import { getTodayDate, formatCurrency } from '../utils';

interface AddPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payment: { amount: number; date: string }) => void;
  maxAmount: number;
}

export default function AddPaymentModal({ isOpen, onClose, onSave, maxAmount }: AddPaymentModalProps) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayDate());
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) { setError('المبلغ يجب أن يكون أكبر من صفر'); return; }
    if (amountNum > maxAmount) { setError(`المبلغ لا يمكن أن يتجاوز ${formatCurrency(maxAmount)}`); return; }
    onSave({ amount: amountNum, date });
    setAmount(''); setDate(getTodayDate()); setError('');
    onClose();
  };

  const handleClose = () => {
    setAmount(''); setDate(getTodayDate()); setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="تسجيل دفعة جديدة">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-[#E8F0EC] rounded-lg p-4 text-center">
          <p className="text-xs text-[#5C5C5C] mb-1">المبلغ المستحق الحالي</p>
          <p className="text-xl font-semibold text-[#2D5A3D]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>
            {formatCurrency(maxAmount)}
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
            المبلغ <span className="text-[#B8321A]">*</span>
          </label>
          <div className="relative">
            <input type="number" step="0.01" min="0.01" max={maxAmount} value={amount}
              onChange={(e) => { setAmount(e.target.value); setError(''); }}
              className={`w-full h-11 px-4 pl-16 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[#2D5A3D]/20 ${error ? 'border-[#B8321A] bg-[#FCEAE7]/30' : 'border-[#D9D3CC] bg-[#FAFAF7] focus:border-[#2D5A3D]'}`}
              style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }} placeholder="0.00" autoFocus />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#8A8A8A]">ج.م</span>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">التاريخ</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
            className="w-full h-11 px-4 rounded-lg border border-[#D9D3CC] bg-[#FAFAF7] text-sm focus:outline-none focus:border-[#2D5A3D] focus:ring-2 focus:ring-[#2D5A3D]/20 transition-colors"
            style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }} />
        </div>
        {error && <p className="text-xs text-[#B8321A]">{error}</p>}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={handleClose}
            className="flex-1 px-4 py-2.5 rounded-lg border border-[#D9D3CC] text-[#5C5C5C] text-sm font-medium hover:bg-[#F5F0EB] transition-colors">
            إلغاء
          </button>
          <button type="submit" disabled={maxAmount <= 0}
            className={`flex-1 px-4 py-2.5 rounded-lg text-white text-sm font-medium transition-colors shadow-sm ${maxAmount <= 0 ? 'bg-[#8A8A8A] cursor-not-allowed' : 'bg-[#2D5A3D] hover:bg-[#1F4530]'}`}>
            تسجيل الدفعة
          </button>
        </div>
      </form>
    </Modal>
  );
}
