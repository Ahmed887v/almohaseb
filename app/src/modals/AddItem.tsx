import { useState } from 'react';
import Modal from '../components/Modal';
import { getTodayDate } from '../utils';

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: { name: string; price: number; date: string }) => void;
}

export default function AddItemModal({ isOpen, onClose, onSave }: AddItemModalProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [date, setDate] = useState(getTodayDate());
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('اسم السلعة مطلوب'); return; }
    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) { setError('السعر يجب أن يكون أكبر من صفر'); return; }
    onSave({ name: name.trim(), price: priceNum, date });
    setName(''); setPrice(''); setDate(getTodayDate()); setError('');
    onClose();
  };

  const handleClose = () => {
    setName(''); setPrice(''); setDate(getTodayDate()); setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="إضافة سلعة جديدة">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
            اسم السلعة <span className="text-[#B8321A]">*</span>
          </label>
          <input type="text" value={name} onChange={(e) => { setName(e.target.value); setError(''); }}
            className={`w-full h-11 px-4 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[#2D5A3D]/20 ${error ? 'border-[#B8321A] bg-[#FCEAE7]/30' : 'border-[#D9D3CC] bg-[#FAFAF7] focus:border-[#2D5A3D]'}`}
            placeholder="مثال: فستان، عباية، بلوزة..." autoFocus />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
            السعر <span className="text-[#B8321A]">*</span>
          </label>
          <div className="relative">
            <input type="number" step="0.01" min="0.01" value={price}
              onChange={(e) => { setPrice(e.target.value); setError(''); }}
              className={`w-full h-11 px-4 pl-16 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[#2D5A3D]/20 ${error ? 'border-[#B8321A] bg-[#FCEAE7]/30' : 'border-[#D9D3CC] bg-[#FAFAF7] focus:border-[#2D5A3D]'}`}
              style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }} placeholder="0.00" />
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
          <button type="submit"
            className="flex-1 px-4 py-2.5 rounded-lg bg-[#2D5A3D] text-white text-sm font-medium hover:bg-[#1F4530] transition-colors shadow-sm">
            إضافة السلعة
          </button>
        </div>
      </form>
    </Modal>
  );
}
