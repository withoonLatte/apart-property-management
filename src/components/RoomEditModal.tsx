import React, { useState } from 'react';
import { Room, RoomInventoryItem, RoomStatus } from '../types/property';
import { Home, X, Plus, Trash2, CheckCircle2, Edit3, PackagePlus } from 'lucide-react';

interface RoomEditModalProps {
  room: Room;
  onSave: (updatedRoom: Room) => void;
  onDeleteRoom?: (roomId: string) => void;
  onClose: () => void;
}

export const RoomEditModal: React.FC<RoomEditModalProps> = ({ room, onSave, onDeleteRoom, onClose }) => {
  const [status, setStatus] = useState<RoomStatus>(room.status);
  const [baseRentPrice, setBaseRentPrice] = useState(room.baseRentPrice);
  const [inventory, setInventory] = useState<RoomInventoryItem[]>(room.inventory || []);

  // New inventory form
  const [newItemName, setNewItemName] = useState('');
  const [newItemBrand, setNewItemBrand] = useState('');
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemCondition, setNewItemCondition] = useState<'good' | 'damaged' | 'needs_repair'>('good');

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const item: RoomInventoryItem = {
      id: `inv-${Date.now()}`,
      name: newItemName.trim(),
      brandModel: newItemBrand.trim() || undefined,
      quantity: Number(newItemQty) || 1,
      condition: newItemCondition,
    };

    setInventory([...inventory, item]);
    setNewItemName('');
    setNewItemBrand('');
    setNewItemQty(1);
  };

  const handleRemoveItem = (id: string) => {
    setInventory(inventory.filter((item) => item.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: Room = {
      ...room,
      status,
      baseRentPrice: Number(baseRentPrice),
      inventory,
    };
    onSave(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white max-w-lg w-full rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-150">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Home className="w-5 h-5 text-[#6366F1]" />
            <h3 className="text-base font-bold">แก้ไขข้อมูลห้องพัก {room.roomNumber}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs max-h-[80vh] overflow-y-auto">
          
          {/* Status & Price */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">สถานะห้องพัก</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as RoomStatus)}
                className="w-full border border-slate-300 rounded-xl p-2.5 font-bold text-slate-800 focus:ring-2 focus:ring-[#6366F1]"
              >
                <option value="vacant">🟢 ว่างพร้อมเช่า (Vacant)</option>
                <option value="occupied">🔵 มีผู้เช่าอยู่ (Occupied)</option>
                <option value="reserved">🟡 จองแล้ว (Reserved)</option>
                <option value="maintenance">🔴 ซ่อมบำรุง (Maintenance)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">ค่าเช่ารายเดือน (บาท)</label>
              <input
                type="number"
                required
                value={baseRentPrice}
                onChange={(e) => setBaseRentPrice(Number(e.target.value))}
                className="w-full border border-slate-300 rounded-xl p-2.5 font-mono font-bold text-slate-800 focus:ring-2 focus:ring-[#6366F1]"
              />
            </div>
          </div>

          {/* Inventory Section */}
          <div className="pt-3 border-t border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-800 text-xs flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <PackagePlus className="w-4 h-4 text-[#6366F1]" />
                <span>รายการเฟอร์นิเจอร์ & เครื่องใช้ไฟฟ้า ({inventory.length} รายการ)</span>
              </span>
            </h4>

            {/* Item List */}
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {inventory.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 flex justify-between items-center text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-800">{item.name}</span>
                    {item.brandModel && (
                      <span className="text-slate-400 text-[11px] ml-1">({item.brandModel})</span>
                    )}
                    <div className="text-[10px] text-slate-500 font-mono">
                      จำนวน: {item.quantity} ชิ้น | สภาพ:{' '}
                      <span
                        className={
                          item.condition === 'good'
                            ? 'text-emerald-600 font-semibold'
                            : 'text-amber-600 font-semibold'
                        }
                      >
                        {item.condition === 'good' ? 'สมบูรณ์' : 'ต้องซ่อมแซม'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className="text-rose-500 hover:text-rose-700 p-1 hover:bg-rose-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add New Item Form */}
            <div className="bg-[#F3E3D0]/30 p-3 rounded-xl border border-[#D2C4B4]/50 space-y-2">
              <span className="font-bold text-slate-700 block text-[11px]">
                + เพิ่มอุปกรณ์ในห้อง
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="ชื่อสิ่งของ (เช่น เครื่องปรับอากาศ)"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="border border-slate-300 rounded-lg p-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="ยี่ห้อ / รุ่น (ถ้ามี)"
                  value={newItemBrand}
                  onChange={(e) => setNewItemBrand(e.target.value)}
                  className="border border-slate-300 rounded-lg p-2 text-xs"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  value={newItemQty}
                  onChange={(e) => setNewItemQty(Number(e.target.value))}
                  className="w-20 border border-slate-300 rounded-lg p-2 text-xs font-mono text-center"
                />
                <select
                  value={newItemCondition}
                  onChange={(e) => setNewItemCondition(e.target.value as any)}
                  className="border border-slate-300 rounded-lg p-2 text-xs"
                >
                  <option value="good">สภาพดี</option>
                  <option value="needs_repair">ชำรุด / ต้องซ่อม</option>
                </select>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="flex-1 bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-lg text-xs"
                >
                  + เพิ่มรายการ
                </button>
              </div>
            </div>
          </div>

          {/* Footer Submit */}
          <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
            {onDeleteRoom && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`คุณต้องการลบห้องพัก ${room.roomNumber} ใช่หรือไม่? ข้อมูลประวัติและผู้เช่าของห้องนี้อาจจะสูญหาย`)) {
                    onDeleteRoom(room.id);
                    onClose();
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold mr-auto transition-colors"
              >
                ลบห้องพักนี้
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#6366F1] hover:bg-[#688FA3] text-white font-bold rounded-xl shadow-sm"
            >
              บันทึกการแก้ไข
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
