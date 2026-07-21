import React, { useState } from 'react';
import { Property } from '../types/property';
import { Settings, X, Save, CheckCircle2, Building2, CreditCard, Zap, Droplet } from 'lucide-react';

interface SettingsModalProps {
  property: Property;
  adminName: string;
  onSave: (updatedProperty: Property, newAdminName: string) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  property,
  adminName: initialAdminName,
  onSave,
  onClose,
}) => {
  const [adminName, setAdminName] = useState(initialAdminName);
  const [propertyName, setPropertyName] = useState(property.name);
  const [street, setStreet] = useState(property.address.street);
  const [subDistrict, setSubDistrict] = useState(property.address.subDistrict);
  const [district, setDistrict] = useState(property.address.district);
  const [province, setProvince] = useState(property.address.province);
  const [zipCode, setZipCode] = useState(property.address.zipCode);

  const [accountNo, setAccountNo] = useState(property.promptpayAccount.accountNo);
  const [accountName, setAccountName] = useState(property.promptpayAccount.accountName);
  const [accountType, setAccountType] = useState(property.promptpayAccount.type);

  const [waterRate, setWaterRate] = useState(property.utilityRates.waterRatePerUnit);
  const [electricRate, setElectricRate] = useState(property.utilityRates.electricRatePerUnit);

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const updated: Property = {
      ...property,
      name: propertyName,
      address: {
        street,
        subDistrict,
        district,
        province,
        zipCode,
      },
      promptpayAccount: {
        type: accountType,
        accountNo,
        accountName,
      },
      utilityRates: {
        ...property.utilityRates,
        waterRatePerUnit: Number(waterRate),
        electricRatePerUnit: Number(electricRate),
      },
    };

    onSave(updated, adminName);
    setSavedSuccess(true);

    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white max-w-xl w-full rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-200">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#81A6C6]/20 border border-[#81A6C6]/40 flex items-center justify-center text-[#AACDDC]">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">ตั้งค่าโครงการ</h3>
              <p className="text-xs text-slate-400">กำหนดข้อมูลหอพัก อัตราค่าน้ำ-ไฟ และบัญชีพร้อมเพย์</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Alert */}
        {savedSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-800 px-5 py-3 text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-150">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>บันทึกข้อมูลการตั้งค่าโครงการเรียบร้อยแล้ว!</span>
          </div>
        )}

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[78vh] overflow-y-auto text-xs">
          
          {/* Section 0: Admin Profile Name */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
              <Building2 className="w-4 h-4 text-[#81A6C6]" />
              <span>ข้อมูลผู้ดูแลระบบ (Admin Profile)</span>
            </h4>

            <div>
              <label className="block font-medium text-slate-700 mb-1">ชื่อผู้ดูแลระบบ / เจ้าของโครงการ</label>
              <input
                type="text"
                required
                placeholder="เช่น คุณสมชาย ดีมาก"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-[#81A6C6]"
              />
            </div>
          </div>

          {/* Section 1: Property Name & Address */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
              <Building2 className="w-4 h-4 text-[#81A6C6]" />
              <span>ข้อมูลโครงการ & ที่อยู่</span>
            </h4>

            <div>
              <label className="block font-medium text-slate-700 mb-1">ชื่อโครงการ / อพาร์ทเม้นท์</label>
              <input
                type="text"
                required
                value={propertyName}
                onChange={(e) => setPropertyName(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-[#81A6C6]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">ถนน / ซอย</label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">แขวง / ตำบล</label>
                <input
                  type="text"
                  value={subDistrict}
                  onChange={(e) => setSubDistrict(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">เขต / อำเภอ</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">จังหวัด</label>
                <input
                  type="text"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">รหัสไปรษณีย์</label>
                <input
                  type="text"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 font-mono text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section 2: PromptPay Payment Settings */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
              <CreditCard className="w-4 h-4 text-[#81A6C6]" />
              <span>บัญชีรับชำระเงิน (PromptPay)</span>
            </h4>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">ชื่อบัญชีรับเงิน</label>
                <input
                  type="text"
                  required
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">เลขพร้อมเพย์ (PromptPay No.)</label>
                <input
                  type="text"
                  required
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 font-mono text-slate-800 font-bold"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Utility Rates */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>อัตราค่าสาธารณูปโภค (ค่าน้ำ - ค่าไฟ)</span>
            </h4>

            <div className="grid grid-cols-2 gap-3 bg-[#F3E3D0]/50 p-4 rounded-xl border border-[#D2C4B4]/50">
              <div>
                <label className="block font-semibold text-blue-900 mb-1 flex items-center gap-1">
                  <Droplet className="w-3.5 h-3.5 text-blue-600" />
                  <span>ค่าน้ำ (฿/ยูนิต)</span>
                </label>
                <input
                  type="number"
                  required
                  value={waterRate}
                  onChange={(e) => setWaterRate(Number(e.target.value))}
                  className="w-full border border-blue-200 rounded-xl p-2 text-center font-mono font-bold text-sm text-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-amber-900 mb-1 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>ค่าไฟ (฿/ยูนิต)</span>
                </label>
                <input
                  type="number"
                  required
                  value={electricRate}
                  onChange={(e) => setElectricRate(Number(e.target.value))}
                  className="w-full border border-amber-200 rounded-xl p-2 text-center font-mono font-bold text-sm text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-5 py-2 font-bold text-white bg-[#81A6C6] hover:bg-[#688FA3] active:scale-95 rounded-xl shadow-sm flex items-center gap-1.5 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>บันทึกการตั้งค่า</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
