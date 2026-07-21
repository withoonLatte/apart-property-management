import React, { useState } from 'react';
import { Tenant, Contract } from '../types/property';
import { Users, Phone, ShieldCheck, FileCheck, Search, Plus, Calendar, AlertCircle } from 'lucide-react';

interface TenantListProps {
  tenants: Tenant[];
  contracts: Contract[];
}

export const TenantList: React.FC<TenantListProps> = ({ tenants, contracts }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTenants = tenants.filter(
    (t) =>
      t.fullName.includes(searchTerm) ||
      t.phoneNumber.includes(searchTerm) ||
      (t.currentRoomId && t.currentRoomId.includes(searchTerm))
  );

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-[#D2C4B4]/50 shadow-sm flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-[#81A6C6]" />
            <span>รายชื่อผู้เชี่ยวพักและสัญญาเช่า (Tenants & Contracts)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            จัดเก็บข้อมูลทะเบียนผู้เชี่ยว สำเนาบัตรประชาชน บุคคลติดต่อฉุกเฉิน และรายละเอียดสัญญาเช่า
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหาชื่อผู้เชี่ยว, เบอร์โทร, ห้อง..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 text-xs bg-slate-50 border border-[#D2C4B4]/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#81A6C6]"
          />
        </div>
      </div>

      {/* Tenant Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTenants.map((tenant) => {
          const roomNo = tenant.currentRoomId ? tenant.currentRoomId.replace('room-', '') : 'ไม่มี';
          const contract = contracts.find((c) => c.tenantId === tenant.id);

          return (
            <div
              key={tenant.id}
              className="bg-white p-5 rounded-2xl border border-[#D2C4B4]/40 shadow-sm hover:shadow-md transition-shadow space-y-4"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#AACDDC]/30 text-[#385878] font-bold flex items-center justify-center text-base border border-[#81A6C6]/30">
                    {tenant.fullName.slice(3, 5)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{tenant.fullName}</h3>
                    <span className="text-[11px] text-slate-400 font-mono">
                      ID: {tenant.idCardNumber}
                    </span>
                  </div>
                </div>

                <span className="font-mono font-bold text-xs bg-[#F3E3D0] text-[#4A3D2C] px-2.5 py-1 rounded-full border border-[#D2C4B4]/50">
                  ห้อง {roomNo}
                </span>
              </div>

              {/* Phone & Emergency contact */}
              <div className="bg-slate-50 p-3 rounded-xl space-y-1.5 text-xs text-slate-600 border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">เบอร์โทรศัพท์:</span>
                  <a href={`tel:${tenant.phoneNumber}`} className="font-mono font-bold text-[#537999] hover:underline">
                    {tenant.phoneNumber}
                  </a>
                </div>

                <div className="flex items-center justify-between border-t border-slate-200/60 pt-1.5">
                  <span className="text-slate-400">ผู้ติดต่อฉุกเฉิน:</span>
                  <span className="font-medium text-slate-800">
                    {tenant.emergencyContact.name} ({tenant.emergencyContact.relation})
                  </span>
                </div>
              </div>

              {/* Contract Status */}
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  <span>สัญญาเช่าอนุมัติแล้ว</span>
                </div>

                <span className="text-[11px] text-slate-400 font-mono">
                  เริ่ม: {String(tenant.createdAt)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
