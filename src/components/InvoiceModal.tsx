import React from 'react';
import { Invoice, Property, Tenant } from '../types/property';
import { X, Printer, CheckCircle2, QrCode, AlertCircle, Building2, Phone, Calendar, Download, ArrowLeft } from 'lucide-react';
import logoImage from '../assets/logo.png';
import html2canvas from 'html2canvas';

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
  const [screenshotMode, setScreenshotMode] = React.useState(false);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const cardRef = React.useRef<HTMLDivElement>(null);

  const waterRate = property.utilityRates?.waterRatePerUnit || 18;
  const electricRate = property.utilityRates?.electricRatePerUnit || 8;
  const waterUnits = Math.round(invoice.waterAmount / waterRate);
  const electricUnits = Math.round(invoice.electricAmount / electricRate);

  const handlePrint = () => {
    window.print();
  };

  const downloadScreenshot = async () => {
    if (!cardRef.current) return;
    setIsGenerating(true);
    try {
      // Small delay to ensure rendering is complete
      await new Promise((resolve) => setTimeout(resolve, 300));
      
      const canvas = await html2canvas(cardRef.current, {
        useCORS: true,
        scale: 2, // 2x scale for clear text/QR code
        backgroundColor: '#ffffff',
        logging: false,
      });
      
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `Invoice-${invoice.roomId.replace('room-', 'Room')}-${invoice.monthYear.replace('/', '-')}.png`;
      link.click();
    } catch (err) {
      console.error('Error generating image:', err);
      alert('ไม่สามารถบันทึกรูปภาพโดยอัตโนมัติได้ กรุณาแคปหน้าจอด้วยตัวเอง');
    } finally {
      setIsGenerating(false);
    }
  };

  if (screenshotMode) {
    return (
      <div 
        className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-sm overflow-y-auto p-4 md:p-6 flex flex-col items-center justify-start font-sans"
      >
        {/* Sticky Control Bar (Non-captured area) */}
        <div className="max-w-md w-full mb-4 flex justify-between items-center bg-slate-800 text-white px-4 py-2.5 rounded-xl shadow-lg border border-slate-700">
          <button 
            onClick={() => setScreenshotMode(false)}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs font-semibold transition-all text-slate-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>ย้อนกลับ</span>
          </button>
          
          <button 
            onClick={downloadScreenshot}
            disabled={isGenerating}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#6366F1] hover:bg-[#5356e3] text-white rounded-lg text-xs font-bold transition-all shadow-sm disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 animate-bounce" />
            <span>{isGenerating ? 'กำลังสร้างรูปภาพ...' : 'บันทึกรูปภาพ'}</span>
          </button>
        </div>

        {/* Captured Bill Box */}
        <div 
          ref={cardRef}
          className="max-w-md w-full bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 space-y-4 animate-in fade-in zoom-in duration-200 text-slate-800"
        >
          {/* Header & Property Info */}
          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
            <div className="flex gap-2.5">
              {property.logoUrl || logoImage ? (
                <div className="w-11 h-11 rounded-lg border border-slate-200 bg-white overflow-hidden flex items-center justify-center shadow-sm flex-shrink-0">
                  <img src={property.logoUrl || logoImage} alt="Logo" className="w-full h-full object-contain" />
                </div>
              ) : (
                <div className="w-11 h-11 rounded-lg bg-[#6366F1] text-white flex items-center justify-center font-bold flex-shrink-0">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
              )}
              <div>
                <h2 className="text-sm font-bold text-slate-900 leading-tight">{property.name}</h2>
                <p className="text-[10px] text-slate-500 max-w-[220px] leading-normal mt-0.5">
                  {property.address.street} แขวง{property.address.subDistrict} เขต{property.address.district} {property.address.province} {property.address.zipCode}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1">
                  <Phone className="w-2.5 h-2.5 text-[#6366F1]" /> โทรศัพท์: {property.promptpayAccount.accountNo}
                </p>
              </div>
            </div>

            <div className="text-right flex-shrink-0">
              <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#6366F1] block mb-0.5">
                ใบแจ้งหนี้ / INVOICE
              </span>
              <h3 className="text-sm font-mono font-bold text-slate-800 leading-none">{invoice.invoiceNumber}</h3>
              <p className="text-[10px] text-slate-500 mt-1">ประจำเดือน: <strong>{invoice.monthYear}</strong></p>
              <p className="text-[10px] text-slate-500">กำหนดชำระ: <strong className="text-rose-600 font-mono">{invoice.dueDate}</strong></p>
            </div>
          </div>

          {/* Tenant & Room Details */}
          <div className="grid grid-cols-2 gap-3 bg-[#F9FAF7] p-3 rounded-lg border border-[#D2C4B4]/30 text-[11px]">
            <div>
              <span className="text-slate-500 block mb-0.5 font-medium text-[10px]">ข้อมูลผู้เช่า / Tenant:</span>
              <strong className="text-xs text-slate-900 block leading-tight">{tenant ? tenant.fullName : 'คุณกิตติศักดิ์ เจริญสุข'}</strong>
              <span className="text-slate-500 text-[10px]">โทร: {tenant ? tenant.phoneNumber : '089-111-2233'}</span>
            </div>

            <div className="text-right flex flex-col justify-center">
              <span className="text-slate-500 block mb-0.5 font-medium text-[10px]">หมายเลขห้องพัก / Room No:</span>
              <strong className="text-lg font-black font-mono text-slate-900">
                ห้อง {invoice.roomId.replace('room-', '')}
              </strong>
            </div>
          </div>

          {/* Itemized Charge Breakdown Table */}
          <div className="overflow-hidden rounded-lg border border-slate-100">
            <table className="w-full text-[11px] text-left border-collapse">
              <thead>
                <tr className="bg-[#6366F1]/10 text-[#4338CA] border-b border-[#6366F1]/20">
                  <th className="py-1.5 px-2.5 font-bold text-[10px]">ลำดับ</th>
                  <th className="py-1.5 px-2.5 font-bold text-[10px]">รายการชำระ (Description)</th>
                  <th className="py-1.5 px-2.5 font-bold text-center text-[10px]">หน่วย / จำนวน</th>
                  <th className="py-1.5 px-2.5 font-bold text-right text-[10px]">จำนวนเงิน (บาท)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr className="hover:bg-slate-50/50">
                  <td className="py-2 px-2.5 font-mono text-slate-400">1</td>
                  <td className="py-2 px-2.5 font-medium">ค่าเช่าห้องพักประจำเดือน (รวมค่าส่วนกลาง)</td>
                  <td className="py-2 px-2.5 text-center text-slate-500">1 เดือน</td>
                  <td className="py-2 px-2.5 text-right font-mono font-semibold">
                    {invoice.rentAmount.toLocaleString()}
                  </td>
                </tr>

                <tr className="hover:bg-slate-50/50">
                  <td className="py-2 px-2.5 font-mono text-slate-400">2</td>
                  <td className="py-2 px-2.5 font-medium">ค่าน้ำประปา (Water Utility)</td>
                  <td className="py-2 px-2.5 text-center text-slate-500">{waterUnits} ยูนิต ({waterRate} ฿)</td>
                  <td className="py-2 px-2.5 text-right font-mono font-semibold">
                    {invoice.waterAmount.toLocaleString()}
                  </td>
                </tr>

                <tr className="hover:bg-slate-50/50">
                  <td className="py-2 px-2.5 font-mono text-slate-400">3</td>
                  <td className="py-2 px-2.5 font-medium">ค่าไฟฟ้า (Electricity Utility)</td>
                  <td className="py-2 px-2.5 text-center text-slate-500">{electricUnits} ยูนิต ({electricRate} ฿)</td>
                  <td className="py-2 px-2.5 text-right font-mono font-semibold">
                    {invoice.electricAmount.toLocaleString()}
                  </td>
                </tr>

                {invoice.additionalItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-2 px-2.5 font-mono text-slate-400">{4 + idx}</td>
                    <td className="py-2 px-2.5 font-medium">{item.description}</td>
                    <td className="py-2 px-2.5 text-center text-slate-500">{item.quantity || 1} รายการ</td>
                    <td className="py-2 px-2.5 text-right font-mono font-semibold">
                      {item.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total Amount Summary */}
          <div className="bg-[#F3E3D0]/50 p-3 rounded-lg border border-[#D2C4B4]/50 flex justify-between items-center text-slate-800">
            <span className="text-xs font-bold text-[#4A3D2C]">ยอดรวมสุทธิที่ต้องชำระ (Total Amount Due)</span>
            <span className="text-xl font-black font-mono text-[#382C1E]">
              ฿{invoice.totalAmount.toLocaleString()}
            </span>
          </div>

          {/* Payment PromptPay QR Code Mock */}
          <div className="border border-slate-200 rounded-lg p-3 flex flex-row items-center justify-between gap-3 bg-slate-50">
            <div className="space-y-0.5 text-left text-[11px] flex-grow">
              <span className="text-slate-500 font-medium block text-[10px]">ช่องทางการชำระเงินผ่าน PromptPay:</span>
              <div className="font-bold text-slate-800 text-xs">{property.promptpayAccount.accountName}</div>
              <div className="font-mono text-[#6366F1] font-bold text-sm leading-tight mt-0.5">
                เลขพร้อมเพย์: {property.promptpayAccount.accountNo}
              </div>
              <p className="text-[9px] text-slate-400 leading-normal mt-1 max-w-[200px]">
                เมื่อโอนชำระเรียบร้อยแล้ว โปรดส่งสลิปหลักฐานการชำระเงินให้ทางแอดมิน
              </p>
            </div>

            <div className="p-1.5 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col items-center flex-shrink-0">
              {property.promptpayAccount.accountNo ? (
                <img
                  src={`https://promptpay.io/${property.promptpayAccount.accountNo.replace(/-/g, '').trim()}/${invoice.totalAmount}.png`}
                  alt="PromptPay QR"
                  className="w-20 h-20 object-contain"
                />
              ) : (
                <QrCode className="w-16 h-16 text-slate-800" />
              )}
              <span className="text-[8px] font-bold text-[#142A3E] mt-1 uppercase tracking-wider">Scan to Pay ฿{invoice.totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 print:static print:bg-white print:p-0 print:block">
      <div className="bg-white max-w-2xl w-full rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-200 print:shadow-none print:border-none print:max-w-full print:rounded-none">
        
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
              onClick={() => setScreenshotMode(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-[#6366F1] hover:bg-[#6C8DAE] text-[#142A3E] rounded-lg text-xs font-bold transition-all"
            >
              <span>📸 โหมดแคปภาพ</span>
            </button>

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
        <div className="print-container p-8 space-y-5 max-h-[85vh] overflow-y-auto bg-white font-sans print:max-h-none print:overflow-visible print:p-4">
          
          {/* Mobile Print Tip Banner */}
          <div className="md:hidden bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-[11px] space-y-1 print:hidden">
            <span className="font-bold flex items-center gap-1">💡 คำแนะนำสำหรับการบันทึกบนมือถือ:</span>
            <p>1. หากเปิดจากแอป **LINE** หรือ **Messenger**: ให้กดปุ่มเมนู <span className="font-bold font-mono">⋯</span> มุมขวาบน แล้วเลือก <strong>"เปิดด้วยเบราว์เซอร์อื่น"</strong> (เช่น Safari หรือ Chrome) เพื่อใช้ปุ่มพิมพ์/บันทึก PDF</p>
            <p>2. หรือสามารถใช้การ**แคปเจอร์หน้าจอโทรศัพท์ (Screenshot)** เพื่อบันทึกเป็นรูปภาพส่งให้ผู้เช่าได้ทันทีครับ</p>
          </div>
          
          {/* Header & Property Info */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-6">
            <div className="flex gap-3">
              {property.logoUrl || logoImage ? (
                <div className="w-14 h-14 rounded-xl border border-slate-200 bg-white overflow-hidden flex items-center justify-center shadow-sm flex-shrink-0">
                  <img src={property.logoUrl || logoImage} alt="Logo" className="w-full h-full object-contain" />
                </div>
              ) : (
                <div className="w-14 h-14 rounded-xl bg-[#6366F1] text-white flex items-center justify-center font-bold flex-shrink-0">
                  <Building2 className="w-8 h-8 text-white" />
                </div>
              )}
              <div>
                <h2 className="text-xl font-bold text-slate-900">{property.name}</h2>
                <p className="text-xs text-slate-500 max-w-sm">
                  {property.address.street} แขวง{property.address.subDistrict} เขต{property.address.district} {property.address.province} {property.address.zipCode}
                </p>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-[#6366F1]" /> โทรศัพท์: {property.promptpayAccount.accountNo}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs uppercase tracking-wider font-extrabold text-[#6366F1] block mb-1">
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
              <span className="text-slate-500 block mb-0.5 font-medium">ข้อมูลผู้เช่า / Tenant:</span>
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
                <tr className="bg-[#6366F1]/15 text-[#4338CA] border-b border-[#6366F1]/30">
                  <th className="py-2.5 px-3 font-bold">ลำดับ</th>
                  <th className="py-2.5 px-3 font-bold">รายการชำระ (Description)</th>
                  <th className="py-2.5 px-3 font-bold text-center">หน่วย / จำนวน</th>
                  <th className="py-2.5 px-3 font-bold text-right">จำนวนเงิน (บาท)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-3 px-3 font-mono">1</td>
                  <td className="py-3 px-3 font-medium">ค่าเช่าห้องพักประจำเดือน (รวมค่าส่วนกลาง)</td>
                  <td className="py-3 px-3 text-center">1 เดือน</td>
                  <td className="py-3 px-3 text-right font-mono font-semibold">
                    {invoice.rentAmount.toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td className="py-3 px-3 font-mono">2</td>
                  <td className="py-3 px-3 font-medium">ค่าน้ำประปา (Water Utility)</td>
                  <td className="py-3 px-3 text-center">{waterUnits} ยูนิต ({waterRate} ฿/ยูนิต)</td>
                  <td className="py-3 px-3 text-right font-mono font-semibold">
                    {invoice.waterAmount.toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td className="py-3 px-3 font-mono">3</td>
                  <td className="py-3 px-3 font-medium">ค่าไฟฟ้า (Electricity Utility)</td>
                  <td className="py-3 px-3 text-center">{electricUnits} ยูนิต ({electricRate} ฿/ยูนิต)</td>
                  <td className="py-3 px-3 text-right font-mono font-semibold">
                    {invoice.electricAmount.toLocaleString()}
                  </td>
                </tr>

                {invoice.additionalItems.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-3 font-mono">{4 + idx}</td>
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
              <div className="font-mono text-[#6366F1] font-bold text-base">
                เลขพร้อมเพย์: {property.promptpayAccount.accountNo}
              </div>
              <p className="text-[11px] text-slate-400">
                เมื่อโอนชำระเรียบร้อยแล้ว โปรดส่งสลิปหลักฐานการชำระเงินให้ทางแอดมิน
              </p>
            </div>

            <div className="p-2 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col items-center">
              {property.promptpayAccount.accountNo ? (
                <img
                  src={`https://promptpay.io/${property.promptpayAccount.accountNo.replace(/-/g, '').trim()}/${invoice.totalAmount}.png`}
                  alt="PromptPay QR"
                  className="w-24 h-24 object-contain"
                />
              ) : (
                <QrCode className="w-20 h-20 text-slate-800" />
              )}
              <span className="text-[9px] font-bold text-[#142A3E] mt-1.5 uppercase tracking-wider">Scan to Pay ฿{invoice.totalAmount.toLocaleString()}</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
