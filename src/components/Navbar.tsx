import React from 'react';
import { Building2, Search, Bell, Plus, User, ShieldCheck, ChevronDown, Menu } from 'lucide-react';
import { Property, UserProfile } from '../types/property';
import { isFirebaseConfigured } from '../firebase';
import logoImage from '../assets/logo.png';

interface NavbarProps {
  property: Property;
  user: UserProfile;
  onOpenMeterModal: () => void;
  onOpenCreateInvoice: () => void;
  activeTab: string;
  onToggleMobileMenu: () => void;
  firebaseError: string | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  property,
  user,
  onOpenMeterModal,
  onOpenCreateInvoice,
  onToggleMobileMenu,
  firebaseError,
}) => {
  return (
    <header className="bg-white border-b border-[#D2C4B4]/40 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Left: Mobile Menu Toggle & Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleMobileMenu}
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              <Menu className="w-5 h-5 text-[#4B7196]" />
            </button>
 
            <div className="flex items-center gap-2.5">
              {property.logoUrl || logoImage ? (
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-slate-200 bg-white overflow-hidden flex items-center justify-center shadow-sm">
                  <img src={property.logoUrl || logoImage} alt="logo" className="w-full h-full object-contain" />
                </div>
              ) : (
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#648BAF] to-[#00c6ff] text-white flex items-center justify-center shadow-md shadow-[#6366F1]/20 font-bold text-lg sm:text-xl">
                  <Building2 className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-slate-800 text-base sm:text-lg tracking-tight">Apart</span>
                  <span className="text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-[#F3E3D0] text-[#5E4834]">
                    Pro
                  </span>
                  
                  {/* Database Sync Status Indicator */}
                  <span className={`text-[8px] sm:text-[9px] font-semibold px-1.5 py-0.5 rounded-full flex items-center gap-1 leading-none ${
                    firebaseError
                      ? 'bg-rose-50 text-rose-700 border border-rose-200/60'
                      : isFirebaseConfigured 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' 
                      : 'bg-amber-50 text-amber-700 border border-amber-200/60'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      firebaseError 
                        ? 'bg-rose-500' 
                        : isFirebaseConfigured 
                        ? 'bg-emerald-500 animate-pulse' 
                        : 'bg-amber-500'
                    }`}></span>
                    <span>
                      {firebaseError 
                        ? 'Cloud (Rules Error)' 
                        : isFirebaseConfigured 
                        ? 'Cloud' 
                        : 'Local'}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px] sm:text-xs text-slate-500 font-medium truncate max-w-[140px] sm:max-w-xs">
                  <span className="truncate">{property.name}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400 flex-shrink-0" />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Search (Medium+ screens) */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="ค้นหาห้องพัก, ชื่อผู้เช่า, เลขใบแจ้งหนี้..."
                className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-[#D2C4B4]/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:bg-white transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Action Buttons & Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onOpenMeterModal}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#688FA3] active:scale-95 rounded-xl shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline">จดมิเตอร์</span>
              <span className="xs:hidden">มิเตอร์</span>
            </button>

            <button
              onClick={onOpenCreateInvoice}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#4A3D2C] bg-[#F3E3D0] hover:bg-[#E8D2B9] active:scale-95 border border-[#D2C4B4]/60 rounded-xl transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>ออกบิล</span>
            </button>

            {/* Notification Bell */}
            <button className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors relative">
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white"></span>
            </button>

            {/* User Avatar */}
            <div className="flex items-center gap-2 pl-1 sm:pl-2 border-l border-slate-200">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#00c6ff]/40 border border-[#6366F1]/30 flex items-center justify-center text-[#4338CA] font-bold text-xs sm:text-sm">
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="hidden lg:block text-left text-xs">
                <p className="font-semibold text-slate-800 leading-tight">{user.displayName}</p>
                <span className="text-[10px] text-emerald-600 flex items-center gap-0.5 font-medium">
                  <ShieldCheck className="w-3 h-3" /> เจ้าของโครงการ
                </span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
