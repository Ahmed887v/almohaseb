export type ToastType = 'success' | 'error';

const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function getDayName(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return dayNames[date.getDay()];
}

export function formatCurrency(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  const arabicDigits = Math.abs(num).toLocaleString('ar-EG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `${arabicDigits} ج.م`;
}

export function getTodayDate(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCustomerTotals(customer: { items: { price: string | number }[]; payments: { amount: string | number }[] }) {
  const totalDebt = customer.items.reduce((sum, item) => sum + (typeof item.price === 'string' ? parseFloat(item.price) : item.price), 0);
  const totalPaid = customer.payments.reduce((sum, p) => sum + (typeof p.amount === 'string' ? parseFloat(p.amount) : p.amount), 0);
  const remaining = totalDebt - totalPaid;
  const isFullyPaid = remaining <= 0;
  return { totalDebt, totalPaid, remaining, isFullyPaid };
}

export function getRemainingAfterPayment(
  customer: { items: { price: string | number }[]; payments: { amount: string | number }[] },
  paymentIndex: number
): number {
  const totalDebt = customer.items.reduce((sum, item) => sum + (typeof item.price === 'string' ? parseFloat(item.price) : item.price), 0);
  let paidSoFar = 0;
  for (let i = 0; i <= paymentIndex; i++) {
    const amt = customer.payments[i].amount;
    paidSoFar += typeof amt === 'string' ? parseFloat(amt) : amt;
  }
  return totalDebt - paidSoFar;
}
