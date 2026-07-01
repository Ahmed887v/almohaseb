import { useState } from 'react';
import Modal from '../components/Modal';

interface AddCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, phone?: string, notes?: string) => void;
}

export default function AddCustomerModal({ isOpen, onClose, onSave }: AddCustomerModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('اسم العميل مطلوب'); return; }
    onSave(name.trim(), phone.trim() || undefined, notes.trim() || undefined);
    setName(''); setPhone(''); setNotes(''); setError('');
    onClose();
  };

  const handleClose = () => {
    setName(''); setPhone(''); setNotes(''); setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="عميل جديد">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
            اسم العميل <span className="text-[#B8321A]">*</span>
          </label>
          <input type="text" value={name} onChange={(e) => { setName(e.target.value); setError(''); }}
            className={`w-full h-11 px-4 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[#2D5A3D]/20 ${error ? 'border-[#B8321A] bg-[#FCEAE7]/30' : 'border-[#D9D3CC] bg-[#FAFAF7] focus:border-[#2D5A3D]'}`}
            placeholder="اكتب اسم العميل..." autoFocus />
          {error && <p className="text-xs text-[#B8321A] mt-1">{error}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
            رقم الهاتف <span className="text-[#8A8A8A]">(اختياري)</span>
          </label>
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
            className="w-full h-11 px-4 rounded-lg border border-[#D9D3CC] bg-[#FAFAF7] text-sm focus:outline-none focus:border-[#2D5A3D] focus:ring-2 focus:ring-[#2D5A3D]/20 transition-colors"
            style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }} placeholder="01xxxxxxxx" />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
            ملاحظات <span className="text-[#8A8A8A]">(اختياري)</span>
          </label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
            className="w-full px-4 py-3 rounded-lg border border-[#D9D3CC] bg-[#FAFAF7] text-sm focus:outline-none focus:border-[#2D5A3D] focus:ring-2 focus:ring-[#2D5A3D]/20 transition-colors resize-none"
            placeholder="أي ملاحظات إضافية..." />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={handleClose}
            className="flex-1 px-4 py-2.5 rounded-lg border border-[#D9D3CC] text-[#5C5C5C] text-sm font-medium hover:bg-[#F5F0EB] transition-colors">
            إلغاء
          </button>
          <button type="submit"
            className="flex-1 px-4 py-2.5 rounded-lg bg-[#2D5A3D] text-white text-sm font-medium hover:bg-[#1F4530] transition-colors shadow-sm">
            إضافة
          </button>
        </div>
      </form>
    </Modal>
  );
}
