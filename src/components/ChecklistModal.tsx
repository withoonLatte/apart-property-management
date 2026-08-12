import React, { useState } from 'react';
import { Tenant, Room } from '../types/property';
import { ClipboardCheck, X, CheckSquare, Square, FileText } from 'lucide-react';

interface ChecklistModalProps {
  tenant: Tenant;
  roomNumber: string;
  type: 'check-in' | 'check-out';
  onClose: () => void;
}

export const ChecklistModal: React.FC<ChecklistModalProps> = ({ tenant, roomNumber, type, onClose }) => {
  const [items, setItems] = useState([
    { id: 1, label: 'คีย์การ์ดเข้าอาคาร & กุญแจห้องพักครบถ้วน', checked: true },
    { id: 2, label: 'เครื่องปรับอากาศ (รีโมท + ทำความสะอาดตัวเครื่อง)', checked: true },
    { id: 3, label: 'ตู้เสื้อผ้า เตียง โต๊ะทำงาน สภาพสมบูรณ์', checked: true },
    { id: 4, label: 'เครื่องทำน้ำอุ่น & สุขภัณฑ์ห้องน้ำสมบูรณ์', checked: true },
    { id: 5, label: 'มิเตอร์น้ำและไฟฟ้าเริ่มต้นจดบันทึกถูกต้อง', checked: true },
    { id: 6, label: 'เงินประกันสัญญาเช่าชำระเรียบร้อย', checked: type === 'check-in' },
  ]);

  const toggleItem = (id: number) => {
    setItems(items.map((it) => (it.id === id ? { ...it, checked: !it.checked } : it)));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-150">
        <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#6366F1]" />
            <h3 className="text-base font-bold">
              {type === 'check-in' ? 'Check-in (การย้ายเข้าพัก)' : 'Check-out (การย้ายออก)'} - ห้อง {roomNumber}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-slate-400 block">ผู้เช่า:</span>
            <strong className="text-sm font-bold text-slate-800">{tenant.fullName}</strong>
          </div>

          <h4 className="font-bold text-slate-700">รายการตรวจสอบครุภัณฑ์และสภาพห้องพัก:</h4>

          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                onClick={() => toggleItem(item.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  item.checked ? 'bg-emerald-50/60 border-emerald-200 text-slate-800' : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                <span className="font-medium">{item.label}</span>
                {item.checked ? (
                  <CheckSquare className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-slate-300 flex-shrink-0" />
                )}
              </div>
            ))}
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
            <button onClick={onClose} className="px-4 py-2 bg-[#6366F1] hover:bg-[#688FA3] text-white font-bold rounded-xl shadow-sm">
              เสร็จสิ้นการตรวจสอบ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
