import React, { useState } from 'react';
import { Room, Tenant } from '../types/property';
import { Home, Filter, User, Package, Plus, CheckCircle2, Wrench, Clock, ShieldCheck, X } from 'lucide-react';

import { RoomEditModal } from './RoomEditModal';

interface RoomBoardProps {
  rooms: Room[];
  tenants: Tenant[];
  onOpenMeterFormForRoom: (roomNumber: string) => void;
  onUpdateRoom?: (updatedRoom: Room) => void;
}

export const RoomBoard: React.FC<RoomBoardProps> = ({
  rooms,
  tenants,
  onOpenMeterFormForRoom,
  onUpdateRoom,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);

  const filteredRooms = rooms.filter((room) => {
    const matchStatus = statusFilter === 'all' || room.status === statusFilter;
    const matchFloor = floorFilter === 'all' || room.floor === Number(floorFilter);
    return matchStatus && matchFloor;
  });

  const getTenantName = (tenantId?: string) => {
    if (!tenantId) return null;
    const t = tenants.find((item) => item.id === tenantId);
    return t ? t.fullName : 'ไม่ระบุชื่อ';
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Filter Controls */}
      <div className="bg-white p-5 rounded-2xl border border-[#D2C4B4]/50 shadow-sm flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Home className="w-5 h-5 text-[#81A6C6]" />
            <span>ผังห้องพักประจำโครงการ</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            แสดงข้อมูลห้องพักทั้งหมด {rooms.length} ห้อง แยกตามชั้นและสถานะการเช่า
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 text-xs font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <Filter className="w-3.5 h-3.5" />
            <span>ตัวกรอง:</span>
          </div>

          {/* Status Select */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold bg-white border border-[#D2C4B4]/60 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#81A6C6]"
          >
            <option value="all">ทุกสถานะห้อง</option>
            <option value="occupied">มีผู้เช่า (Occupied)</option>
            <option value="vacant">ห้องว่าง (Vacant)</option>
            <option value="reserved">ติดจอง (Reserved)</option>
            <option value="maintenance">ปิดซ่อมบำรุง (Maintenance)</option>
          </select>

          {/* Floor Select */}
          <select
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            className="text-xs font-semibold bg-white border border-[#D2C4B4]/60 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#81A6C6]"
          >
            <option value="all">ทุกชั้น (All Floors)</option>
            <option value="1">ชั้น 1</option>
            <option value="2">ชั้น 2</option>
            <option value="3">ชั้น 3</option>
          </select>
        </div>
      </div>

      {/* Room Grid grouped by Floor */}
      <div className="space-y-6">
        {[1, 2, 3].map((floorNum) => {
          const roomsInFloor = filteredRooms.filter((r) => r.floor === floorNum);
          if (roomsInFloor.length === 0 && floorFilter !== 'all' && Number(floorFilter) !== floorNum) {
            return null;
          }

          return (
            <div key={floorNum} className="bg-white p-5 rounded-2xl border border-[#D2C4B4]/40 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#F3E3D0] text-[#5E4834] font-bold text-sm flex items-center justify-center font-mono">
                    F{floorNum}
                  </span>
                  <h3 className="font-bold text-slate-800 text-base">ชั้น {floorNum} (Building A)</h3>
                </div>
                <span className="text-xs text-slate-500 font-medium">
                  รวม {roomsInFloor.length} ห้อง
                </span>
              </div>

              {roomsInFloor.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4 text-center">ไม่มีห้องพักตรงตามตัวกรองในชั้นนี้</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {roomsInFloor.map((room) => {
                    const tenantName = getTenantName(room.currentTenantId);

                    return (
                      <div
                        key={room.id}
                        className={`rounded-2xl p-4 border transition-all hover:shadow-md flex flex-col justify-between ${
                          room.status === 'occupied'
                            ? 'bg-gradient-to-b from-[#81A6C6]/10 to-white border-[#81A6C6]/40'
                            : room.status === 'vacant'
                            ? 'bg-gradient-to-b from-emerald-50 to-white border-emerald-200'
                            : room.status === 'reserved'
                            ? 'bg-gradient-to-b from-amber-50 to-white border-amber-200'
                            : 'bg-gradient-to-b from-rose-50 to-white border-rose-200'
                        }`}
                      >
                        <div>
                          {/* Top row: Status tag & Room Number */}
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-2xl font-black text-slate-900 font-mono tracking-tight">
                              ห้อง {room.roomNumber}
                            </span>

                            <span
                              className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                                room.status === 'occupied'
                                  ? 'bg-[#81A6C6] text-white'
                                  : room.status === 'vacant'
                                  ? 'bg-emerald-500 text-white'
                                  : room.status === 'reserved'
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-rose-500 text-white'
                              }`}
                            >
                              {room.status === 'occupied'
                                ? 'มีผู้เช่า'
                                : room.status === 'vacant'
                                ? 'ว่าง'
                                : room.status === 'reserved'
                                ? 'จองแล้ว'
                                : 'ซ่อมบำรุง'}
                            </span>
                          </div>

                          {/* Rent price */}
                          <div className="text-xs text-slate-500 font-medium mb-3">
                            ค่าเช่าฐาน: <strong className="text-slate-800 font-mono">฿{room.baseRentPrice.toLocaleString()}</strong> /เดือน
                          </div>

                          {/* Tenant Info */}
                          {tenantName ? (
                            <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200 text-xs flex items-center gap-2 mb-3">
                              <User className="w-4 h-4 text-[#81A6C6]" />
                              <div className="truncate font-semibold text-slate-800">{tenantName}</div>
                            </div>
                          ) : (
                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs text-slate-400 italic mb-3">
                              ยังไม่มีผู้เช่าในห้องนี้
                            </div>
                          )}
                        </div>

                        {/* Inventory info & Quick actions */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                          <button
                            onClick={() => setSelectedRoom(room)}
                            className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition-colors"
                          >
                            <Package className="w-3.5 h-3.5 text-[#537999]" />
                            <span>ทรัพย์สิน ({room.inventory.length})</span>
                          </button>

                          <button
                            onClick={() => onOpenMeterFormForRoom(room.roomNumber)}
                            className="text-[11px] font-bold text-white bg-[#81A6C6] hover:bg-[#688FA3] px-2.5 py-1 rounded-lg transition-colors shadow-sm"
                          >
                            จดมิเตอร์
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Room Detail & Inventory Modal */}
      {selectedRoom && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  รายละเอียดห้องพัก
                </span>
                <h3 className="text-2xl font-bold font-mono text-white">ห้อง {selectedRoom.roomNumber}</h3>
              </div>
              <button
                onClick={() => setSelectedRoom(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {/* Basic Details */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 block">ชั้น / อาคาร:</span>
                  <strong className="text-slate-800 text-sm font-mono">ชั้น {selectedRoom.floor} ({selectedRoom.building})</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">ค่าเช่าต่อเดือน:</span>
                  <strong className="text-slate-800 text-sm font-mono">฿{selectedRoom.baseRentPrice.toLocaleString()}</strong>
                </div>
              </div>

              {/* Inventory Items Checklist */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#81A6C6]" />
                  <span>รายการครุภัณฑ์ประจำห้องพัก ({selectedRoom.inventory.length} รายการ)</span>
                </h4>

                {selectedRoom.inventory.length === 0 ? (
                  <p className="text-xs text-slate-400 italic bg-slate-50 p-4 rounded-xl text-center">
                    ยังไม่มีการบันทึกรายการทรัพย์สินในห้องนี้
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedRoom.inventory.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-800">{item.name}</div>
                          {item.brandModel && (
                            <span className="text-[11px] text-slate-500 font-mono">{item.brandModel}</span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold px-2 py-0.5 bg-slate-200 rounded text-slate-700">
                            x{item.quantity}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              item.condition === 'good'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {item.condition === 'good' ? 'สภาพดี' : 'ชำรุด'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
              <button
                onClick={() => {
                  setEditingRoom(selectedRoom);
                  setSelectedRoom(null);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-[#385878] hover:bg-[#2a435c] rounded-xl shadow-sm"
              >
                ✏️ แก้ไขข้อมูลห้องนี้
              </button>

              <button
                onClick={() => setSelectedRoom(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-100"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Room Edit Modal */}
      {editingRoom && (
        <RoomEditModal
          room={editingRoom}
          onSave={(updated) => {
            if (onUpdateRoom) onUpdateRoom(updated);
            setEditingRoom(null);
          }}
          onClose={() => setEditingRoom(null)}
        />
      )}
    </div>
  );
};
