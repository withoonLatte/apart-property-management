import React, { useState } from 'react';
import { ShieldCheck, KeyRound, AlertCircle, Eye, EyeOff, UserCheck, Lock } from 'lucide-react';

interface LoginModalProps {
  ceoPassword?: string;
  adminPassword?: string;
  onLoginSuccess: (role: 'ceo' | 'admin') => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  ceoPassword = '123456',
  adminPassword = '636360',
  onLoginSuccess,
}) => {
  const [selectedRole, setSelectedRole] = useState<'ceo' | 'admin'>('ceo');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredPassword = password.trim();

    if (enteredPassword === ceoPassword) {
      onLoginSuccess('ceo');
    } else if (enteredPassword === adminPassword) {
      onLoginSuccess('admin');
    } else {
      setErrorMsg('รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#1A2530] max-w-md w-full rounded-3xl shadow-2xl overflow-hidden border border-slate-700/60 animate-in fade-in zoom-in duration-200">
        
        {/* Top Header */}
        <div className="bg-gradient-to-r from-[#203247] via-[#4338CA] to-[#203247] text-white p-6 text-center relative border-b border-slate-700/40">
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mx-auto mb-3 text-[#6366F1] shadow-inner animate-pulse">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-white">ระบบจัดการอพาร์ตเมนต์</h2>
          <p className="text-xs text-slate-300 mt-1">เข้าสู่ระบบด้วยสิทธิ์ผู้ใช้งานเพื่อดำเนินการต่อ</p>
        </div>

        <div className="p-6 space-y-6">
          {errorMsg && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Role Selection Switcher */}
          <div className="space-y-2">
            <label className="block text-slate-400 font-semibold text-xs tracking-wider uppercase mb-1">
              ระดับผู้ใช้งาน
            </label>
            <div className="bg-slate-900/60 p-1.5 rounded-2xl flex border border-slate-800 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('ceo');
                  setErrorMsg('');
                }}
                className={`flex-1 py-3 rounded-xl transition-all duration-300 flex flex-col items-center gap-1 cursor-pointer ${
                  selectedRole === 'ceo'
                    ? 'bg-gradient-to-r from-[#a855f7] to-[#00c6ff] text-white font-bold shadow-md shadow-slate-950/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>CEO (ผู้บริหาร)</span>
                </div>
                <span className="text-[9px] opacity-75 font-normal">จัดการข้อมูลทั้งหมด</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('admin');
                  setErrorMsg('');
                }}
                className={`flex-1 py-3 rounded-xl transition-all duration-300 flex flex-col items-center gap-1 cursor-pointer ${
                  selectedRole === 'admin'
                    ? 'bg-gradient-to-r from-[#a855f7] to-[#00c6ff] text-white font-bold shadow-md shadow-slate-950/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Admin (ผู้ดูแล)</span>
                </div>
                <span className="text-[9px] opacity-75 font-normal">เข้าได้หมดยกเว้นบัญชี</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block font-semibold text-slate-300 mb-1.5 text-xs">
                รหัสผ่านสำหรับเข้าสู่ระบบ (PIN / Password)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder={selectedRole === 'ceo' ? 'กรอกรหัสผ่าน CEO (6 หลัก)' : 'กรอกรหัสผ่าน Admin (6 หลัก)'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value.replace(/\s/g, ''));
                    setErrorMsg('');
                  }}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl py-3 pl-10 pr-10 text-white font-bold font-mono tracking-widest focus:ring-2 focus:ring-[#6366F1] focus:border-transparent focus:outline-none transition-all placeholder-slate-500 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-[#a855f7] via-[#6366F1] to-[#00c6ff] hover:brightness-110 active:scale-98 text-white rounded-xl font-bold shadow-lg transition-all text-xs flex items-center justify-center gap-2 mt-4 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>เข้าสู่ระบบอย่างปลอดภัย</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
