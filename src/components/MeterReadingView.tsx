import React, { useState } from 'react';
import { Room, MeterReading, Property } from '../types/property';
import { MeterReadingForm, MeterReadingFormData } from './MeterReadingForm';
import { Gauge, Droplet, Zap, Calendar, History, CheckCircle2 } from 'lucide-react';

interface MeterReadingViewProps {
  rooms: Room[];
  property: Property;
  readings: MeterReading[];
  onAddReading: (reading: MeterReading) => void;
  onDeleteReading?: (readingId: string) => void;
  selectedRoomNumber?: string;
}

export const MeterReadingView: React.FC<MeterReadingViewProps> = ({
  rooms,
  property,
  readings,
  onAddReading,
  onDeleteReading,
  selectedRoomNumber: initialRoomNumber,
}) => {
  const [selectedRoomNumber, setSelectedRoomNumber] = useState<string>(
    initialRoomNumber || (rooms[0]?.roomNumber ?? '101')
  );

  const [currentMonth, setCurrentMonth] = useState<string>('2026-07');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Find previous meter reading for selected room
  const currentRoom = rooms.find((r) => r.roomNumber === selectedRoomNumber) || rooms[0];
  const previousReading = readings.find((r) => r.roomId === currentRoom?.id);

  const prevWater = previousReading ? previousReading.waterCurrentUnit : 140;
  const prevElectric = previousReading ? previousReading.electricCurrentUnit : 1800;

  const handleSubmitForm = async (
    data: MeterReadingFormData & { waterUsed: number; electricUsed: number; totalUtilityCost: number }
  ) => {
    // Construct new MeterReading object
    const newReading: MeterReading = {
      id: `mr-${data.roomNumber}-${Date.now()}`,
      propertyId: property.id,
      roomId: currentRoom.id,
      monthYear: data.monthYear,
      waterPreviousUnit: data.waterPreviousUnit,
      waterCurrentUnit: data.waterCurrentUnit,
      waterUnitsUsed: data.waterUsed,
      electricPreviousUnit: data.electricPreviousUnit,
      electricCurrentUnit: data.electricCurrentUnit,
      electricUnitsUsed: data.electricUsed,
      recordedBy: 'คุณสมชาย (เจ้าของโครงการ)',
      recordedAt: new Date().toISOString().split('T')[0],
    };

    onAddReading(newReading);
    setSuccessMessage(`บันทึกมิเตอร์ห้อง ${data.roomNumber} ประจำเดือน ${data.monthYear} สำเร็จเรียบร้อยแล้ว!`);

    setTimeout(() => setSuccessMessage(null), 4000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-premium flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Gauge className="w-5 h-5 text-[#6366F1]" />
            <span>ระบบบันทึกมิเตอร์ค่าน้ำ-ไฟประจำเดือน</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            เลือกห้องพักเพื่อป้อนเลขมิเตอร์น้ำและไฟฟ้า คำนวณค่าน้ำ-ไฟอัตโนมัติ
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Room Selector */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600">เลือกห้อง:</label>
            <select
              value={selectedRoomNumber}
              onChange={(e) => setSelectedRoomNumber(e.target.value)}
              className="text-sm font-bold bg-[#F3E3D0]/60 border border-[#D2C4B4] rounded-xl px-3 py-2 text-[#4A3D2C] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            >
              {rooms.map((room) => (
                <option key={room.id} value={room.roomNumber}>
                  ห้อง {room.roomNumber} (ชั้น {room.floor})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Success Notification Alert */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-2 text-xs font-semibold animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Main Grid: Form + History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Meter Reading Form */}
        <div className="lg:col-span-6">
          <MeterReadingForm
            key={`${selectedRoomNumber}-${currentMonth}`}
            roomNumber={selectedRoomNumber}
            monthYear={currentMonth}
            previousWater={prevWater}
            previousElectric={prevElectric}
            rates={{
              waterRatePerUnit: property.utilityRates.waterRatePerUnit,
              electricRatePerUnit: property.utilityRates.electricRatePerUnit,
            }}
            onSubmit={handleSubmitForm}
          />
        </div>

        {/* Right Column: Meter Reading History */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-premium">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <History className="w-4 h-4 text-[#6366F1]" />
                <span>ประวัติการจดมิเตอร์ย้อนหลัง</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                {readings.length} รายการ
              </span>
            </div>

            {readings.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 text-center">ยังไม่มีประวัติการจดมิเตอร์</p>
            ) : (
              <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                {readings.map((reading) => {
                  const waterCost = reading.waterUnitsUsed * property.utilityRates.waterRatePerUnit;
                  const electricCost = reading.electricUnitsUsed * property.utilityRates.electricRatePerUnit;
                  const totalCost = waterCost + electricCost;

                  return (
                    <div
                      key={reading.id}
                      className="p-4 rounded-xl border border-slate-100 bg-slate-50 space-y-2 hover:bg-slate-100/80 transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="font-bold font-mono text-slate-900 text-sm">
                            ห้อง {reading.roomId.replace('room-', '')}
                          </span>
                          <span className="text-[10px] bg-[#00c6ff]/30 text-[#2C4A63] font-semibold px-2 py-0.5 rounded-full">
                            {reading.monthYear}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400 font-mono">{String(reading.recordedAt)}</span>
                          {onDeleteReading && (
                            <button
                              onClick={() => onDeleteReading(reading.id)}
                              className="text-rose-400 hover:text-rose-600 p-1 hover:bg-rose-50 rounded-lg transition-colors"
                              title="ลบรายการจดมิเตอร์นี้"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-200/60">
                        <div className="bg-blue-50/70 p-2 rounded-lg text-blue-900 space-y-0.5">
                          <div className="flex items-center gap-1 font-semibold text-[11px]">
                            <Droplet className="w-3.5 h-3.5 text-blue-600" />
                            <span>น้ำประปา</span>
                          </div>
                          <div className="text-[11px] text-slate-600 font-mono">
                            {reading.waterPreviousUnit} → <strong>{reading.waterCurrentUnit}</strong> ({reading.waterUnitsUsed} ยูนิต)
                          </div>
                        </div>

                        <div className="bg-amber-50/70 p-2 rounded-lg text-amber-900 space-y-0.5">
                          <div className="flex items-center gap-1 font-semibold text-[11px]">
                            <Zap className="w-3.5 h-3.5 text-amber-500" />
                            <span>ไฟฟ้า</span>
                          </div>
                          <div className="text-[11px] text-slate-600 font-mono">
                            {reading.electricPreviousUnit} → <strong>{reading.electricCurrentUnit}</strong> ({reading.electricUnitsUsed} ยูนิต)
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-xs pt-1 font-medium">
                        <span className="text-slate-500">รวมค่าสาธารณูปโภค:</span>
                        <strong className="text-emerald-600 font-mono text-sm">฿{totalCost.toLocaleString()}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
