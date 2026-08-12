import React, { useState } from 'react';
import { Tenant, Contract, Room } from '../types/property';
import { Users, Phone, FileCheck, Search, Plus, Trash2, Edit3, X, AlertTriangle, ShieldCheck, FileText, Upload } from 'lucide-react';

import { ChecklistModal } from './ChecklistModal';

interface TenantListProps {
  tenants: Tenant[];
  contracts: Contract[];
  rooms?: Room[];
  onAddTenant?: (tenant: Tenant) => void;
  onUpdateTenant?: (tenant: Tenant) => void;
  onDeleteTenant?: (tenantId: string) => void;
  onUpdateContract?: (contract: Contract) => void;
}

export const TenantList: React.FC<TenantListProps> = ({
  tenants,
  contracts,
  rooms = [],
  onAddTenant,
  onUpdateTenant,
  onDeleteTenant,
  onUpdateContract,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [checklistData, setChecklistData] = useState<{ tenant: Tenant; roomNo: string; type: 'check-in' | 'check-out' } | null>(null);
  const [selectedContractTenant, setSelectedContractTenant] = useState<Tenant | null>(null);

  const handleUploadContractImage = (e: React.ChangeEvent<HTMLInputElement>, contractId: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1000;
          const MAX_HEIGHT = 1000;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
            const contract = contracts.find((c) => c.id === contractId);
            if (contract && onUpdateContract) {
              const updated = {
                ...contract,
                documentUrls: [...(contract.documentUrls || []), dataUrl],
              };
              onUpdateContract(updated);
            }
          }
        };
        if (typeof reader.result === 'string') {
          img.src = reader.result;
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Form State
  const [fullName, setFullName] = useState('');
  const [currentRoomId, setCurrentRoomId] = useState('101');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [idCardNumber, setIdCardNumber] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyRelation, setEmergencyRelation] = useState('บิดา/มารดา');
  const [emergencyPhone, setEmergencyPhone] = useState('');

  const filteredTenants = tenants.filter(
    (t) =>
      t.fullName.includes(searchTerm) ||
      t.phoneNumber.includes(searchTerm) ||
      (t.currentRoomId && t.currentRoomId.includes(searchTerm))
  );

  const openAddModal = () => {
    setEditingTenant(null);
    setFullName('');
    setCurrentRoomId(rooms.length > 0 ? rooms[0].roomNumber : '101');
    setPhoneNumber('');
    setIdCardNumber('');
    setEmergencyName('');
    setEmergencyRelation('บิดา/มารดา');
    setEmergencyPhone('');
    setShowModal(true);
  };

  const openEditModal = (tenant: Tenant) => {
    setEditingTenant(tenant);
    setFullName(tenant.fullName);
    const rNo = tenant.currentRoomId ? tenant.currentRoomId.replace('room-', '') : '101';
    setCurrentRoomId(rNo);
    setPhoneNumber(tenant.phoneNumber);
    setIdCardNumber(tenant.idCardNumber);
    setEmergencyName(tenant.emergencyContact.name);
    setEmergencyRelation(tenant.emergencyContact.relation || 'ญาติ');
    setEmergencyPhone(tenant.emergencyContact.phoneNumber);
    setShowModal(true);
  };

  const handleSaveTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phoneNumber.trim()) {
      alert('กรุณากรอกชื่อ-นามสกุล และเบอร์โทรศัพท์');
      return;
    }

    const tenantData: Tenant = {
      id: editingTenant ? editingTenant.id : `tenant-${Date.now()}`,
      propertyId: 'prop-1',
      fullName: fullName.trim(),
      idCardNumber: idCardNumber.trim() || '1100200300401',
      phoneNumber: phoneNumber.trim(),
      currentRoomId: currentRoomId.startsWith('room-') ? currentRoomId : `room-${currentRoomId}`,
      emergencyContact: {
        name: emergencyName.trim() || 'ไม่ระบุ',
        relation: emergencyRelation.trim() || 'ญาติ',
        phoneNumber: emergencyPhone.trim() || '-',
      },
      createdAt: editingTenant ? editingTenant.createdAt : new Date().toISOString().slice(0, 10),
    };

    if (editingTenant) {
      if (onUpdateTenant) onUpdateTenant(tenantData);
    } else {
      if (onAddTenant) onAddTenant(tenantData);
    }

    setShowModal(false);
  };

  const handleDelete = (tenantId: string) => {
    if (onDeleteTenant) {
      onDeleteTenant(tenantId);
    }
    setDeleteConfirmId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-premium flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-[#6366F1]" />
            <span>รายชื่อผู้เช่าและสัญญาเช่า (Tenants & Contracts)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            จัดเก็บและจัดการข้อมูลทะเบียนผู้เช่า สำเนาบัตรประชาชน บุคคลติดต่อฉุกเฉิน และรายละเอียดสัญญาเช่า
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* Search */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาชื่อผู้เช่า, เบอร์โทร, ห้อง..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-[#D2C4B4]/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>

          {/* Add Button */}
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 bg-[#6366F1] hover:bg-[#688FA3] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มผู้เช่าใหม่</span>
          </button>
        </div>
      </div>

      {/* Tenant Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTenants.map((tenant) => {
          const roomNo = tenant.currentRoomId ? tenant.currentRoomId.replace('room-', '') : 'ไม่มี';

          return (
            <div
              key={tenant.id}
              className="bg-white p-5 rounded-2xl border border-[#D2C4B4]/40 shadow-sm hover:shadow-md transition-shadow space-y-4 relative group"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#00c6ff]/30 text-[#4338CA] font-bold flex items-center justify-center text-base border border-[#6366F1]/30">
                    {tenant.fullName.slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{tenant.fullName}</h3>
                    <span className="text-[11px] text-slate-400 font-mono">
                      ID: {tenant.idCardNumber}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-bold text-xs bg-[#F3E3D0] text-[#4A3D2C] px-2.5 py-1 rounded-full border border-[#D2C4B4]/50">
                    ห้อง {roomNo}
                  </span>
                </div>
              </div>

              {/* Phone & Emergency contact */}
              <div className="bg-slate-50 p-3 rounded-xl space-y-1.5 text-xs text-slate-600 border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">เบอร์โทรศัพท์:</span>
                  <a href={`tel:${tenant.phoneNumber}`} className="font-mono font-bold text-[#6366F1] hover:underline flex items-center gap-1">
                    <Phone className="w-3 h-3" />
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

              {/* Action Buttons & Contract Status */}
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                <button
                  onClick={() => setSelectedContractTenant(tenant)}
                  className="flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold px-2.5 py-1 rounded-lg text-[10px] transition-all"
                  title="ดูรายละเอียดสัญญาและอัปโหลดรูป"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>ดูสัญญาเช่า</span>
                </button>

                {/* Edit, Checklist & Delete Action Buttons */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setChecklistData({ tenant, roomNo, type: 'check-in' })}
                    className="p-1 px-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-[10px] font-bold transition-colors"
                    title="ตรวจเช็กห้องพักย้ายเข้า-ออก"
                  >
                    Check-in
                  </button>
                  <button
                    onClick={() => openEditModal(tenant)}
                    className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                    title="แก้ไขข้อมูล"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmId(tenant.id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                    title="ลบผู้เช่า"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredTenants.length === 0 && (
        <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200 space-y-3">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-500">ไม่พบข้อมูลผู้เช่าที่ค้นหา</p>
          <button
            onClick={openAddModal}
            className="text-xs text-[#6366F1] hover:underline font-bold"
          >
            + คลิกที่นี่เพื่อเพิ่มผู้เช่ารายใหม่
          </button>
        </div>
      )}

      {/* Add / Edit Tenant Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#6366F1]" />
                <h3 className="text-base font-bold">
                  {editingTenant ? 'แก้ไขข้อมูลผู้เช่า' : 'เพิ่มผู้เช่ารายใหม่'}
                </h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTenant} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    ชื่อ - นามสกุล <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น คุณสมชาย ดีมาก"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-[#6366F1] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    เลือกห้องพัก <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={currentRoomId}
                    onChange={(e) => setCurrentRoomId(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold font-mono text-slate-800 focus:ring-2 focus:ring-[#6366F1] focus:outline-none"
                  >
                    {rooms.length > 0 ? (
                      rooms.map((r) => (
                        <option key={r.id} value={r.roomNumber}>
                          ห้อง {r.roomNumber} (฿{r.baseRentPrice.toLocaleString()}/เดือน)
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="101">ห้อง 101</option>
                        <option value="102">ห้อง 102</option>
                        <option value="103">ห้อง 103</option>
                        <option value="104">ห้อง 104</option>
                        <option value="201">ห้อง 201</option>
                        <option value="202">ห้อง 202</option>
                        <option value="203">ห้อง 203</option>
                        <option value="204">ห้อง 204</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    เบอร์โทรศัพท์ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="เช่น 081-234-5678"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-mono text-slate-800 focus:ring-2 focus:ring-[#6366F1] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    เลขบัตรประชาชน (13 หลัก)
                  </label>
                  <input
                    type="text"
                    placeholder="1100200300401"
                    value={idCardNumber}
                    onChange={(e) => setIdCardNumber(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-mono text-slate-800 focus:ring-2 focus:ring-[#6366F1] focus:outline-none"
                  />
                </div>
              </div>

              {/* Emergency Contact Section */}
              <div className="pt-3 border-t border-slate-200">
                <h4 className="font-bold text-slate-800 text-xs mb-3 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#6366F1]" />
                  <span>ข้อมูลบุคคลติดต่อฉุกเฉิน</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">ชื่อผู้ติดต่อ</label>
                    <input
                      type="text"
                      placeholder="สมศรี (มารดา)"
                      value={emergencyName}
                      onChange={(e) => setEmergencyName(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">ความสัมพันธ์</label>
                    <input
                      type="text"
                      placeholder="บิดา / มารดา / ญาติ"
                      value={emergencyRelation}
                      onChange={(e) => setEmergencyRelation(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">เบอร์ติดต่อฉุกเฉิน</label>
                    <input
                      type="tel"
                      placeholder="089-999-8888"
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs font-mono text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#6366F1] hover:bg-[#688FA3] text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                >
                  {editingTenant ? 'บันทึกการแก้ไข' : 'ยืนยันเพิ่มผู้เช่า'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-sm w-full rounded-2xl p-6 shadow-xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-slate-900">ยืนยันการลบผู้เช่า?</h3>
              <p className="text-xs text-slate-500">
                คุณแน่ใจหรือว่าต้องการลบข้อมูลผู้เช่ารายนี้ออกจากระบบ การดำเนินการนี้ไม่สามารถยกเลิกได้
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition-colors"
              >
                ลบผู้เช่า
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checklist Inspection Modal */}
      {checklistData && (
        <ChecklistModal
          tenant={checklistData.tenant}
          roomNumber={checklistData.roomNo}
          type={checklistData.type}
          onClose={() => setChecklistData(null)}
        />
      )}

      {/* Contract Detail & Upload Modal */}
      {selectedContractTenant && (() => {
        const contract = contracts.find((c) => c.tenantId === selectedContractTenant.id);
        const roomNo = selectedContractTenant.currentRoomId ? selectedContractTenant.currentRoomId.replace('room-', '') : 'ไม่มี';

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white max-w-lg w-full rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200 text-xs">
              <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#6366F1]" />
                  <h3 className="text-base font-bold">รายละเอียดสัญญาเช่า - ห้อง {roomNo}</h3>
                </div>
                <button
                  onClick={() => setSelectedContractTenant(null)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-400 block">ผู้เช่า (Tenant):</span>
                    <strong className="text-slate-800 text-sm">{selectedContractTenant.fullName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">เบอร์โทร:</span>
                    <strong className="text-slate-800">{selectedContractTenant.phoneNumber}</strong>
                  </div>
                  <div className="border-t border-slate-200 pt-2 mt-2">
                    <span className="text-slate-400 block">วันเริ่มสัญญา:</span>
                    <strong className="text-slate-800">{contract ? contract.startDate : '-'}</strong>
                  </div>
                  <div className="border-t border-slate-200 pt-2 mt-2">
                    <span className="text-slate-400 block">วันสิ้นสุดสัญญา:</span>
                    <strong className="text-[#4338CA] font-bold">{contract ? contract.endDate : '-'}</strong>
                  </div>
                  <div className="border-t border-slate-200 pt-2 mt-2 col-span-2 flex justify-between">
                    <div>
                      <span className="text-slate-400 block">ราคาค่าเช่า:</span>
                      <strong className="text-slate-800 text-sm font-mono">฿{contract ? contract.monthlyRent.toLocaleString() : '-'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">เงินประกันห้องพัก:</span>
                      <strong className="text-slate-800 text-sm font-mono">฿{contract ? contract.securityDeposit.toLocaleString() : '-'}</strong>
                    </div>
                  </div>
                </div>

                {/* Uploaded Contract Document Photos */}
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-700 flex items-center justify-between">
                    <span>รูปภาพเอกสารสัญญาเช่า</span>
                    {contract && (
                      <label className="flex items-center gap-1 bg-[#6366F1] hover:bg-[#688FA3] text-white px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>อัปโหลดรูปสัญญา</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUploadContractImage(e, contract.id)}
                          className="hidden"
                        />
                      </label>
                    )}
                  </h4>

                  {contract?.documentUrls && contract.documentUrls.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200">
                      {contract.documentUrls.map((url, i) => (
                        <div key={i} className="relative rounded-lg overflow-hidden border border-slate-300 shadow-sm bg-white">
                          <img src={url} alt={`contract-${i}`} className="w-full h-24 object-cover" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="border border-dashed border-slate-300 p-8 text-center rounded-xl text-slate-400 italic">
                      ยังไม่มีการอัปโหลดรูปภาพสัญญาเช่าในระบบ
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setSelectedContractTenant(null)}
                  className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold font-sans"
                >
                  ปิดรายละเอียด
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
