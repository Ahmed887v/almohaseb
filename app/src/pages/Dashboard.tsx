import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Search, Package, Receipt, UserPlus, Plus, Trash2, ExternalLink } from 'lucide-react';
import { trpc } from '@/providers/trpc';
import { formatDate, getDayName, formatCurrency, getCustomerTotals, getRemainingAfterPayment } from '../utils';
import type { ToastType } from '../utils';
import SummaryCard from '../components/SummaryCard';
import EmptyState from '../components/EmptyState';
import AddCustomerModal from '../modals/AddCustomer';
import AddItemModal from '../modals/AddItem';
import AddPaymentModal from '../modals/AddPayment';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';

export default function Dashboard() {
  const navigate = useNavigate();
  const utils = trpc.useUtils();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);

  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ type: 'item' | 'payment'; id: number; customerId: number } | null>(null);

  const [toast, setToast] = useState<{ message: string; type: ToastType; visible: boolean }>({ message: '', type: 'success', visible: false });
  const showToast = (message: string, type: ToastType = 'success') => setToast({ message, type, visible: true });

  // tRPC queries & mutations
  const { data: customers = [] } = trpc.customer.list.useQuery();
  const { data: summary } = trpc.customer.summary.useQuery();

  const createCustomer = trpc.customer.create.useMutation({
    onSuccess: () => { utils.customer.list.invalidate(); utils.customer.summary.invalidate(); showToast('تم إضافة العميل بنجاح'); },
  });
  const addItemMutation = trpc.customer.addItem.useMutation({
    onSuccess: () => { utils.customer.list.invalidate(); utils.customer.summary.invalidate(); showToast('تم إضافة السلعة بنجاح'); },
  });
  const addPaymentMutation = trpc.customer.addPayment.useMutation({
    onSuccess: () => { utils.customer.list.invalidate(); utils.customer.summary.invalidate(); showToast('تم تسجيل الدفعة بنجاح'); },
  });
  const deleteItemMutation = trpc.customer.deleteItem.useMutation({
    onSuccess: () => { utils.customer.list.invalidate(); utils.customer.summary.invalidate(); showToast('تم حذف السلعة'); },
  });
  const deletePaymentMutation = trpc.customer.deletePayment.useMutation({
    onSuccess: () => { utils.customer.list.invalidate(); utils.customer.summary.invalidate(); showToast('تم حذف الدفعة'); },
  });

  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return customers.filter((c) => c.name.toLowerCase().includes(searchQuery.trim().toLowerCase()));
  }, [searchQuery, customers]);

  const selectedCustomer = useMemo(() => {
    if (!selectedCustomerId) return null;
    return customers.find((c) => c.id === selectedCustomerId) ?? null;
  }, [selectedCustomerId, customers]);

  const totals = useMemo(() => {
    if (!selectedCustomer) return null;
    return getCustomerTotals(selectedCustomer);
  }, [selectedCustomer]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredCustomers.length > 0) {
      setSelectedCustomerId(filteredCustomers[0].id);
      setSearchQuery(filteredCustomers[0].name);
    }
  };

  const handleCustomerSelect = (customer: typeof customers[0]) => {
    setSelectedCustomerId(customer.id);
    setSearchQuery(customer.name);
  };

  const handleAddCustomer = (name: string, phone?: string, notes?: string) => {
    createCustomer.mutate({ name, phone, notes });
  };

  const handleAddItem = (item: { name: string; price: number; date: string }) => {
    if (selectedCustomer) {
      addItemMutation.mutate({ customerId: selectedCustomer.id, ...item });
    }
  };

  const handleAddPayment = (payment: { amount: number; date: string }) => {
    if (selectedCustomer) {
      addPaymentMutation.mutate({ customerId: selectedCustomer.id, ...payment });
    }
  };

  const handleDeleteItem = () => {
    if (confirmDelete && confirmDelete.type === 'item') {
      deleteItemMutation.mutate({ id: confirmDelete.id, customerId: confirmDelete.customerId });
    }
  };

  const handleDeletePayment = () => {
    if (confirmDelete && confirmDelete.type === 'payment') {
      deletePaymentMutation.mutate({ id: confirmDelete.id, customerId: confirmDelete.customerId });
    }
  };

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="bg-white rounded-xl shadow-md p-5 md:p-6">
        <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">البحث عن عميل</h2>
        <form onSubmit={handleSearch} className="relative">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <input type="text" value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); if (!e.target.value.trim()) setSelectedCustomerId(null); }}
                className="w-full h-12 px-4 pr-12 rounded-lg border border-[#D9D3CC] bg-[#FAFAF7] text-sm focus:outline-none focus:border-[#2D5A3D] focus:ring-2 focus:ring-[#2D5A3D]/20 transition-colors"
                placeholder="اكتب اسم العميل..." />
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8A8A8A]" />
            </div>
            <button type="submit"
              className="h-12 px-6 rounded-lg bg-[#2D5A3D] text-white text-sm font-medium hover:bg-[#1F4530] transition-colors shadow-sm flex items-center gap-2">
              <Search className="w-4 h-4" />
              <span className="hidden md:inline">بحث</span>
            </button>
          </div>

          {/* Autocomplete dropdown */}
          {searchQuery.trim() && !selectedCustomer && filteredCustomers.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-[#E8E3DC] z-10 overflow-hidden">
              {filteredCustomers.map((customer) => {
                const t = getCustomerTotals(customer);
                return (
                  <button key={customer.id} type="button" onClick={() => handleCustomerSelect(customer)}
                    className="w-full text-right px-4 py-3 hover:bg-[#F5F0EB] transition-colors flex items-center justify-between border-b border-[#E8E3DC] last:border-b-0">
                    <span className="text-sm font-medium text-[#1A1A1A]">{customer.name}</span>
                    <span className="text-xs text-[#8A8A8A]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>
                      متبقي: {formatCurrency(Math.max(0, t.remaining))}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* No results */}
          {searchQuery.trim() && !selectedCustomer && filteredCustomers.length === 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-[#E8E3DC] z-10 p-6 text-center">
              <p className="text-sm text-[#5C5C5C] mb-3">لا يوجد عميل بهذا الاسم</p>
              <button type="button" onClick={() => setShowAddCustomer(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E8F0EC] text-[#2D5A3D] text-sm font-medium hover:bg-[#d4e4dc] transition-colors">
                <UserPlus className="w-4 h-4" />
                إضافة عميل جديد
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Customer Details */}
      {selectedCustomer && totals && (
        <div className="space-y-6" style={{ animation: 'fadeInUp 400ms ease-out' }}>
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#1A1A1A]">{selectedCustomer.name}</h2>
              {selectedCustomer.phone && (
                <p className="text-sm text-[#8A8A8A] mt-1" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>
                  {selectedCustomer.phone}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowAddItem(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#2D5A3D] text-[#2D5A3D] text-sm font-medium hover:bg-[#E8F0EC] transition-colors">
                <Plus className="w-4 h-4" />
                إضافة سلعة
              </button>
              {!totals.isFullyPaid && (
                <button onClick={() => setShowAddPayment(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2D5A3D] text-white text-sm font-medium hover:bg-[#1F4530] transition-colors shadow-sm">
                  <Receipt className="w-4 h-4" />
                  تسجيل دفعة
                </button>
              )}
              <button onClick={() => navigate(`/customers`)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-[#8A8A8A] hover:bg-[#F5F0EB] transition-colors" aria-label="عرض صفحة العميل">
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SummaryCard title="إجمالي الدين" subtitle="مبلغ السلع" amount={totals.totalDebt} variant="debt" />
            <SummaryCard title="إجمالي المدفوعات" subtitle="ما تم سداده" amount={totals.totalPaid} variant="paid" />
            <SummaryCard title="المتبقي" subtitle="الباقي" amount={Math.max(0, totals.remaining)} variant="remaining" />
          </div>

          {/* Fully paid banner */}
          {totals.isFullyPaid && (
            <div className="bg-[#E8F0EC] border border-[#2D5A3D]/20 rounded-lg p-4 text-center">
              <p className="text-[#2D5A3D] font-semibold">تم السداد بالكامل ✅</p>
            </div>
          )}

          {/* Two Column: Items & Payments */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Items Table */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E8E3DC] bg-[#FAFAF7]">
                <Package className="w-5 h-5 text-[#C4851A]" />
                <h3 className="font-semibold text-[#1A1A1A]">السلع المستلمة</h3>
                <span className="mr-auto text-xs text-[#8A8A8A] bg-[#F5F0EB] px-2 py-0.5 rounded-full">{selectedCustomer.items.length}</span>
              </div>
              {selectedCustomer.items.length === 0 ? (
                <EmptyState icon={<Package className="w-8 h-8" />} message="لا توجد سلع مسجلة" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-[#FAFAF7] border-b border-[#E8E3DC]">
                        <th className="text-right px-4 py-3 text-xs font-semibold text-[#5C5C5C]" style={{ width: 50 }}>#</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-[#5C5C5C]">اسم السلعة</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-[#5C5C5C]">التاريخ</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-[#5C5C5C]">السعر</th>
                        <th className="px-4 py-3" style={{ width: 50 }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedCustomer.items.map((item, index) => (
                        <tr key={item.id} className="border-b border-[#E8E3DC] last:border-b-0 hover:bg-[#F5F0EB]/50 transition-colors">
                          <td className="px-4 py-3 text-sm text-[#8A8A8A]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{index + 1}</td>
                          <td className="px-4 py-3 text-sm text-[#1A1A1A] font-medium">{item.name}</td>
                          <td className="px-4 py-3 text-sm text-[#5C5C5C]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatDate(item.date)}</td>
                          <td className="px-4 py-3 text-sm font-medium text-[#C4851A]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatCurrency(item.price)}</td>
                          <td className="px-4 py-3">
                            <button onClick={() => setConfirmDelete({ type: 'item', id: item.id, customerId: selectedCustomer.id })}
                              className="p-1.5 rounded-md text-[#8A8A8A] hover:text-[#B8321A] hover:bg-[#FCEAE7] transition-colors" aria-label="حذف السلعة">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#E8F0EC]">
                        <td colSpan={3} className="px-4 py-3 text-sm font-semibold text-[#1A1A1A]">الإجمالي</td>
                        <td colSpan={2} className="px-4 py-3 text-sm font-semibold text-[#2D5A3D]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatCurrency(totals.totalDebt)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>

            {/* Payments Table */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E8E3DC] bg-[#FAFAF7]">
                <Receipt className="w-5 h-5 text-[#2D5A3D]" />
                <h3 className="font-semibold text-[#1A1A1A]">المدفوعات</h3>
                <span className="mr-auto text-xs text-[#8A8A8A] bg-[#F5F0EB] px-2 py-0.5 rounded-full">{selectedCustomer.payments.length}</span>
              </div>
              {selectedCustomer.payments.length === 0 ? (
                <EmptyState icon={<Receipt className="w-8 h-8" />} message="لا توجد مدفوعات مسجلة" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-[#FAFAF7] border-b border-[#E8E3DC]">
                        <th className="text-right px-4 py-3 text-xs font-semibold text-[#5C5C5C]" style={{ width: 40 }}>#</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-[#5C5C5C]">المبلغ</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-[#5C5C5C]">التاريخ</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-[#5C5C5C]">اليوم</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-[#5C5C5C]">المتبقي</th>
                        <th className="px-4 py-3" style={{ width: 50 }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedCustomer.payments.map((payment, index) => {
                        const remaining = getRemainingAfterPayment(selectedCustomer, index);
                        return (
                          <tr key={payment.id} className="border-b border-[#E8E3DC] last:border-b-0 hover:bg-[#F5F0EB]/50 transition-colors">
                            <td className="px-4 py-3 text-sm text-[#8A8A8A]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{index + 1}</td>
                            <td className="px-4 py-3 text-sm font-medium text-[#2D5A3D]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatCurrency(payment.amount)}</td>
                            <td className="px-4 py-3 text-sm text-[#5C5C5C]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatDate(payment.date)}</td>
                            <td className="px-4 py-3 text-sm text-[#5C5C5C]">{getDayName(payment.date)}</td>
                            <td className="px-4 py-3 text-sm font-medium" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace', color: remaining <= 0 ? '#2D5A3D' : '#B8321A' }}>
                              {formatCurrency(Math.max(0, remaining))}
                            </td>
                            <td className="px-4 py-3">
                              <button onClick={() => setConfirmDelete({ type: 'payment', id: payment.id, customerId: selectedCustomer.id })}
                                className="p-1.5 rounded-md text-[#8A8A8A] hover:text-[#B8321A] hover:bg-[#FCEAE7] transition-colors" aria-label="حذف الدفعة">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#E8F0EC]">
                        <td colSpan={2} className="px-4 py-3 text-sm font-semibold text-[#1A1A1A]">الإجمالي</td>
                        <td colSpan={3} className="px-4 py-3 text-sm font-semibold text-[#2D5A3D]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatCurrency(totals.totalPaid)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Empty state (no search) */}
      {!selectedCustomer && !searchQuery.trim() && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <div className="w-20 h-20 rounded-full bg-[#E8F0EC] flex items-center justify-center mx-auto mb-4">
            <Search className="w-10 h-10 text-[#2D5A3D]" />
          </div>
          <h3 className="text-lg font-semibold text-[#1A1A1A] mb-2">ابحث عن عميل</h3>
          <p className="text-sm text-[#8A8A8A] mb-6">اكتب اسم العميل في مربع البحث أعلاه لعرض تفاصيله</p>
          {summary && (
            <div className="flex items-center justify-center gap-6 text-sm">
              <div className="text-center">
                <p className="text-[#8A8A8A]">العملاء</p>
                <p className="font-semibold text-[#2D5A3D] text-lg" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{summary.customerCount}</p>
              </div>
              <div className="text-center">
                <p className="text-[#8A8A8A]">إجمالي الديون</p>
                <p className="font-semibold text-[#C4851A] text-lg" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatCurrency(summary.totalDebt)}</p>
              </div>
              <div className="text-center">
                <p className="text-[#8A8A8A]">المتبقي</p>
                <p className="font-semibold text-[#B8321A] text-lg" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatCurrency(Math.max(0, summary.totalDebt - summary.totalPaid))}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <AddCustomerModal isOpen={showAddCustomer} onClose={() => setShowAddCustomer(false)} onSave={handleAddCustomer} />
      <AddItemModal isOpen={showAddItem} onClose={() => setShowAddItem(false)} onSave={handleAddItem} />
      <AddPaymentModal isOpen={showAddPayment} onClose={() => setShowAddPayment(false)} onSave={handleAddPayment} maxAmount={Math.max(0, totals?.remaining || 0)} />

      <ConfirmModal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)}
        onConfirm={confirmDelete?.type === 'item' ? handleDeleteItem : handleDeletePayment}
        title="تأكيد الحذف"
        message={confirmDelete?.type === 'item' ? 'هل أنت متأكد من حذف هذه السلعة؟ سيتم تحديث إجمالي الدين تلقائياً.' : 'هل أنت متأكد من حذف هذه الدفعة؟ سيتم تحديث المبلغ المتبقي تلقائياً.'} />

      <Toast message={toast.message} type={toast.type} visible={toast.visible} onDismiss={() => setToast((t) => ({ ...t, visible: false }))} />

      <style>{`@keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}
