import React from 'react';
import { Invoice, Property, Tenant } from '../types/property';
import { Printer, X, CheckCircle, ShieldCheck } from 'lucide-react';

interface ReceiptModalProps {
  invoice: Invoice;
  property: Property;
  tenant?: Tenant;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ invoice, property, tenant, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 print:static print:bg-white print:p-0 print:block">
      <div className="bg-white max-w-xl w-full rounded-2xl shadow-2xl overflow-hidden border border-slate-200 print:shadow-none print:border-none print:max-w-full print:rounded-none">
        
        {/* Modal Top Bar */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold">ใบเสร็จรับเงิน (Receipt)</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 bg-[#81A6C6] hover:bg-[#688FA3] text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์ใบเสร็จ</span>
            </button>
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div className="p-8 space-y-5 text-slate-800 text-xs bg-white font-sans print:p-4">
          
          {/* Header Banner */}
          <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
            <div>
              <h1 className="text-xl font-bold text-slate-900">{property.name}</h1>
              <p className="text-[11px] text-slate-500 mt-1">
                {property.address.street} ต.{property.address.subDistrict} อ.{property.address.district} จ.{property.address.province} {property.address.zipCode}
              </p>
              <p className="text-[11px] text-slate-500">โทร: {property.promptpayAccount.accountNo}</p>
            </div>
            <div className="text-right">
              <span className="inline-block bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-md text-xs uppercase tracking-wider">
                ใบเสร็จรับเงิน / RECEIPT
              </span>
              <p className="font-mono text-slate-600 mt-2 font-bold">เลขที่: REC-{invoice.invoiceNumber.replace('INV-', '')}</p>
              <p className="text-slate-500 text-[11px]">วันที่ชำระ: {String(invoice.paymentDetails?.paidAt || invoice.createdAt)}</p>
            </div>
          </div>

          {/* Tenant Details */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-center">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">ได้รับเงินจาก (Received From)</span>
              <strong className="text-sm font-bold text-slate-900">{tenant ? tenant.fullName : 'คุณกิตติศักดิ์ เจริญสุข'}</strong>
              <p className="text-slate-500">เบอร์โทร: {tenant ? tenant.phoneNumber : '089-111-2233'}</p>
            </div>
            <div className="text-right">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">ห้องพัก (Room)</span>
              <span className="text-lg font-mono font-bold text-[#385878]">ห้อง {invoice.roomId.replace('room-', '')}</span>
            </div>
          </div>

          {/* Table */}
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 font-bold text-slate-700">
                <th className="py-2.5 px-3">ลำดับ</th>
                <th className="py-2.5 px-3">รายการ</th>
                <th className="py-2.5 px-3 text-right">จำนวนเงิน (บาท)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2.5 px-3 font-mono">1</td>
                <td className="py-2.5 px-3 font-medium">ค่าเช่าห้องพักประจำเดือน (รวมค่าส่วนกลาง)</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold">{invoice.rentAmount.toLocaleString()}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-mono">2</td>
                <td className="py-2.5 px-3 font-medium">ค่าน้ำประปา (Water Utility)</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold">{invoice.waterAmount.toLocaleString()}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-mono">3</td>
                <td className="py-2.5 px-3 font-medium">ค่าไฟฟ้า (Electricity Utility)</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold">{invoice.electricAmount.toLocaleString()}</td>
              </tr>
              {invoice.additionalItems.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 px-3 font-mono">{4 + idx}</td>
                  <td className="py-2.5 px-3 font-medium">{item.description}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold">{item.amount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Total Box */}
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex justify-between items-center">
            <span className="font-bold text-emerald-900 text-sm">ยอดชำระเงินสุทธิ (Total Paid)</span>
            <span className="text-2xl font-bold font-mono text-emerald-700">฿{invoice.totalAmount.toLocaleString()}</span>
          </div>

          {/* Signatures */}
          <div className="pt-8 grid grid-cols-2 gap-8 text-center text-slate-500">
            <div>
              <div className="border-b border-slate-300 pb-1 mb-1 font-mono font-bold text-slate-800">
                {tenant ? tenant.fullName : '...................................................'}
              </div>
              <span>ผู้ชำระเงิน (Tenant Signature)</span>
            </div>
            <div>
              <div className="border-b border-slate-300 pb-1 mb-1 font-mono font-bold text-slate-800">
                {property.promptpayAccount.accountName}
              </div>
              <span>ผู้รับเงิน (Authorized Signature)</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
