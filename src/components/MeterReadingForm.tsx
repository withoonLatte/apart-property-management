import React, { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Droplet, Zap, Calculator, Save, AlertCircle } from 'lucide-react';

export interface MeterReadingFormData {
  roomId: string;
  roomNumber: string;
  monthYear: string;
  waterPreviousUnit: number;
  waterCurrentUnit: number;
  electricPreviousUnit: number;
  electricCurrentUnit: number;
}

interface UtilityRates {
  waterRatePerUnit: number;
  electricRatePerUnit: number;
}

interface MeterReadingFormProps {
  roomNumber: string;
  monthYear: string;
  previousWater: number;
  previousElectric: number;
  rates: UtilityRates;
  onSubmit: (data: MeterReadingFormData & { waterUsed: number; electricUsed: number; totalUtilityCost: number }) => Promise<void>;
}

export const MeterReadingForm: React.FC<MeterReadingFormProps> = ({
  roomNumber,
  monthYear,
  previousWater,
  previousElectric,
  rates,
  onSubmit,
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<MeterReadingFormData>({
    defaultValues: {
      roomId: roomNumber,
      roomNumber,
      monthYear,
      waterPreviousUnit: previousWater,
      waterCurrentUnit: previousWater,
      electricPreviousUnit: previousElectric,
      electricCurrentUnit: previousElectric,
    },
  });

  const waterCurrent = useWatch({ control, name: 'waterCurrentUnit' });
  const electricCurrent = useWatch({ control, name: 'electricCurrentUnit' });

  const calculations = useMemo(() => {
    const wCurrent = Number(waterCurrent) || previousWater;
    const eCurrent = Number(electricCurrent) || previousElectric;

    const waterUsed = Math.max(0, wCurrent - previousWater);
    const electricUsed = Math.max(0, eCurrent - previousElectric);

    const waterCost = waterUsed * rates.waterRatePerUnit;
    const electricCost = electricUsed * rates.electricRatePerUnit;
    const totalUtilityCost = waterCost + electricCost;

    const isWaterValid = wCurrent >= previousWater;
    const isElectricValid = eCurrent >= previousElectric;

    return {
      waterUsed,
      electricUsed,
      waterCost,
      electricCost,
      totalUtilityCost,
      isWaterValid,
      isElectricValid,
    };
  }, [waterCurrent, electricCurrent, previousWater, previousElectric, rates]);

  const handleFormSubmit = async (data: MeterReadingFormData) => {
    await onSubmit({
      ...data,
      waterUsed: calculations.waterUsed,
      electricUsed: calculations.electricUsed,
      totalUtilityCost: calculations.totalUtilityCost,
    });
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden font-sans">
      <div className="bg-slate-900 text-white p-4 sm:p-5 flex justify-between items-center">
        <div>
          <span className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-semibold">จดมิเตอร์ประจำเดือน</span>
          <h2 className="text-xl sm:text-2xl font-bold text-white font-mono">ห้อง {roomNumber}</h2>
        </div>
        <div className="bg-slate-800 px-3 py-1 rounded-full text-xs text-slate-300 font-medium font-mono">
          {monthYear}
        </div>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="p-4 sm:p-5 space-y-5 sm:space-y-6">
        <div className="space-y-3 bg-blue-50/50 p-3.5 sm:p-4 rounded-xl border border-blue-100">
          <div className="flex items-center justify-between text-blue-900">
            <div className="flex items-center gap-2 font-semibold text-xs sm:text-sm">
              <Droplet className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 fill-blue-600/20" />
              <span>มิเตอร์น้ำประปา</span>
            </div>
            <span className="text-[11px] sm:text-xs text-blue-700 bg-blue-100 px-2 py-0.5 rounded font-mono">
              {rates.waterRatePerUnit} ฿/ยูนิต
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <div>
              <label className="block text-[11px] sm:text-xs font-medium text-slate-500 mb-1">เลขครั้งก่อน</label>
              <input
                type="number"
                disabled
                value={previousWater}
                className="w-full bg-slate-100 text-slate-600 border border-slate-200 rounded-lg p-2.5 text-center font-mono font-bold text-base sm:text-lg cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-[11px] sm:text-xs font-medium text-slate-700 mb-1">เลขครั้งนี้</label>
              <input
                type="number"
                step="1"
                {...register('waterCurrentUnit', {
                  required: 'กรุณากรอกเลขมิเตอร์น้ำ',
                  min: { value: previousWater, message: 'เลขครั้งนี้ต้องไม่น้อยกว่าครั้งก่อน' },
                  valueAsNumber: true,
                })}
                className={`w-full border rounded-lg p-2.5 text-center font-mono font-bold text-base sm:text-lg focus:outline-none focus:ring-2 ${
                  errors.waterCurrentUnit || !calculations.isWaterValid
                    ? 'border-red-400 focus:ring-red-200 bg-red-50/30'
                    : 'border-blue-300 focus:ring-blue-200 bg-white'
                }`}
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-2 text-xs sm:text-sm border-t border-blue-100/80 text-blue-950">
            <span>ใช้ไป: <strong className="font-mono text-sm sm:text-base text-blue-700">{calculations.waterUsed}</strong> ยูนิต</span>
            <span>คิดเป็นเงิน: <strong className="font-mono text-sm sm:text-base">{calculations.waterCost.toLocaleString()}</strong> บาท</span>
          </div>

          {errors.waterCurrentUnit && (
            <p className="text-[11px] text-red-500 flex items-center gap-1 mt-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.waterCurrentUnit.message}
            </p>
          )}
        </div>

        <div className="space-y-3 bg-amber-50/50 p-3.5 sm:p-4 rounded-xl border border-amber-100">
          <div className="flex items-center justify-between text-amber-900">
            <div className="flex items-center gap-2 font-semibold text-xs sm:text-sm">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 fill-amber-500/20" />
              <span>มิเตอร์ไฟฟ้า</span>
            </div>
            <span className="text-[11px] sm:text-xs text-amber-700 bg-amber-100 px-2 py-0.5 rounded font-mono">
              {rates.electricRatePerUnit} ฿/ยูนิต
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <div>
              <label className="block text-[11px] sm:text-xs font-medium text-slate-500 mb-1">เลขครั้งก่อน</label>
              <input
                type="number"
                disabled
                value={previousElectric}
                className="w-full bg-slate-100 text-slate-600 border border-slate-200 rounded-lg p-2.5 text-center font-mono font-bold text-base sm:text-lg cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-[11px] sm:text-xs font-medium text-slate-700 mb-1">เลขครั้งนี้</label>
              <input
                type="number"
                step="1"
                {...register('electricCurrentUnit', {
                  required: 'กรุณากรอกเลขมิเตอร์ไฟ',
                  min: { value: previousElectric, message: 'เลขครั้งนี้ต้องไม่น้อยกว่าครั้งก่อน' },
                  valueAsNumber: true,
                })}
                className={`w-full border rounded-lg p-2.5 text-center font-mono font-bold text-base sm:text-lg focus:outline-none focus:ring-2 ${
                  errors.electricCurrentUnit || !calculations.isElectricValid
                    ? 'border-red-400 focus:ring-red-200 bg-red-50/30'
                    : 'border-amber-300 focus:ring-amber-200 bg-white'
                }`}
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-2 text-xs sm:text-sm border-t border-amber-100/80 text-amber-950">
            <span>ใช้ไป: <strong className="font-mono text-sm sm:text-base text-amber-700">{calculations.electricUsed}</strong> ยูนิต</span>
            <span>คิดเป็นเงิน: <strong className="font-mono text-sm sm:text-base">{calculations.electricCost.toLocaleString()}</strong> บาท</span>
          </div>

          {errors.electricCurrentUnit && (
            <p className="text-[11px] text-red-500 flex items-center gap-1 mt-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.electricCurrentUnit.message}
            </p>
          )}
        </div>

        <div className="bg-slate-900 text-white p-3.5 sm:p-4 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
            <span className="text-xs sm:text-sm font-medium">รวมค่าน้ำ + ค่าไฟ</span>
          </div>
          <div className="text-right">
            <span className="text-xl sm:text-2xl font-mono font-bold text-emerald-400">
              ฿{calculations.totalUtilityCost.toLocaleString()}
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !calculations.isWaterValid || !calculations.isElectricValid}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold py-3 sm:py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99] text-sm"
        >
          <Save className="w-4 h-4 sm:w-5 sm:h-5" />
          <span>{isSubmitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูลมิเตอร์'}</span>
        </button>
      </form>
    </div>
  );
};
