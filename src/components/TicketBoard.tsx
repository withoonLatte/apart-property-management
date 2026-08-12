import React, { useState } from 'react';
import { MaintenanceTicket } from '../types/property';
import { Wrench, Plus, CheckCircle2, Clock, AlertTriangle, ShieldAlert, X } from 'lucide-react';

interface TicketBoardProps {
  tickets: MaintenanceTicket[];
  onAddTicket: (ticket: MaintenanceTicket) => void;
  onUpdateTicketStatus: (ticketId: string, status: MaintenanceTicket['status']) => void;
}

export const TicketBoard: React.FC<TicketBoardProps> = ({
  tickets,
  onAddTicket,
  onUpdateTicketStatus,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [mobileTab, setMobileTab] = useState<'open' | 'in_progress' | 'resolved'>('open');

  // Form states
  const [roomId, setRoomId] = useState('101');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<MaintenanceTicket['priority']>('medium');
  const [chargedTo, setChargedTo] = useState<MaintenanceTicket['chargedTo']>('owner');

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTicket: MaintenanceTicket = {
      id: `tkt-${Date.now()}`,
      propertyId: 'prop-001',
      roomId: `room-${roomId}`,
      tenantId: 'tnt-001',
      title,
      description,
      priority,
      status: 'open',
      chargedTo,
      createdAt: new Date().toISOString().split('T')[0],
    };

    onAddTicket(newTicket);
    setShowAddModal(false);
    setTitle('');
    setDescription('');
  };

  const openTickets = tickets.filter((t) => t.status === 'open');
  const inProgressTickets = tickets.filter((t) => t.status === 'in_progress');
  const resolvedTickets = tickets.filter((t) => t.status === 'resolved');

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-100/80 shadow-premium flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-[#6366F1]" />
            <span>รายการแจ้งซ่อมบำรุง (Maintenance)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            จัดการรายการแจ้งซ่อมและติดตามสถานะงานช่าง
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-[#6366F1] hover:bg-[#688FA3] active:scale-95 rounded-xl shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>แจ้งเรื่องซ่อมใหม่</span>
        </button>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="flex md:hidden bg-slate-200/70 p-1 rounded-xl gap-1 text-xs font-bold">
        <button
          onClick={() => setMobileTab('open')}
          className={`flex-1 py-2 rounded-lg text-center transition-all ${
            mobileTab === 'open' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600'
          }`}
        >
          รอดำเนินการ ({openTickets.length})
        </button>
        <button
          onClick={() => setMobileTab('in_progress')}
          className={`flex-1 py-2 rounded-lg text-center transition-all ${
            mobileTab === 'in_progress' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-600'
          }`}
        >
          กำลังซ่อม ({inProgressTickets.length})
        </button>
        <button
          onClick={() => setMobileTab('resolved')}
          className={`flex-1 py-2 rounded-lg text-center transition-all ${
            mobileTab === 'resolved' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600'
          }`}
        >
          เสร็จสิ้น ({resolvedTickets.length})
        </button>
      </div>

      {/* Kanban / Status Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Column 1: Open / New Tickets */}
        <div
          className={`bg-slate-100/70 p-4 rounded-2xl border border-slate-200 space-y-4 ${
            mobileTab !== 'open' ? 'hidden md:block' : 'block'
          }`}
        >
          <div className="flex justify-between items-center px-1">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <span>รอดำเนินการ (Open)</span>
            </h3>
            <span className="text-xs font-mono font-bold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
              {openTickets.length}
            </span>
          </div>

          <div className="space-y-3">
            {openTickets.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-6">ไม่มีรายการรอดำเนินการ</p>
            ) : (
              openTickets.map((t) => (
                <div
                  key={t.id}
                  className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs bg-[#F3E3D0] text-[#4A3D2C] px-2 py-0.5 rounded font-mono">
                      ห้อง {t.roomId.replace('room-', '')}
                    </span>

                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        t.priority === 'high' || t.priority === 'urgent'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {t.priority === 'high' ? 'ด่วน' : 'ปกติ'}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{t.title}</h4>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{t.description}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-mono">{String(t.createdAt)}</span>
                    <button
                      onClick={() => onUpdateTicketStatus(t.id, 'in_progress')}
                      className="text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 px-3 py-1.5 rounded-lg transition-colors shadow-sm"
                    >
                      เริ่มดำเนินการ →
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 2: In Progress */}
        <div
          className={`bg-amber-50/50 p-4 rounded-2xl border border-amber-200/60 space-y-4 ${
            mobileTab !== 'in_progress' ? 'hidden md:block' : 'block'
          }`}
        >
          <div className="flex justify-between items-center px-1">
            <h3 className="font-bold text-amber-900 text-sm flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              <span>กำลังซ่อม (In Progress)</span>
            </h3>
            <span className="text-xs font-mono font-bold bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">
              {inProgressTickets.length}
            </span>
          </div>

          <div className="space-y-3">
            {inProgressTickets.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-6">ไม่มีรายการกำลังซ่อม</p>
            ) : (
              inProgressTickets.map((t) => (
                <div
                  key={t.id}
                  className="bg-white p-4 rounded-xl border border-amber-200 shadow-sm space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-mono">
                      ห้อง {t.roomId.replace('room-', '')}
                    </span>

                    <span className="text-[10px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded">
                      ช่างกำลังเข้าซ่อม
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{t.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">{t.description}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 font-mono">
                      ประมาณค่าใช้จ่าย: <strong>฿{t.repairCost || 500}</strong>
                    </span>
                    <button
                      onClick={() => onUpdateTicketStatus(t.id, 'resolved')}
                      className="text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors shadow-sm"
                    >
                      เสร็จสิ้น ✓
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 3: Resolved */}
        <div
          className={`bg-emerald-50/50 p-4 rounded-2xl border border-emerald-200/60 space-y-4 ${
            mobileTab !== 'resolved' ? 'hidden md:block' : 'block'
          }`}
        >
          <div className="flex justify-between items-center px-1">
            <h3 className="font-bold text-emerald-900 text-sm flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span>เสร็จสิ้นเรียบร้อย (Resolved)</span>
            </h3>
            <span className="text-xs font-mono font-bold bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full">
              {resolvedTickets.length}
            </span>
          </div>

          <div className="space-y-3">
            {resolvedTickets.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-6">ยังไม่มีรายการที่ปิดงานสำเร็จ</p>
            ) : (
              resolvedTickets.map((t) => (
                <div
                  key={t.id}
                  className="bg-white p-4 rounded-xl border border-emerald-200 shadow-sm space-y-2 opacity-90"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-mono">
                      ห้อง {t.roomId.replace('room-', '')}
                    </span>
                    <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded">
                      เรียบร้อย
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-800 text-sm line-through decoration-slate-300">{t.title}</h4>
                  <p className="text-xs text-slate-400">{t.description}</p>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Add New Maintenance Ticket Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  สร้างรายการแจ้งซ่อมใหม่
                </span>
                <h3 className="text-xl font-bold text-white">แจ้งเรื่องซ่อมบำรุง</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">เลือกห้องพัก</label>
                <select
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 font-bold font-mono text-slate-800 focus:ring-2 focus:ring-[#6366F1]"
                >
                  <option value="101">ห้อง 101</option>
                  <option value="102">ห้อง 102</option>
                  <option value="104">ห้อง 104</option>
                  <option value="201">ห้อง 201</option>
                  <option value="301">ห้อง 301</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">หัวข้อเรื่องที่แจ้งซ่อม</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น แอร์ไม่เย็น, ก๊อกน้ำหยด, ท่ออุดตัน..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-base sm:text-xs text-slate-800 focus:ring-2 focus:ring-[#6366F1]"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">รายละเอียดอาการชำรุด</label>
                <textarea
                  rows={3}
                  placeholder="อธิบายรายละเอียดคร่าวๆ..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-base sm:text-xs text-slate-800 focus:ring-2 focus:ring-[#6366F1]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">ระดับความด่วน</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-lg p-2.5 font-semibold text-slate-800"
                  >
                    <option value="low">ต่ำ (Low)</option>
                    <option value="medium">ปานกลาง (Medium)</option>
                    <option value="high">สูง/ด่วน (High)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">ผู้รับผิดชอบ</label>
                  <select
                    value={chargedTo}
                    onChange={(e) => setChargedTo(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-lg p-2.5 font-semibold text-slate-800"
                  >
                    <option value="owner">เจ้าของหอพัก</option>
                    <option value="tenant">ผู้เช่า</option>
                    <option value="shared">คนละครึ่ง</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-[#6366F1] hover:bg-[#688FA3] rounded-xl shadow-sm"
                >
                  บันทึกเรื่องแจ้งซ่อม
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
