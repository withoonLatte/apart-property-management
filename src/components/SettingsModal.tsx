import React, { useState } from 'react';
import { Property, UserProfile } from '../types/property';
import { Settings, X, Save, CheckCircle2, Building2, CreditCard, Zap, Droplet, AlertCircle } from 'lucide-react';

interface SettingsModalProps {
  property: Property;
  currentUser: UserProfile;
  userRole: 'ceo' | 'admin';
  onSave: (updatedProperty: Property) => Promise<void>;
  onSaveUser: (updatedUser: UserProfile) => Promise<void>;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  property,
  currentUser,
  userRole,
  onSave,
  onSaveUser,
  onClose,
}) => {
  const [ceoPassword, setCeoPassword] = useState(property.ceoPassword || '123456');
  const [adminPassword, setAdminPassword] = useState(property.adminPassword || '636360');
  const [displayName, setDisplayName] = useState(currentUser.displayName);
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
  const [logoUrl, setLogoUrl] = useState(property.logoUrl || '');

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const MAX_SIZE = 120; // Compress to keep Firestore document size tiny
          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/png', 0.7); // Compress
          setLogoUrl(dataUrl);
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError(null);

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
      logoUrl,
      ceoPassword,
      adminPassword,
    };

    try {
      await onSave(updated);
      await onSaveUser({
        ...currentUser,
        displayName: displayName,
      });
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        onClose();
      }, 1200);
    } catch (error: any) {
      console.error("Firebase save blocked:", error);
      setSaveError(error?.message || "บันทึกข้อมูลไม่สำเร็จเนื่องจากติดสิทธิ์ความปลอดภัยคลาวด์ (Firestore Write Rules Error)");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white max-w-xl w-full rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-200">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#6366F1]/20 border border-[#6366F1]/40 flex items-center justify-center text-[#00c6ff]">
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

        {/* Error Alert */}
        {saveError && (
          <div className="bg-rose-50 border-b border-rose-200 text-rose-800 px-5 py-3 text-xs font-semibold flex items-center gap-2 animate-in text-rose-700 animate-pulse duration-150">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{saveError}</span>
          </div>
        )}

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[78vh] overflow-y-auto text-xs">
          
          {/* Section 0: Admin Profile Name */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
              <Building2 className="w-4 h-4 text-[#6366F1]" />
              <span>ข้อมูลผู้ดูแลระบบ (Admin Profile)</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">ระดับสิทธิ์</label>
                <input
                  type="text"
                  disabled
                  value={userRole === 'ceo' ? 'CEO (ผู้บริหารสูงสุด)' : 'Admin (ผู้ดูแลระบบ)'}
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl p-2.5 text-sm font-bold text-slate-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">ชื่อผู้ใช้งานที่แสดงผล (Display Name)</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-900 font-bold focus:ring-2 focus:ring-[#6366F1] text-sm"
                />
              </div>
            </div>

            {/* Logo Upload Section */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mt-2 space-y-2">
              <span className="font-semibold text-slate-700 block">โลโก้โครงการ / โลโก้อพาร์ทเม้นท์ (Property Logo)</span>
              <div className="flex items-center gap-4">
                {logoUrl ? (
                  <div className="w-16 h-16 rounded-xl border border-slate-300 overflow-hidden bg-white flex items-center justify-center shadow-sm animate-in fade-in">
                    <img src={logoUrl} alt="Property Logo" className="w-full h-full object-contain" />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-xl border border-dashed border-slate-300 flex items-center justify-center bg-white text-slate-400 text-[10px] font-semibold text-center p-1">
                    ใช้โลโก้คริสตัลเริ่มต้น
                  </div>
                )}
                
                <div className="flex-1 space-y-1">
                  <label className="inline-block bg-[#6366F1] hover:bg-[#688FA3] text-white px-3.5 py-2 rounded-xl font-bold text-xs cursor-pointer transition-colors shadow-sm">
                    <span>อัปโหลดรูปภาพโลโก้ใหม่</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[10px] text-slate-500">รองรับไฟล์รูปภาพ PNG, JPG, GIF</p>
                  {logoUrl && (
                    <button
                      type="button"
                      onClick={() => setLogoUrl('')}
                      className="text-[10px] text-rose-500 font-bold block hover:underline cursor-pointer"
                    >
                      รีเซ็ตกลับเป็นโลโก้เริ่มต้น
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Password Changing Fields (CEO only) */}
            {userRole === 'ceo' && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mt-3 space-y-3">
                <span className="font-bold text-slate-800 block text-xs">🔐 เปลี่ยนรหัสผ่านเข้าใช้งาน (สำหรับ CEO)</span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">รหัสผ่าน CEO (ปัจจุบัน/ใหม่)</label>
                    <input
                      type="text"
                      required
                      placeholder="เดิม: 123456"
                      value={ceoPassword}
                      onChange={(e) => setCeoPassword(e.target.value.replace(/\s/g, ''))}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-900 font-bold focus:ring-2 focus:ring-[#6366F1]"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">ใช้สำหรับเข้าสู่ระบบสิทธิ์ CEO</span>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">รหัสผ่าน Admin (ปัจจุบัน/ใหม่)</label>
                    <input
                      type="text"
                      required
                      placeholder="เดิม: 636360"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value.replace(/\s/g, ''))}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-900 font-bold focus:ring-2 focus:ring-[#6366F1]"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">ใช้สำหรับเข้าสู่ระบบสิทธิ์ Admin</span>
                  </div>
                </div>
              </div>
            )}

            {userRole !== 'ceo' && (
              <div className="bg-[#F3E3D0]/30 p-3 rounded-xl border border-[#D2C4B4]/40 mt-3 text-slate-600 text-[11px]">
                🔒 เฉพาะผู้ใช้งานสิทธิ์ <strong>CEO</strong> เท่านั้นที่สามารถเปลี่ยนรหัสผ่านได้
              </div>
            )}
          </div>

          {/* Section 1: Property Name & Address */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
              <Building2 className="w-4 h-4 text-[#6366F1]" />
              <span>ข้อมูลโครงการ & ที่อยู่</span>
            </h4>

            <div>
              <label className="block font-medium text-slate-700 mb-1">ชื่อโครงการ / อพาร์ทเม้นท์</label>
              <input
                type="text"
                required
                value={propertyName}
                onChange={(e) => setPropertyName(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-[#6366F1]"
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
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 2: PromptPay Account */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <span>บัญชีการรับเงิน (PromptPay QR Code)</span>
            </h4>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">ประเภทบัญชี</label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value as 'nat_id' | 'mobile')}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800 bg-white"
                >
                  <option value="mobile">เบอร์มือถือ</option>
                  <option value="nat_id">เลขบัตรประชาชน</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block font-medium text-slate-700 mb-1">ชื่อบัญชีรับเงิน (ภาษาอังกฤษ/ไทย)</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น นายสมชาย ดีมาก"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800 font-semibold"
                />
              </div>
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
              onClick={() => {
                if (window.confirm("คุณต้องการล้างแคชเครื่องและดึงข้อมูลใหม่จากฐานข้อมูลคลาวด์ใช่หรือไม่?")) {
                  localStorage.clear();
                  window.location.reload();
                }
              }}
              className="px-4 py-2 font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 border border-rose-200 hover:border-rose-300 rounded-xl transition-all mr-auto cursor-pointer"
            >
              ล้างแคชเครื่องนี้ (Reset Cache)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={`px-5 py-2 font-bold text-white bg-[#6366F1] hover:bg-[#688FA3] active:scale-95 rounded-xl shadow-sm flex items-center gap-1.5 transition-all cursor-pointer ${
                isSaving ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
