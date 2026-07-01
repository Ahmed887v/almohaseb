import { useState, useMemo } from 'react';
import {
  Users, UserPlus, Package, Receipt, Plus, Trash2, Search,
  ChevronDown, ChevronUp, Phone, FileText,
} from 'lucide-react';
import { trpc } from '@/providers/trpc';
import { formatDate, getDayName, formatCurrency, getCustomerTotals, getRemainingAfterPayment } from '../utils';
import type { ToastType } from '../utils';
import StatusBadge from '../components/StatusBadge';
import SummaryCard from '../components/SummaryCard';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import AddCustomerModal from '../modals/AddCustomer';
import AddItemModal from '../modals/AddItem';
import AddPaymentModal from '../modals/AddPayment';

export default function Customers() {
  const utils = trpc.useUtils();
  const { data: customers = [] } = trpc.customer.list.useQuery();

  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCustomer, setExpandedCustomer] = useState<number | null>(null);

  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [itemCustomerId, setItemCustomerId] = useState<number>(0);
  const [paymentCustomerId, setPaymentCustomerId] = useState<number>(0);
  const [confirmDeleteCustomer, setConfirmDeleteCustomer] = useState<number | null>(null);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<{ customerId: number; itemId: number } | null>(null);
  const [confirmDeletePayment, setConfirmDeletePayment] = useState<{ customerId: number; paymentId: number } | null>(null);

  const [toast, setToast] = useState<{ message: string; type: ToastType; visible: boolean }>({ message: '', type: 'success', visible: false });
  const showToast = (message: string, type: ToastType = 'success') => setToast({ message, type, visible: true });

  // Mutations
  const createCustomer = trpc.customer.create.useMutation({
    onSuccess: () => { utils.customer.list.invalidate(); utils.customer.summary.invalidate(); showToast('تم إضافة العميل بنجاح'); },
  });
  const deleteCustomerMut = trpc.customer.delete.useMutation({
    onSuccess: () => { utils.customer.list.invalidate(); utils.customer.summary.invalidate(); showToast('تم حذف العميل'); },
  });
  const addItemMut = trpc.customer.addItem.useMutation({
    onSuccess: () => { utils.customer.list.invalidate(); utils.customer.summary.invalidate(); showToast('تم إضافة السلعة بنجاح'); },
  });
  const deleteItemMut = trpc.customer.deleteItem.useMutation({
    onSuccess: () => { utils.customer.list.invalidate(); utils.customer.summary.invalidate(); showToast('تم حذف السلعة'); },
  });
  const addPaymentMut = trpc.customer.addPayment.useMutation({
    onSuccess: () => { utils.customer.list.invalidate(); utils.customer.summary.invalidate(); showToast('تم تسجيل الدفعة بنجاح'); },
  });
  const deletePaymentMut = trpc.customer.deletePayment.useMutation({
    onSuccess: () => { utils.customer.list.invalidate(); utils.customer.summary.invalidate(); showToast('تم حذف الدفعة'); },
  });

  const filteredCustomers = useMemo(() => {
    let result = [...customers];
    if (searchQuery.trim()) {
      result = result.filter((c) => c.name.toLowerCase().includes(searchQuery.trim().toLowerCase()));
    }
    result.sort((a, b) => {
      const aPaid = getCustomerTotals(a).isFullyPaid;
      const bPaid = getCustomerTotals(b).isFullyPaid;
      if (aPaid !== bPaid) return aPaid ? 1 : -1;
      return a.name.localeCompare(b.name, 'ar');
    });
    return result;
  }, [customers, searchQuery]);

  const globalTotals = useMemo(() => {
    let totalDebt = 0, totalPaid = 0;
    customers.forEach((c) => {
      const t = getCustomerTotals(c);
      totalDebt += t.totalDebt;
      totalPaid += t.totalPaid;
    });
    return { totalDebt, totalPaid, remaining: totalDebt - totalPaid };
  }, [customers]);

  const toggleExpand = (customerId: number) => {
    setExpandedCustomer((prev) => (prev === customerId ? null : customerId));
  };

  const handleAddCustomer = (name: string, phone?: string, notes?: string) => {
    createCustomer.mutate({ name, phone, notes });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#E8F0EC] rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5 text-[#2D5A3D]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">قائمة العملاء</h2>
            <p className="text-xs text-[#8A8A8A]">{customers.length} عميل</p>
          </div>
        </div>
        <button onClick={() => setShowAddCustomer(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2D5A3D] text-white text-sm font-medium hover:bg-[#1F4530] transition-colors shadow-sm">
          <UserPlus className="w-4 h-4" />
          عميل جديد
        </button>
      </div>

      {/* Global Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard title="إجمالي الديون" subtitle="على كل العملاء" amount={globalTotals.totalDebt} variant="debt" />
        <SummaryCard title="إجمالي المدفوعات" subtitle="ما تم سداده" amount={globalTotals.totalPaid} variant="paid" />
        <SummaryCard title="إجمالي المتبقي" subtitle="صافي المطلوب" amount={Math.max(0, globalTotals.remaining)} variant="remaining" />
      </div>

      {/* Search */}
      <div className="relative">
        <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-11 px-4 pr-12 rounded-lg border border-[#D9D3CC] bg-white text-sm focus:outline-none focus:border-[#2D5A3D] focus:ring-2 focus:ring-[#2D5A3D]/20 transition-colors shadow-sm"
          placeholder="البحث في العملاء..." />
        <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A8A8A]" />
      </div>

      {/* Customer Index */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12">
          <EmptyState icon={<Users className="w-8 h-8" />} message={searchQuery.trim() ? 'لا يوجد عميل مطابق للبحث' : 'لا يوجد عملاء'}
            submessage={searchQuery.trim() ? '' : 'اضغط على "عميل جديد" لإضافة أول عميل'} />
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCustomers.map((customer, index) => {
            const totals = getCustomerTotals(customer);
            const isExpanded = expandedCustomer === customer.id;

            return (
              <div key={customer.id} className="bg-white rounded-xl shadow-md overflow-hidden transition-all hover:shadow-lg">
                {/* Header Row */}
                <button onClick={() => toggleExpand(customer.id)}
                  className="w-full text-right px-5 py-4 flex items-center gap-4 hover:bg-[#FAFAF7] transition-colors">
                  <span className="w-8 h-8 rounded-full bg-[#E8F0EC] flex items-center justify-center text-sm font-semibold text-[#2D5A3D] shrink-0"
                    style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{index + 1}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-[#1A1A1A] truncate">{customer.name}</h3>
                    {customer.phone && (
                      <div className="flex items-center gap-1 text-xs text-[#8A8A8A]">
                        <Phone className="w-3 h-3" />
                        <span style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{customer.phone}</span>
                      </div>
                    )}
                  </div>
                  <div className="hidden md:flex items-center gap-6 text-sm">
                    <div className="text-center">
                      <p className="text-[#8A8A8A] text-xs">السلع</p>
                      <p className="font-medium text-[#1A1A1A]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{customer.items.length}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[#8A8A8A] text-xs">الدين</p>
                      <p className="font-medium text-[#C4851A]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatCurrency(totals.totalDebt)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[#8A8A8A] text-xs">المتبقي</p>
                      <p className="font-medium" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace', color: totals.isFullyPaid ? '#2D5A3D' : '#B8321A' }}>
                        {formatCurrency(Math.max(0, totals.remaining))}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge isPaid={totals.isFullyPaid} />
                    {isExpanded ? <ChevronUp className="w-5 h-5 text-[#8A8A8A]" /> : <ChevronDown className="w-5 h-5 text-[#8A8A8A]" />}
                  </div>
                </button>

                {/* Expanded Detail */}
                {isExpanded && (
                  <div className="border-t border-[#E8E3DC] px-5 py-5 space-y-5"
                    style={{ animation: 'fadeInDown 300ms ease-out' }}>
                    {customer.notes && (
                      <div className="flex items-start gap-2 text-sm text-[#5C5C5C] bg-[#FAFAF7] rounded-lg p-3">
                        <FileText className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{customer.notes}</span>
                      </div>
                    )}

                    {/* Mini Summary */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-[#FCEAE7]/50 rounded-lg p-3 text-center">
                        <p className="text-xs text-[#8A8A8A]">الدين</p>
                        <p className="text-sm font-semibold text-[#C4851A]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatCurrency(totals.totalDebt)}</p>
                      </div>
                      <div className="bg-[#E8F0EC]/50 rounded-lg p-3 text-center">
                        <p className="text-xs text-[#8A8A8A]">المدفوع</p>
                        <p className="text-sm font-semibold text-[#2D5A3D]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatCurrency(totals.totalPaid)}</p>
                      </div>
                      <div className={`${totals.isFullyPaid ? 'bg-[#E8F0EC]/50' : 'bg-[#FCEAE7]/50'} rounded-lg p-3 text-center`}>
                        <p className="text-xs text-[#8A8A8A]">المتبقي</p>
                        <p className="text-sm font-semibold" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace', color: totals.isFullyPaid ? '#2D5A3D' : '#B8321A' }}>
                          {formatCurrency(Math.max(0, totals.remaining))}
                        </p>
                      </div>
                    </div>

                    {/* Items & Payments Tables */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      {/* Items */}
                      <div className="border border-[#E8E3DC] rounded-lg overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-3 bg-[#FAFAF7] border-b border-[#E8E3DC]">
                          <div className="flex items-center gap-2">
                            <Package className="w-4 h-4 text-[#C4851A]" />
                            <span className="text-sm font-medium text-[#1A1A1A]">السلع</span>
                          </div>
                          <button onClick={() => { setItemCustomerId(customer.id); setShowAddItem(true); }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#E8F0EC] text-[#2D5A3D] text-xs font-medium hover:bg-[#d4e4dc] transition-colors">
                            <Plus className="w-3 h-3" />
                            إضافة
                          </button>
                        </div>
                        {customer.items.length === 0 ? (
                          <div className="py-6 text-center"><p className="text-sm text-[#8A8A8A]">لا توجد سلع</p></div>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead><tr className="bg-[#FAFAF7]/50">
                                <th className="text-right px-3 py-2.5 text-xs font-medium text-[#5C5C5C]">#</th>
                                <th className="text-right px-3 py-2.5 text-xs font-medium text-[#5C5C5C]">السلعة</th>
                                <th className="text-right px-3 py-2.5 text-xs font-medium text-[#5C5C5C]">التاريخ</th>
                                <th className="text-right px-3 py-2.5 text-xs font-medium text-[#5C5C5C]">السعر</th>
                                <th className="px-2 py-2.5"></th>
                              </tr></thead>
                              <tbody>
                                {customer.items.map((item, i) => (
                                  <tr key={item.id} className="border-t border-[#E8E3DC] hover:bg-[#F5F0EB]/30 transition-colors">
                                    <td className="px-3 py-2.5 text-sm text-[#8A8A8A]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{i + 1}</td>
                                    <td className="px-3 py-2.5 text-sm text-[#1A1A1A]">{item.name}</td>
                                    <td className="px-3 py-2.5 text-sm text-[#5C5C5C]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatDate(item.date)}</td>
                                    <td className="px-3 py-2.5 text-sm font-medium text-[#C4851A]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatCurrency(item.price)}</td>
                                    <td className="px-2 py-2.5">
                                      <button onClick={() => setConfirmDeleteItem({ customerId: customer.id, itemId: item.id })}
                                        className="p-1 rounded text-[#8A8A8A] hover:text-[#B8321A] hover:bg-[#FCEAE7] transition-colors" aria-label="حذف">
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Payments */}
                      <div className="border border-[#E8E3DC] rounded-lg overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-3 bg-[#FAFAF7] border-b border-[#E8E3DC]">
                          <div className="flex items-center gap-2">
                            <Receipt className="w-4 h-4 text-[#2D5A3D]" />
                            <span className="text-sm font-medium text-[#1A1A1A]">المدفوعات</span>
                          </div>
                          {!totals.isFullyPaid && (
                            <button onClick={() => { setPaymentCustomerId(customer.id); setShowAddPayment(true); }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#E8F0EC] text-[#2D5A3D] text-xs font-medium hover:bg-[#d4e4dc] transition-colors">
                              <Plus className="w-3 h-3" />
                              دفعة
                            </button>
                          )}
                        </div>
                        {customer.payments.length === 0 ? (
                          <div className="py-6 text-center"><p className="text-sm text-[#8A8A8A]">لا توجد مدفوعات</p></div>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead><tr className="bg-[#FAFAF7]/50">
                                <th className="text-right px-3 py-2.5 text-xs font-medium text-[#5C5C5C]">#</th>
                                <th className="text-right px-3 py-2.5 text-xs font-medium text-[#5C5C5C]">المبلغ</th>
                                <th className="text-right px-3 py-2.5 text-xs font-medium text-[#5C5C5C]">التاريخ</th>
                                <th className="text-right px-3 py-2.5 text-xs font-medium text-[#5C5C5C]">اليوم</th>
                                <th className="text-right px-3 py-2.5 text-xs font-medium text-[#5C5C5C]">المتبقي</th>
                                <th className="px-2 py-2.5"></th>
                              </tr></thead>
                              <tbody>
                                {customer.payments.map((payment, i) => {
                                  const remaining = getRemainingAfterPayment(customer, i);
                                  return (
                                    <tr key={payment.id} className="border-t border-[#E8E3DC] hover:bg-[#F5F0EB]/30 transition-colors">
                                      <td className="px-3 py-2.5 text-sm text-[#8A8A8A]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{i + 1}</td>
                                      <td className="px-3 py-2.5 text-sm font-medium text-[#2D5A3D]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatCurrency(payment.amount)}</td>
                                      <td className="px-3 py-2.5 text-sm text-[#5C5C5C]" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace' }}>{formatDate(payment.date)}</td>
                                      <td className="px-3 py-2.5 text-sm text-[#5C5C5C]">{getDayName(payment.date)}</td>
                                      <td className="px-3 py-2.5 text-sm font-medium" style={{ fontFamily: 'IBM Plex Sans Arabic, monospace', color: remaining <= 0 ? '#2D5A3D' : '#B8321A' }}>
                                        {formatCurrency(Math.max(0, remaining))}
                                      </td>
                                      <td className="px-2 py-2.5">
                                        <button onClick={() => setConfirmDeletePayment({ customerId: customer.id, paymentId: payment.id })}
                                          className="p-1 rounded text-[#8A8A8A] hover:text-[#B8321A] hover:bg-[#FCEAE7] transition-colors" aria-label="حذف">
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>

                    {totals.isFullyPaid && (
                      <div className="bg-[#E8F0EC] border border-[#2D5A3D]/20 rounded-lg p-3 text-center">
                        <p className="text-[#2D5A3D] font-semibold text-sm">تم السداد بالكامل ✅</p>
                      </div>
                    )}

                    <div className="flex justify-start gap-2 pt-2 border-t border-[#E8E3DC]">
                      <button onClick={() => setConfirmDeleteCustomer(customer.id)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[#B8321A] text-sm font-medium hover:bg-[#FCEAE7] transition-colors">
                        <Trash2 className="w-4 h-4" />
                        حذف العميل
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <AddCustomerModal isOpen={showAddCustomer} onClose={() => setShowAddCustomer(false)} onSave={handleAddCustomer} />
      <AddItemModal isOpen={showAddItem} onClose={() => setShowAddItem(false)}
        onSave={(item) => { addItemMut.mutate({ customerId: itemCustomerId, ...item }); }} />
      <AddPaymentModal isOpen={showAddPayment} onClose={() => setShowAddPayment(false)}
        onSave={(payment) => { addPaymentMut.mutate({ customerId: paymentCustomerId, ...payment }); }}
        maxAmount={Math.max(0, (() => {
          const c = customers.find((x) => x.id === paymentCustomerId);
          return c ? getCustomerTotals(c).remaining : 0;
        })())} />

      {/* Confirm Delete Customer */}
      <ConfirmModal isOpen={!!confirmDeleteCustomer} onClose={() => setConfirmDeleteCustomer(null)}
        onConfirm={() => { if (confirmDeleteCustomer) deleteCustomerMut.mutate({ id: confirmDeleteCustomer }); setConfirmDeleteCustomer(null); }}
        title="تأكيد حذف العميل"
        message="هل أنت متأكد من حذف هذا العميل وكل بياناته؟ لا يمكن التراجع عن هذا الإجراء." />

      {/* Confirm Delete Item */}
      <ConfirmModal isOpen={!!confirmDeleteItem} onClose={() => setConfirmDeleteItem(null)}
        onConfirm={() => { if (confirmDeleteItem) deleteItemMut.mutate({ id: confirmDeleteItem.itemId, customerId: confirmDeleteItem.customerId }); setConfirmDeleteItem(null); }}
        title="تأكيد الحذف" message="هل أنت متأكد من حذف هذه السلعة؟" />

      {/* Confirm Delete Payment */}
      <ConfirmModal isOpen={!!confirmDeletePayment} onClose={() => setConfirmDeletePayment(null)}
        onConfirm={() => { if (confirmDeletePayment) deletePaymentMut.mutate({ id: confirmDeletePayment.paymentId, customerId: confirmDeletePayment.customerId }); setConfirmDeletePayment(null); }}
        title="تأكيد الحذف" message="هل أنت متأكد من حذف هذه الدفعة؟" />

      <Toast message={toast.message} type={toast.type} visible={toast.visible} onDismiss={() => setToast((t) => ({ ...t, visible: false }))} />

      <style>{`@keyframes fadeInDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}
