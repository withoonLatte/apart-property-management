import React from 'react';
import { LayoutDashboard, Home, Gauge, FileText, Wrench, Users, Settings, X, BookOpen, LogOut } from 'lucide-react';
import { Property } from '../types/property';

export type TabType = 'dashboard' | 'rooms' | 'meters' | 'invoices' | 'tickets' | 'tenants' | 'accounting';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  unpaidCount: number;
  openTicketsCount: number;
  mobileMenuOpen: boolean;
  onCloseMobileMenu: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
  property: Property;
  userRole: 'ceo' | 'admin';
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  unpaidCount,
  openTicketsCount,
  mobileMenuOpen,
  onCloseMobileMenu,
  onOpenSettings,
  onLogout,
  property,
  userRole,
}) => {
  const menuItems = [
    { id: 'dashboard' as TabType, label: 'ภาพรวมระบบ', icon: LayoutDashboard },
    { id: 'rooms' as TabType, label: 'ผังห้องพัก & สถานะ', icon: Home },
    { id: 'meters' as TabType, label: 'จดมิเตอร์น้ำ-ไฟ', icon: Gauge },
    {
      id: 'invoices' as TabType,
      label: 'ใบแจ้งหนี้ & ชำระเงิน',
      icon: FileText,
      badge: unpaidCount > 0 ? unpaidCount : null,
      badgeColor: 'bg-amber-500 text-white',
    },
    {
      id: 'tickets' as TabType,
      label: 'รายการแจ้งซ่อม',
      icon: Wrench,
      badge: openTicketsCount > 0 ? openTicketsCount : null,
      badgeColor: 'bg-rose-500 text-white',
    },
    { id: 'tenants' as TabType, label: 'ผู้เช่า & สัญญาเช่า', icon: Users },
    ...(userRole === 'ceo' ? [{ id: 'accounting' as TabType, label: 'บัญชีรายรับ-จ่าย', icon: BookOpen }] : []),
  ];

  const bottomNavItems = [
    { id: 'dashboard' as TabType, label: 'ภาพรวม', icon: LayoutDashboard },
    { id: 'rooms' as TabType, label: 'ผังห้อง', icon: Home },
    { id: 'meters' as TabType, label: 'มิเตอร์', icon: Gauge },
    { id: 'invoices' as TabType, label: 'บิลค่าเช่า', icon: FileText, badge: unpaidCount },
    ...(userRole === 'ceo' ? [{ id: 'accounting' as TabType, label: 'บัญชี', icon: BookOpen }] : []),
  ];

  const SidebarContent = (
    <div className="flex flex-col justify-between h-full p-4">
      <div className="space-y-1.5">
        <div className="flex justify-between items-center px-3 py-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            เมนูหลัก
          </span>
          <button
            onClick={onCloseMobileMenu}
            className="md:hidden p-1 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                onCloseMobileMenu();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-3 md:py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-[#6366F1]/15 to-[#00c6ff]/20 text-[#4338CA] font-semibold border border-[#6366F1]/30 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-[#6366F1]' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.badgeColor}`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Property Utility Rates Summary */}
      <div className="space-y-3 pt-4 border-t border-[#D2C4B4]/40">
        <div className="bg-[#F3E3D0]/60 p-3.5 rounded-xl border border-[#D2C4B4]/60 text-xs">
          <div className="font-semibold text-[#4A3D2C] mb-2 flex items-center justify-between">
            <span>อัตราค่าน้ำ-ไฟ ปัจจุบัน</span>
            <span className="text-[10px] bg-[#D2C4B4]/50 px-1.5 py-0.5 rounded text-[#382C1E]">
              คงที่
            </span>
          </div>
          <div className="space-y-1 text-slate-600">
            <div className="flex justify-between">
              <span>ค่าน้ำประปา:</span>
              <strong className="text-slate-800 font-mono">{property.utilityRates.waterRatePerUnit} ฿/ยูนิต</strong>
            </div>
            <div className="flex justify-between">
              <span>ค่าไฟฟ้า:</span>
              <strong className="text-slate-800 font-mono">{property.utilityRates.electricRatePerUnit} ฿/ยูนิต</strong>
            </div>
            <div className="flex justify-between">
              <span>ค่าส่วนกลาง:</span>
              <strong className="text-emerald-700 font-medium">รวมในค่าเช่าแล้ว</strong>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            onOpenSettings();
            onCloseMobileMenu();
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-[#4338CA] bg-[#6366F1]/15 hover:bg-[#6366F1]/25 border border-[#6366F1]/30 rounded-xl transition-all active:scale-95 shadow-sm"
        >
          <Settings className="w-4 h-4 text-[#6366F1]" />
          <span>ตั้งค่าโครงการ</span>
        </button>

        <button
          onClick={() => {
            onLogout();
            onCloseMobileMenu();
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-all active:scale-95 shadow-sm"
        >
          <LogOut className="w-4 h-4 text-rose-500" />
          <span>ออกจากระบบ</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 bg-white border-r border-[#D2C4B4]/40 flex-shrink-0 min-h-[calc(100vh-4rem)]">
        {SidebarContent}
      </aside>

      {/* Mobile Slide-over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobileMenu}
          />
          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl z-10 flex flex-col animate-in slide-in-from-left duration-200">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D2C4B4]/50 shadow-lg px-2 py-1.5 flex justify-around items-center">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center w-14 py-1 rounded-xl text-center relative transition-all ${
                isActive ? 'text-[#6366F1] font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'scale-110 text-[#6366F1]' : 'text-slate-400'}`} />
              <span className="text-[10px] mt-0.5 leading-tight">{item.label}</span>

              {item.badge && item.badge > 0 ? (
                <span className="absolute top-0 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              ) : null}
            </button>
          );
        })}
      </nav>
    </>
  );
};
