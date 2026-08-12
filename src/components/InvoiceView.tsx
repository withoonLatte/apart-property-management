import React, { useState } from 'react';
import { Invoice, Property, Tenant } from '../types/property';
import { InvoiceModal } from './InvoiceModal';
import { ReceiptModal } from './ReceiptModal';
import { FileText, Filter, CheckCircle2, Clock, AlertTriangle, Plus, Eye, DollarSign, Printer } from 'lucide-react';

interface InvoiceViewProps {
  invoices: Invoice[];
  property: Property;
  tenants: Tenant[];
  onMarkPaid: (invoiceId: string) => void;
  onOpenCreateInvoice: () => void;
}

export const InvoiceView: React.FC<InvoiceViewProps> = ({
  invoices,
  property,
  tenants,
  onMarkPaid,
  onOpenCreateInvoice,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [receiptInvoice, setReceiptInvoice] = useState<Invoice | null>(null);

  const filteredInvoices = invoices.filter((inv) => {
    if (statusFilter === 'all') return true;
    return inv.status === statusFilter;
  });

  const getTenantName = (tenantId: string) => {
    const t = tenants.find((item) => item.id === tenantId);
    return t ? t.fullName : 'คุณกิตติศักดิ์ เจริญสุข';
  };

  const totalInvoiced = invoices.reduce((sum, i) => sum + i.totalAmount, 0);
  const paidInvoiced = invoices
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + i.totalAmount, 0);
  const unpaidInvoiced = invoices
    .filter((i) => i.status === 'unpaid' || i.status === 'overdue')
    .reduce((sum, i) => sum + i.totalAmount, 0);

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-premium flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#6366F1]" />
            <span>การออกใบแจ้งหนี้และการรับชำระเงิน</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            จัดการบิลค่าเช่า ค่าน้ำ-ค่าไฟ และส่วนกลางประจำเดือน พร้อมตรวจสอบสลิปการโอน
          </p>
        </div>

        <button
          onClick={onOpenCreateInvoice}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#6366F1] hover:bg-[#688FA3] active:scale-95 rounded-xl shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>สร้างใบแจ้งหนี้ใหม่</span>
        </button>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#D2C4B4]/40 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              ยอดแจ้งหนี้รวมทั้งหมด
            </span>
            <div className="text-2xl font-bold text-slate-900 font-mono mt-1">
              ฿{totalInvoiced.toLocaleString()}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-200/60 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
              รับชำระเงินแล้ว
            </span>
            <div className="text-2xl font-bold text-emerald-700 font-mono mt-1">
              ฿{paidInvoiced.toLocaleString()}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-700">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200/60 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
              คงเหลือค้างชำระ
            </span>
            <div className="text-2xl font-bold text-amber-700 font-mono mt-1">
              ฿{unpaidInvoiced.toLocaleString()}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-700">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Invoices List Card */}
      <div className="bg-white rounded-2xl border border-slate-100/80 shadow-premium overflow-hidden">
        
        {/* Table Filters */}
        <div className="p-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-2">
            {['all', 'unpaid', 'paid', 'overdue'].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                  statusFilter === tab
                    ? 'bg-[#6366F1] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab === 'all'
                  ? 'ทั้งหมด'
                  : tab === 'unpaid'
                  ? 'รอชำระ'
                  : tab === 'paid'
                  ? 'ชำระแล้ว'
                  : 'เกินกำหนด'}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-400 font-mono">
            แสดง {filteredInvoices.length} บิล
          </span>
        </div>

        {/* Invoices Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-bold">เลขที่บิล / ห้อง</th>
                <th className="py-3 px-4 font-bold">ชื่อผู้เช่า</th>
                <th className="py-3 px-4 font-bold">ประจำเดือน</th>
                <th className="py-3 px-4 font-bold text-right">ยอดรวม (บาท)</th>
                <th className="py-3 px-4 font-bold text-center">สถานะ</th>
                <th className="py-3 px-4 font-bold text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 italic">
                    ไม่พบบิลใบแจ้งหนี้ตรงตามตัวกรอง
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const tenantName = getTenantName(inv.tenantId);

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        <div>{inv.invoiceNumber}</div>
                        <span className="text-[11px] text-[#6366F1] font-sans">
                          ห้อง {inv.roomId.replace('room-', '')}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        {tenantName}
                      </td>

                      <td className="py-3.5 px-4 font-mono text-slate-600">
                        {inv.monthYear}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                        ฿{inv.totalAmount.toLocaleString()}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-block text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                            inv.status === 'paid'
                              ? 'bg-emerald-100 text-emerald-700'
                              : inv.status === 'unpaid'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {inv.status === 'paid'
                            ? 'ชำระเงินแล้ว'
                            : inv.status === 'unpaid'
                            ? 'รอการชำระ'
                            : 'เกินกำหนด'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setSelectedInvoice(inv)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                            title="ดูใบแจ้งหนี้"
                          >
                            <Eye className="w-4 h-4 text-[#6366F1]" />
                          </button>

                          {inv.status === 'paid' ? (
                            <button
                              onClick={() => setReceiptInvoice(inv)}
                              className="px-2.5 py-1 bg-[#6366F1] hover:bg-[#688FA3] text-white font-bold rounded-lg text-[11px] transition-colors flex items-center gap-1"
                              title="พิมพ์ใบเสร็จรับเงิน"
                            >
                              <Printer className="w-3 h-3" />
                              <span>ใบเสร็จ</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => onMarkPaid(inv.id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] transition-colors"
                            >
                              ยืนยันชำระ
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Selected Invoice View Modal */}
      {selectedInvoice && (
        <InvoiceModal
          invoice={selectedInvoice}
          property={property}
          tenant={tenants.find((t) => t.id === selectedInvoice.tenantId)}
          onClose={() => setSelectedInvoice(null)}
          onMarkPaid={(id) => {
            onMarkPaid(id);
            setSelectedInvoice(null);
          }}
        />
      )}

      {/* Receipt Modal */}
      {receiptInvoice && (
        <ReceiptModal
          invoice={receiptInvoice}
          property={property}
          tenant={tenants.find((t) => t.id === receiptInvoice.tenantId)}
          onClose={() => setReceiptInvoice(null)}
        />
      )}

    </div>
  );
};
