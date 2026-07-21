import React from 'react';
import { Invoice, Property, Tenant } from '../types/property';
import { X, Printer, CheckCircle2, QrCode, AlertCircle, Building2, Phone, Calendar } from 'lucide-react';

interface InvoiceModalProps {
  invoice: Invoice;
  property: Property;
  tenant?: Tenant;
  onClose: () => void;
  onMarkPaid: (invoiceId: string) => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  invoice,
  property,
  tenant,
  onClose,
  onMarkPaid,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white max-w-2xl w-full rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-200">
        
        {/* Action Header bar (Non-printable) */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center print:hidden">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full ${
                invoice.status === 'paid'
                  ? 'bg-emerald-500 text-white'
                  : invoice.status === 'unpaid'
                  ? 'bg-amber-500 text-white'
                  : 'bg-rose-500 text-white'
              }`}
            >
              {invoice.status === 'paid' ? 'ชำระเงินแล้ว' : invoice.status === 'unpaid' ? 'รอการชำระ' : 'เกินกำหนดชำระ'}
            </span>
            <span className="text-xs text-slate-300 font-mono">{invoice.invoiceNumber}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>พิมพ์ใบแจ้งหนี้</span>
            </button>

            {invoice.status !== 'paid' && (
              <button
                onClick={() => onMarkPaid(invoice.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>ยืนยันการชำระเงิน</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Document Body */}
        <div className="p-8 space-y-6 max-h-[85vh] overflow-y-auto bg-white font-sans">
          
          {/* Header & Property Info */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-[#81A6C6] text-white flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">{property.name}</h2>
              </div>
              <p className="text-xs text-slate-500 max-w-sm">
                {property.address.street} แขวง{property.address.subDistrict} เขต{property.address.district} {property.address.province} {property.address.zipCode}
              </p>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#81A6C6]" /> โทรศัพท์: {property.promptpayAccount.accountNo}
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs uppercase tracking-wider font-extrabold text-[#537999] block mb-1">
                ใบแจ้งหนี้ / INVOICE
              </span>
              <h3 className="text-xl font-mono font-bold text-slate-800">{invoice.invoiceNumber}</h3>
              <p className="text-xs text-slate-500 mt-1">ประจำเดือน: <strong>{invoice.monthYear}</strong></p>
              <p className="text-xs text-slate-500">กำหนดชำระ: <strong className="text-rose-600 font-mono">{invoice.dueDate}</strong></p>
            </div>
          </div>

          {/* Tenant & Room Details */}
          <div className="grid grid-cols-2 gap-4 bg-[#F9FAF7] p-4 rounded-xl border border-[#D2C4B4]/40 text-xs">
            <div>
              <span className="text-slate-500 block mb-0.5 font-medium">ข้อมูลผู้เชี่ยว / Tenant:</span>
              <strong className="text-sm text-slate-900 block">{tenant ? tenant.fullName : 'คุณกิตติศักดิ์ เจริญสุข'}</strong>
              <span className="text-slate-500">โทร: {tenant ? tenant.phoneNumber : '089-111-2233'}</span>
            </div>

            <div className="text-right">
              <span className="text-slate-500 block mb-0.5 font-medium">หมายเลขห้องพัก / Room No:</span>
              <strong className="text-2xl font-black font-mono text-slate-900">
                ห้อง {invoice.roomId.replace('room-', '')}
              </strong>
            </div>
          </div>

          {/* Itemized Charge Breakdown Table */}
          <div>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-[#81A6C6]/15 text-[#2B4A66] border-b border-[#81A6C6]/30">
                  <th className="py-2.5 px-3 font-bold">ลำดับ</th>
                  <th className="py-2.5 px-3 font-bold">รายการชำระ (Description)</th>
                  <th className="py-2.5 px-3 font-bold text-center">หน่วย / จำนวน</th>
                  <th className="py-2.5 px-3 font-bold text-right">จำนวนเงิน (บาท)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-3 px-3 font-mono">1</td>
                  <td className="py-3 px-3 font-medium">ค่าเช่าห้องพักประจำเดือน (Monthly Rent)</td>
                  <td className="py-3 px-3 text-center">1 เดือน</td>
                  <td className="py-3 px-3 text-right font-mono font-semibold">
                    {invoice.rentAmount.toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td className="py-3 px-3 font-mono">2</td>
                  <td className="py-3 px-3 font-medium">ค่าน้ำประปา (Water Utility)</td>
                  <td className="py-3 px-3 text-center">12 ยูนิต (18 ฿/ยูนิต)</td>
                  <td className="py-3 px-3 text-right font-mono font-semibold">
                    {invoice.waterAmount.toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td className="py-3 px-3 font-mono">3</td>
                  <td className="py-3 px-3 font-medium">ค่าไฟฟ้า (Electricity Utility)</td>
                  <td className="py-3 px-3 text-center">160 ยูนิต (8 ฿/ยูนิต)</td>
                  <td className="py-3 px-3 text-right font-mono font-semibold">
                    {invoice.electricAmount.toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td className="py-3 px-3 font-mono">4</td>
                  <td className="py-3 px-3 font-medium">ค่าส่วนกลางและดูแลอาคาร (Common Service Fee)</td>
                  <td className="py-3 px-3 text-center">1 เดือน</td>
                  <td className="py-3 px-3 text-right font-mono font-semibold">
                    {invoice.commonFeeAmount.toLocaleString()}
                  </td>
                </tr>

                {invoice.additionalItems.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-3 font-mono">{5 + idx}</td>
                    <td className="py-3 px-3 font-medium">{item.description}</td>
                    <td className="py-3 px-3 text-center">{item.quantity || 1} รายการ</td>
                    <td className="py-3 px-3 text-right font-mono font-semibold">
                      {item.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total Amount Summary */}
          <div className="bg-[#F3E3D0]/60 p-4 rounded-xl border border-[#D2C4B4]/60 flex justify-between items-center text-slate-800">
            <span className="text-sm font-bold text-[#4A3D2C]">ยอดรวมสุทธิที่ต้องชำระ (Total Amount Due)</span>
            <span className="text-2xl font-black font-mono text-[#382C1E]">
              ฿{invoice.totalAmount.toLocaleString()}
            </span>
          </div>

          {/* Payment PromptPay QR Code Mock */}
          <div className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50">
            <div className="space-y-1 text-center sm:text-left text-xs">
              <span className="text-slate-500 font-medium block">ช่องทางการชำระเงินผ่าน PromptPay:</span>
              <div className="font-bold text-slate-800 text-sm">{property.promptpayAccount.accountName}</div>
              <div className="font-mono text-[#537999] font-bold text-base">
                เลขพร้อมเพย์: {property.promptpayAccount.accountNo}
              </div>
              <p className="text-[11px] text-slate-400">
                เมื่อโอนชำระเรียบร้อยแล้ว โปรดส่งสลิปหลักฐานการชำระเงินให้ทางแอดมิน
              </p>
            </div>

            <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col items-center">
              <QrCode className="w-20 h-20 text-slate-800" />
              <span className="text-[10px] font-bold text-slate-500 mt-1 uppercase">Scan PromptPay QR</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
