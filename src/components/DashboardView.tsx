import React from 'react';
import { Room, Invoice, MaintenanceTicket } from '../types/property';
import { Home, DollarSign, CheckCircle2, AlertTriangle, ArrowUpRight, Gauge, FilePlus, Wrench, ShieldAlert } from 'lucide-react';

interface DashboardViewProps {
  rooms: Room[];
  invoices: Invoice[];
  tickets: MaintenanceTicket[];
  adminName?: string;
  onNavigateTab: (tab: 'rooms' | 'meters' | 'invoices' | 'tickets') => void;
  onOpenMeterModal: () => void;
  onOpenCreateInvoice: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  rooms,
  invoices,
  tickets,
  adminName = 'คุณสมชาย',
  onNavigateTab,
  onOpenMeterModal,
  onOpenCreateInvoice,
}) => {
  const totalRooms = rooms.length;
  const occupiedRooms = rooms.filter((r) => r.status === 'occupied').length;
  const vacantRooms = rooms.filter((r) => r.status === 'vacant').length;
  const reservedRooms = rooms.filter((r) => r.status === 'reserved').length;
  const maintenanceRooms = rooms.filter((r) => r.status === 'maintenance').length;

  const occupancyRate = Math.round((occupiedRooms / totalRooms) * 100);

  const totalExpectedIncome = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const paidIncome = invoices
    .filter((inv) => inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.totalAmount, 0);
  const unpaidIncome = invoices
    .filter((inv) => inv.status === 'unpaid' || inv.status === 'overdue')
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const openTickets = tickets.filter((t) => t.status === 'open' || t.status === 'in_progress');

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner with Custom Theme Palette */}
      <div className="relative overflow-hidden rounded-2xl brand-gradient p-6 sm:p-8 text-white shadow-lg">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-medium mb-3 text-[#F3E3D0]">
            สรุปข้อมูลประจำเดือน กรกฎาคม 2026
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            ยินดีต้อนรับกลับ, {adminName} 👋
          </h1>
          <p className="mt-2 text-sm text-slate-100/90 leading-relaxed">
            อพาร์ทเม้นท์ของคุณมีผู้เช่าพักอยู่ {occupiedRooms} ห้อง จากทั้งหมด {totalRooms} ห้อง ({occupancyRate}%) 
            มียอดชำระแล้ว <strong className="text-[#F3E3D0]">฿{paidIncome.toLocaleString()}</strong>
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={onOpenMeterModal}
              className="px-4 py-2 text-xs font-bold text-[#2B4A66] bg-[#F3E3D0] hover:bg-white transition-all rounded-xl shadow-sm flex items-center gap-1.5 active:scale-95"
            >
              <Gauge className="w-4 h-4 text-[#4B7196]" />
              <span>บันทึกมิเตอร์น้ำ-ไฟ</span>
            </button>
            <button
              onClick={onOpenCreateInvoice}
              className="px-4 py-2 text-xs font-bold text-white bg-white/20 hover:bg-white/30 backdrop-blur-md transition-all rounded-xl border border-white/30 flex items-center gap-1.5 active:scale-95"
            >
              <FilePlus className="w-4 h-4 text-[#F3E3D0]" />
              <span>ออกใบแจ้งหนี้ใหม่</span>
            </button>
          </div>
        </div>

        {/* Decorative Circle Backgrounds */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute right-32 top-0 w-32 h-32 rounded-full bg-[#F3E3D0]/20 blur-xl pointer-events-none" />
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Occupancy Card */}
        <div className="bg-white p-5 rounded-2xl border border-[#D2C4B4]/50 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              อัตราการเข้าพัก
            </span>
            <div className="w-10 h-10 rounded-xl bg-[#81A6C6]/15 flex items-center justify-center text-[#537999]">
              <Home className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 font-mono">{occupancyRate}%</span>
            <span className="text-xs text-slate-500">({occupiedRooms}/{totalRooms} ห้อง)</span>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
            <div style={{ width: `${(occupiedRooms/totalRooms)*100}%` }} className="bg-[#81A6C6]" />
            <div style={{ width: `${(vacantRooms/totalRooms)*100}%` }} className="bg-emerald-400" />
            <div style={{ width: `${(reservedRooms/totalRooms)*100}%` }} className="bg-amber-400" />
            <div style={{ width: `${(maintenanceRooms/totalRooms)*100}%` }} className="bg-rose-400" />
          </div>
        </div>

        {/* Total Income Card */}
        <div className="bg-white p-5 rounded-2xl border border-[#D2C4B4]/50 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              ยอดคาดการณ์เดือนนี้
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-bold text-slate-900 font-mono">฿{totalExpectedIncome.toLocaleString()}</span>
          </div>
          <div className="mt-2 text-xs text-slate-500 flex justify-between">
            <span>ค่าเช่า (รวมส่วนกลาง) + ค่าน้ำไฟ</span>
            <span className="text-emerald-600 font-medium font-mono">100%</span>
          </div>
        </div>

        {/* Paid Income Card */}
        <div className="bg-white p-5 rounded-2xl border border-[#D2C4B4]/50 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              รับชำระแล้ว
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-bold text-emerald-600 font-mono">฿{paidIncome.toLocaleString()}</span>
          </div>
          <div className="mt-2 text-xs text-slate-500 flex justify-between">
            <span>คงเหลือค้างชำระ:</span>
            <strong className="text-amber-600 font-mono">฿{unpaidIncome.toLocaleString()}</strong>
          </div>
        </div>

        {/* Maintenance Tickets Card */}
        <div className="bg-white p-5 rounded-2xl border border-[#D2C4B4]/50 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              แจ้งซ่อมรอดำเนินการ
            </span>
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-600">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 font-mono">{openTickets.length}</span>
            <span className="text-xs text-slate-500">รายการ</span>
          </div>
          <div className="mt-2 text-xs text-rose-600 font-medium flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>มี 1 รายการระดับความสำคัญสูง</span>
          </div>
        </div>

      </div>

      {/* Main Grid: Room Status Summary & Pending Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Room Status Overview Card */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#D2C4B4]/50 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-800">สถานะห้องพักแยกตามประเภท</h2>
              <p className="text-xs text-slate-500">ภาพรวมผังห้องพักประจำอาคาร A</p>
            </div>
            <button
              onClick={() => onNavigateTab('rooms')}
              className="text-xs font-semibold text-[#537999] hover:underline flex items-center gap-1"
            >
              <span>ดูผังห้องทั้งหมด</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            
            <div className="bg-[#81A6C6]/10 p-4 rounded-xl border border-[#81A6C6]/20 text-center">
              <span className="w-3 h-3 rounded-full bg-[#81A6C6] inline-block mb-1"></span>
              <div className="text-2xl font-bold text-slate-800 font-mono">{occupiedRooms}</div>
              <div className="text-xs font-medium text-slate-600">มีผู้เช่าแล้ว</div>
            </div>

            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 text-center">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block mb-1"></span>
              <div className="text-2xl font-bold text-emerald-800 font-mono">{vacantRooms}</div>
              <div className="text-xs font-medium text-emerald-700">ห้องว่าง</div>
            </div>

            <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 text-center">
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block mb-1"></span>
              <div className="text-2xl font-bold text-amber-800 font-mono">{reservedRooms}</div>
              <div className="text-xs font-medium text-amber-700">จองแล้ว</div>
            </div>

            <div className="bg-rose-50 p-4 rounded-xl border border-rose-100 text-center">
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block mb-1"></span>
              <div className="text-2xl font-bold text-rose-800 font-mono">{maintenanceRooms}</div>
              <div className="text-xs font-medium text-rose-700">ซ่อมบำรุง</div>
            </div>

          </div>

          {/* Quick Rooms Preview Grid */}
          <div className="mt-6">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-3">
              ตัวอย่างห้องพักยอดนิยม
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {rooms.slice(0, 6).map((room) => (
                <div
                  key={room.id}
                  onClick={() => onNavigateTab('rooms')}
                  className={`p-3 rounded-xl border text-center cursor-pointer transition-all hover:scale-105 ${
                    room.status === 'occupied'
                      ? 'bg-[#81A6C6]/15 border-[#81A6C6]/40 text-[#2C4861]'
                      : room.status === 'vacant'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : room.status === 'reserved'
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}
                >
                  <div className="text-xs text-slate-500">ชั้น {room.floor}</div>
                  <div className="text-lg font-bold font-mono">ห้อง {room.roomNumber}</div>
                  <div className="text-[10px] uppercase font-semibold mt-1">
                    {room.status === 'occupied' ? 'มีผู้เช่า' : room.status === 'vacant' ? 'ว่าง' : room.status === 'reserved' ? 'จอง' : 'ปิดซ่อม'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity & Quick Actions Side Card */}
        <div className="space-y-4">
          
          <div className="bg-white p-5 rounded-2xl border border-[#D2C4B4]/50 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Wrench className="w-4 h-4 text-rose-500" />
              <span>การแจ้งซ่อมล่าสุด</span>
            </h3>

            <div className="space-y-3">
              {tickets.slice(0, 3).map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1"
                >
                  <div className="flex justify-between items-center font-semibold text-slate-800">
                    <span>ห้อง {ticket.roomId.replace('room-', '')} - {ticket.title}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${
                        ticket.status === 'open'
                          ? 'bg-rose-100 text-rose-700'
                          : ticket.status === 'in_progress'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {ticket.status === 'open' ? 'ใหม่' : ticket.status === 'in_progress' ? 'กำลังซ่อม' : 'เสร็จสิ้น'}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] line-clamp-1">{ticket.description}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => onNavigateTab('tickets')}
              className="w-full mt-4 py-2 text-xs font-semibold text-center text-[#537999] hover:bg-[#81A6C6]/10 rounded-xl transition-colors"
            >
              ดูรายการแจ้งซ่อมทั้งหมด →
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
