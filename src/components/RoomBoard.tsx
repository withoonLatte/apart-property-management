import React, { useState } from 'react';
import { Room, Tenant, Contract } from '../types/property';
import { Home, Filter, User, Package, Plus, CheckCircle2, Wrench, Clock, ShieldCheck, X, Edit3, FileText, Upload, Trash2 } from 'lucide-react';

import { RoomEditModal } from './RoomEditModal';

interface RoomBoardProps {
  rooms: Room[];
  tenants: Tenant[];
  contracts: Contract[];
  onOpenMeterFormForRoom: (roomNumber: string) => void;
  onUpdateRoom?: (updatedRoom: Room) => void;
  onAddRoom?: (newRoom: Room) => void;
  onDeleteRoom?: (roomId: string) => void;
  onUpdateContract?: (updatedContract: Contract) => void;
}

export const RoomBoard: React.FC<RoomBoardProps> = ({
  rooms,
  tenants,
  contracts,
  onOpenMeterFormForRoom,
  onUpdateRoom,
  onAddRoom,
  onDeleteRoom,
  onUpdateContract,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [selectedContractRoom, setSelectedContractRoom] = useState<Room | null>(null);
  
  // Add Room form state
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [newRoomNo, setNewRoomNo] = useState('');
  const [newRoomFloor, setNewRoomFloor] = useState(1);
  const [newRoomRent, setNewRoomRent] = useState(5000);
  const [newRoomStatus, setNewRoomStatus] = useState<'vacant' | 'occupied' | 'reserved' | 'maintenance'>('vacant');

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

  // Get dynamic floors from rooms list
  const floors = Array.from(new Set(rooms.map((r) => r.floor))).sort((a, b) => a - b);
  const displayFloors = floors.length > 0 ? floors : [1];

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

  const handleAddFloor = () => {
    const nextFloor = displayFloors.length > 0 ? Math.max(...displayFloors) + 1 : 1;
    // Auto-create a vacant room on this floor to initialize it
    const newRoom: Room = {
      id: `room-${nextFloor}01`,
      propertyId: 'prop-001',
      roomNumber: `${nextFloor}01`,
      floor: nextFloor,
      status: 'vacant',
      baseRentPrice: 5000,
      inventory: [],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    if (onAddRoom) {
      onAddRoom(newRoom);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Filter Controls */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-premium flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Home className="w-5 h-5 text-[#6366F1]" />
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
            className="text-xs font-semibold bg-white border border-[#D2C4B4]/60 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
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
            className="text-xs font-semibold bg-white border border-[#D2C4B4]/60 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
          >
            <option value="all">ทุกชั้น (All Floors)</option>
            {displayFloors.map((fl) => (
              <option key={fl} value={fl}>ชั้น {fl}</option>
            ))}
          </select>

          {/* Add Floor Button */}
          {onAddRoom && (
            <button
              onClick={handleAddFloor}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all shadow-sm"
              title="เพิ่มชั้นพักใหม่"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่มชั้นพัก</span>
            </button>
          )}

          {/* Add Room Button */}
          {onAddRoom && (
            <button
              onClick={() => {
                setNewRoomNo('');
                setNewRoomFloor(displayFloors[0] || 1);
                setNewRoomRent(5000);
                setNewRoomStatus('vacant');
                setShowAddRoomModal(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#6366F1] hover:bg-[#688FA3] active:scale-95 rounded-xl transition-all shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่มห้องพักใหม่</span>
            </button>
          )}
        </div>
      </div>

      {/* Room Grid grouped by Floor */}
      <div className="space-y-6">
        {displayFloors.map((floorNum) => {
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
                  {onDeleteRoom && (
                    <button
                      onClick={() => {
                        if (window.confirm(`คุณแน่ใจหรือว่าต้องการลบชั้นที่ ${floorNum} และห้องพักทั้งหมดในชั้นนี้? (ข้อมูลห้องพักจะถูกลบทั้งหมด)`)) {
                          const roomsToDelete = rooms.filter((r) => r.floor === floorNum);
                          roomsToDelete.forEach((r) => onDeleteRoom(r.id));
                        }
                      }}
                      className="ml-3 p-1 px-2.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 text-[10px] font-bold transition-all"
                      title="ลบชั้นพักและห้องทั้งหมดในชั้นนี้"
                    >
                      ลบชั้นนี้
                    </button>
                  )}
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
                            ? 'bg-gradient-to-b from-[#6366F1]/10 to-white border-[#6366F1]/40'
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
                            <span className="text-2xl font-black text-slate-900 font-mono tracking-tight flex items-center gap-1.5">
                              ห้อง {room.roomNumber}
                              <button
                                onClick={() => setEditingRoom(room)}
                                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
                                title="แก้ไขข้อมูลห้องพัก"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                            </span>

                            <span
                              className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                                room.status === 'occupied'
                                  ? 'bg-[#6366F1] text-white'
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
                            <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200 text-xs flex justify-between items-center mb-3">
                              <div className="flex items-center gap-2 truncate">
                                <User className="w-4 h-4 text-[#6366F1]" />
                                <div className="truncate font-semibold text-slate-800">{tenantName}</div>
                              </div>
                              <button
                                onClick={() => setSelectedContractRoom(room)}
                                className="p-1 px-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-[10px] font-bold transition-all flex items-center gap-1"
                                title="ดูรายละเอียดสัญญาและอัปโหลดรูป"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>สัญญา</span>
                              </button>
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
                            <Package className="w-3.5 h-3.5 text-[#6366F1]" />
                            <span>ทรัพย์สิน ({room.inventory.length})</span>
                          </button>

                          <button
                            onClick={() => onOpenMeterFormForRoom(room.roomNumber)}
                            className="text-[11px] font-bold text-white bg-[#6366F1] hover:bg-[#688FA3] px-2.5 py-1 rounded-lg transition-colors shadow-sm"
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
                  <strong className="text-slate-800 text-sm font-mono">ชั้น {selectedRoom.floor} ({selectedRoom.building || 'Building A'})</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">ค่าเช่าต่อเดือน:</span>
                  <strong className="text-slate-800 text-sm font-mono">฿{selectedRoom.baseRentPrice.toLocaleString()}</strong>
                </div>
              </div>

              {/* Inventory Items Checklist */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#6366F1]" />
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
                className="px-4 py-2 text-xs font-bold text-white bg-[#4338CA] hover:bg-[#2a435c] rounded-xl shadow-sm"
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
          onDeleteRoom={onDeleteRoom}
          onClose={() => setEditingRoom(null)}
        />
      )}

      {/* Contract Detail & Upload Modal */}
      {selectedContractRoom && (() => {
        const contract = contracts.find((c) => c.roomId === selectedContractRoom.id);
        const tenant = tenants.find((t) => t.id === selectedContractRoom.currentTenantId);

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white max-w-lg w-full rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
              <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#6366F1]" />
                  <h3 className="text-base font-bold">รายละเอียดสัญญาเช่า - ห้อง {selectedContractRoom.roomNumber}</h3>
                </div>
                <button
                  onClick={() => setSelectedContractRoom(null)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-400 block">ผู้เช่า (Tenant):</span>
                    <strong className="text-slate-800 text-sm">{tenant ? tenant.fullName : 'ไม่ระบุ'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">เบอร์โทร:</span>
                    <strong className="text-slate-800">{tenant ? tenant.phoneNumber : '-'}</strong>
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
                        <div key={i} className="relative rounded-lg overflow-hidden border border-slate-300 shadow-sm bg-white group">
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
                  onClick={() => setSelectedContractRoom(null)}
                  className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold"
                >
                  ปิดรายละเอียด
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Add Room Modal */}
      {showAddRoomModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#6366F1]" />
                <h3 className="text-base font-bold">เพิ่มห้องพักใหม่</h3>
              </div>
              <button
                onClick={() => setShowAddRoomModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newRoomNo.trim()) return;
                
                const newRoom: Room = {
                  id: `room-${newRoomNo.trim()}`,
                  propertyId: 'prop-001',
                  roomNumber: newRoomNo.trim(),
                  floor: Number(newRoomFloor) || 1,
                  status: newRoomStatus,
                  baseRentPrice: Number(newRoomRent) || 5000,
                  inventory: [],
                  createdAt: new Date().toISOString().slice(0, 10),
                };

                if (onAddRoom) onAddRoom(newRoom);
                setShowAddRoomModal(false);
              }}
              className="p-6 space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1">เลขห้องพัก (เช่น 105)</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น 105 หรือ 205"
                  value={newRoomNo}
                  onChange={(e) => setNewRoomNo(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-900 font-bold focus:ring-2 focus:ring-[#6366F1] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">อยู่ชั้นที่</label>
                  <select
                    value={newRoomFloor}
                    onChange={(e) => setNewRoomFloor(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800 focus:ring-2 focus:ring-[#6366F1] focus:outline-none font-mono"
                  >
                    {displayFloors.map((fl) => (
                      <option key={fl} value={fl}>ชั้น {fl}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">สถานะเริ่มต้น</label>
                  <select
                    value={newRoomStatus}
                    onChange={(e) => setNewRoomStatus(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800 focus:ring-2 focus:ring-[#6366F1] focus:outline-none"
                  >
                    <option value="vacant">🟢 ว่างพร้อมเช่า</option>
                    <option value="occupied">🔵 มีผู้เช่าอยู่</option>
                    <option value="reserved">🟡 จองแล้ว</option>
                    <option value="maintenance">🔴 ปิดซ่อมบำรุง</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ราคาค่าเช่ารายเดือน (บาท)</label>
                <input
                  type="number"
                  required
                  placeholder="5000"
                  value={newRoomRent}
                  onChange={(e) => setNewRoomRent(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-900 font-mono font-bold focus:ring-2 focus:ring-[#6366F1] focus:outline-none"
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddRoomModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#6366F1] hover:bg-[#688FA3] text-white font-bold rounded-xl shadow-sm"
                >
                  ยืนยันเพิ่มห้อง
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
