import React, { useState } from 'react';
import { Lock, ShieldCheck, UserCheck, KeyRound, AlertCircle, LogOut } from 'lucide-react';

interface LoginModalProps {
  onLoginSuccess: (role: 'admin' | 'tenant') => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ onLoginSuccess }) => {
  const [loginMode, setLoginMode] = useState<'pin' | 'password'>('pin');
  const [pin, setPin] = useState('');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'tenant'>('admin');
  const [errorMsg, setErrorMsg] = useState('');

  const handlePinClick = (num: string) => {
    if (pin.length < 6) {
      const newPin = pin + num;
      setPin(newPin);
      setErrorMsg('');
      if (newPin.length === 6) {
        verifyPin(newPin);
      }
    }
  };

  const handlePinDelete = () => {
    setPin(pin.slice(0, -1));
    setErrorMsg('');
  };

  const verifyPin = (enteredPin: string) => {
    if (enteredPin === '123456' || enteredPin === '000000') {
      onLoginSuccess(role);
    } else {
      setErrorMsg('รหัส PIN ไม่ถูกต้อง (ทดลองใช้: 123456)');
      setPin('');
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && (password === 'admin123' || password === '123456')) {
      onLoginSuccess(role);
    } else {
      setErrorMsg('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (ทดลองใช้ admin / admin123)');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-3xl shadow-2xl overflow-hidden border border-[#D2C4B4]/40 animate-in fade-in zoom-in duration-200">
        
        {/* Top Header */}
        <div className="bg-gradient-to-r from-slate-900 via-[#385878] to-slate-900 text-white p-6 text-center relative">
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mx-auto mb-3 text-[#81A6C6]">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight">ระบบจัดการอพาร์ตเมนต์</h2>
          <p className="text-xs text-slate-300 mt-1">กรุณายืนยันตัวตนเพื่อเข้าใช้งานระบบ</p>
        </div>

        <div className="p-6 space-y-6">
          
          {/* Role Switcher */}
          <div className="bg-slate-100 p-1 rounded-2xl flex text-xs font-bold text-slate-600">
            <button
              type="button"
              onClick={() => setRole('admin')}
              className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                role === 'admin'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                  : 'hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4 text-[#81A6C6]" />
              <span>ผู้ดูแลระบบ (Admin)</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('tenant')}
              className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                role === 'tenant'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                  : 'hover:text-slate-900'
              }`}
            >
              <Lock className="w-4 h-4 text-emerald-600" />
              <span>ผู้เช่า (Tenant)</span>
            </button>
          </div>

          {/* Mode Tabs */}
          <div className="flex items-center justify-center gap-4 text-xs font-semibold text-slate-500 border-b border-slate-100 pb-3">
            <button
              type="button"
              onClick={() => {
                setLoginMode('pin');
                setErrorMsg('');
              }}
              className={`pb-1 transition-colors ${
                loginMode === 'pin' ? 'text-[#385878] font-bold border-b-2 border-[#81A6C6]' : 'hover:text-slate-800'
              }`}
            >
              PIN 6 หลัก
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode('password');
                setErrorMsg('');
              }}
              className={`pb-1 transition-colors ${
                loginMode === 'password' ? 'text-[#385878] font-bold border-b-2 border-[#81A6C6]' : 'hover:text-slate-800'
              }`}
            >
              Username / Password
            </button>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* PIN Mode */}
          {loginMode === 'pin' && (
            <div className="space-y-5">
              {/* PIN Indicator */}
              <div className="flex justify-center gap-3 py-2">
                {[0, 1, 2, 3, 4, 5].map((idx) => (
                  <div
                    key={idx}
                    className={`w-4 h-4 rounded-full border-2 transition-all ${
                      pin.length > idx
                        ? 'bg-[#385878] border-[#385878] scale-110 shadow-sm'
                        : 'border-slate-300 bg-slate-50'
                    }`}
                  />
                ))}
              </div>

              {/* Numeric Keypad */}
              <div className="grid grid-cols-3 gap-2.5 max-w-xs mx-auto">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handlePinClick(num)}
                    className="h-12 rounded-2xl bg-slate-50 border border-slate-200 hover:bg-slate-100 active:scale-95 text-slate-800 font-bold text-lg transition-all shadow-sm flex items-center justify-center"
                  >
                    {num}
                  </button>
                ))}
                <div />
                <button
                  type="button"
                  onClick={() => handlePinClick('0')}
                  className="h-12 rounded-2xl bg-slate-50 border border-slate-200 hover:bg-slate-100 active:scale-95 text-slate-800 font-bold text-lg transition-all shadow-sm flex items-center justify-center"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handlePinDelete}
                  className="h-12 rounded-2xl bg-slate-100 border border-slate-200 hover:bg-slate-200 active:scale-95 text-slate-600 font-semibold text-xs transition-all flex items-center justify-center"
                >
                  ลบ
                </button>
              </div>

              <p className="text-[11px] text-center text-slate-400">
                💡 ทดลองใช้ PIN: <strong className="text-slate-700 font-mono">123456</strong>
              </p>
            </div>
          )}

          {/* Password Mode */}
          {loginMode === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ชื่อผู้ใช้งาน (Username)</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800 focus:ring-2 focus:ring-[#81A6C6]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">รหัสผ่าน (Password)</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800 focus:ring-2 focus:ring-[#81A6C6]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#385878] hover:bg-[#2c4660] text-white rounded-xl font-bold shadow-md transition-all active:scale-98 text-xs flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                <span>เข้าสู่ระบบ</span>
              </button>

              <p className="text-[11px] text-center text-slate-400">
                💡 ทดลองใช้: <strong className="text-slate-700 font-mono">admin / admin123</strong>
              </p>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};
