import React, { useState } from 'react';
import {
  mockCurrentUser,
  mockProperty,
  mockRooms,
  mockTenants,
  mockContracts,
  mockMeterReadings,
  mockInvoices,
  mockMaintenanceTickets,
} from './data/mockData';

import { Navbar } from './components/Navbar';
import { Sidebar, TabType } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { RoomBoard } from './components/RoomBoard';
import { MeterReadingView } from './components/MeterReadingView';
import { InvoiceView } from './components/InvoiceView';
import { TicketBoard } from './components/TicketBoard';
import { TenantList } from './components/TenantList';
import { SettingsModal } from './components/SettingsModal';

import { LoginModal } from './components/LoginModal';
import { Property, Room, Tenant, MeterReading, Invoice, MaintenanceTicket } from './types/property';
import { X, FilePlus, LogOut, ShieldCheck, UserCheck } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<'admin' | 'tenant'>('admin');

  // Mobile menu drawer state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Property & Admin Profile state
  const [currentUser, setCurrentUser] = useState(mockCurrentUser);
  const [property, setProperty] = useState<Property>(mockProperty);

  // State Stores initialized with mock data
  const [rooms, setRooms] = useState<Room[]>(mockRooms);
  const [tenants, setTenants] = useState<Tenant[]>(mockTenants);
  const [contracts] = useState(mockContracts);

  const handleUpdateRoom = (updatedRoom: Room) => {
    setRooms((prev) => prev.map((r) => (r.id === updatedRoom.id ? updatedRoom : r)));
  };

  const handleAddTenant = (newTenant: Tenant) => {
    setTenants((prev) => [newTenant, ...prev]);
  };

  const handleUpdateTenant = (updatedTenant: Tenant) => {
    setTenants((prev) => prev.map((t) => (t.id === updatedTenant.id ? updatedTenant : t)));
  };

  const handleDeleteTenant = (tenantId: string) => {
    setTenants((prev) => prev.filter((t) => t.id !== tenantId));
  };

  const handleDeleteReading = (readingId: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== readingId));
  };
  const [readings, setReadings] = useState<MeterReading[]>(mockMeterReadings);
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
  const [tickets, setTickets] = useState<MaintenanceTicket[]>(mockMaintenanceTickets);

  const [meterFormRoom, setMeterFormRoom] = useState<string | undefined>(undefined);
  const [showCreateInvoiceModal, setShowCreateInvoiceModal] = useState(false);

  // New Invoice form state
  const [invRoomId, setInvRoomId] = useState('101');
  const [invMonth, setInvMonth] = useState('2026-07');
  const [invRent, setInvRent] = useState(5500);

  const handleAddReading = (newReading: MeterReading) => {
    setReadings((prev) => [newReading, ...prev]);
  };

  const handleMarkPaid = (invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: 'paid',
              paymentDetails: {
                paidAt: new Date().toISOString().split('T')[0],
                paidAmount: inv.totalAmount,
                paymentMethod: 'promptpay',
              },
            }
          : inv
      )
    );
  };

  const handleAddTicket = (newTicket: MaintenanceTicket) => {
    setTickets((prev) => [newTicket, ...prev]);
  };

  const handleUpdateTicketStatus = (ticketId: string, status: MaintenanceTicket['status']) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status } : t))
    );
  };

  const handleOpenMeterForRoom = (roomNumber: string) => {
    setMeterFormRoom(roomNumber);
    setActiveTab('meters');
  };

  const handleCreateNewInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const newInv: Invoice = {
      id: `inv-${Date.now()}`,
      propertyId: property.id,
      roomId: `room-${invRoomId}`,
      tenantId: 'tnt-001',
      invoiceNumber: `INV-${invMonth.replace('-', '')}-${invRoomId}`,
      monthYear: invMonth,
      dueDate: `${invMonth}-05`,
      rentAmount: invRent,
      waterAmount: 216,
      electricAmount: 1280,
      additionalItems: [],
      totalAmount: invRent + 216 + 1280,
      status: 'unpaid',
      createdAt: new Date().toISOString().split('T')[0],
    };

    setInvoices((prev) => [newInv, ...prev]);
    setShowCreateInvoiceModal(false);
    setActiveTab('invoices');
  };

  const unpaidCount = invoices.filter((i) => i.status === 'unpaid' || i.status === 'overdue').length;
  const openTicketsCount = tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length;

  return (
    <div className="min-h-screen bg-[#F7FAFC] text-slate-800 font-sans flex flex-col">
      
      {/* Top Navbar */}
      <Navbar
        property={property}
        user={currentUser}
        onOpenMeterModal={() => setActiveTab('meters')}
        onOpenCreateInvoice={() => setShowCreateInvoiceModal(true)}
        activeTab={activeTab}
        onToggleMobileMenu={() => setMobileMenuOpen(true)}
      />

      {/* Main Layout Container */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            if (tab !== 'meters') setMeterFormRoom(undefined);
          }}
          unpaidCount={unpaidCount}
          openTicketsCount={openTicketsCount}
          mobileMenuOpen={mobileMenuOpen}
          onCloseMobileMenu={() => setMobileMenuOpen(false)}
          onOpenSettings={() => setShowSettingsModal(true)}
          property={property}
        />

        {/* Content Area with Bottom Bar Spacing for Mobile */}
        <main className="flex-1 p-3 sm:p-6 pb-20 md:pb-6 overflow-y-auto w-full">
          {activeTab === 'dashboard' && (
            <DashboardView
              rooms={rooms}
              invoices={invoices}
              tickets={tickets}
              adminName={currentUser.displayName}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenMeterModal={() => setActiveTab('meters')}
              onOpenCreateInvoice={() => setShowCreateInvoiceModal(true)}
            />
          )}

          {activeTab === 'rooms' && (
            <RoomBoard
              rooms={rooms}
              tenants={tenants}
              onOpenMeterFormForRoom={handleOpenMeterForRoom}
              onUpdateRoom={handleUpdateRoom}
            />
          )}

          {activeTab === 'meters' && (
            <MeterReadingView
              rooms={rooms}
              property={property}
              readings={readings}
              onAddReading={handleAddReading}
              onDeleteReading={handleDeleteReading}
              selectedRoomNumber={meterFormRoom}
            />
          )}

          {activeTab === 'invoices' && (
            <InvoiceView
              invoices={invoices}
              property={property}
              tenants={tenants}
              onMarkPaid={handleMarkPaid}
              onOpenCreateInvoice={() => setShowCreateInvoiceModal(true)}
            />
          )}

          {activeTab === 'tickets' && (
            <TicketBoard
              tickets={tickets}
              onAddTicket={handleAddTicket}
              onUpdateTicketStatus={handleUpdateTicketStatus}
            />
          )}

          {activeTab === 'tenants' && (
            <TenantList
              tenants={tenants}
              contracts={contracts}
              rooms={rooms}
              onAddTenant={handleAddTenant}
              onUpdateTenant={handleUpdateTenant}
              onDeleteTenant={handleDeleteTenant}
            />
          )}
        </main>
      </div>

      {/* Property Settings Modal */}
      {showSettingsModal && (
        <SettingsModal
          property={property}
          adminName={currentUser.displayName}
          onSave={(updatedProperty, newAdminName) => {
            setProperty(updatedProperty);
            setCurrentUser((prev) => ({ ...prev, displayName: newAdminName }));
          }}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {/* Create Invoice Quick Modal */}
      {showCreateInvoiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <FilePlus className="w-5 h-5 text-[#81A6C6]" />
                <h3 className="text-lg font-bold">ออกใบแจ้งหนี้ใหม่</h3>
              </div>
              <button
                onClick={() => setShowCreateInvoiceModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewInvoice} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">เลือกห้องพัก</label>
                <select
                  value={invRoomId}
                  onChange={(e) => {
                    setInvRoomId(e.target.value);
                    const room = rooms.find((r) => r.roomNumber === e.target.value);
                    if (room) setInvRent(room.baseRentPrice);
                  }}
                  className="w-full border border-slate-300 rounded-lg p-2.5 font-bold font-mono text-slate-800 focus:ring-2 focus:ring-[#81A6C6]"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.roomNumber}>
                      ห้อง {r.roomNumber} (฿{r.baseRentPrice.toLocaleString()}/เดือน)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">รอบเดือนประจำบิล</label>
                <input
                  type="month"
                  value={invMonth}
                  onChange={(e) => setInvMonth(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 font-mono text-slate-800 focus:ring-2 focus:ring-[#81A6C6]"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">ค่าเช่าห้องพัก (บาท)</label>
                <input
                  type="number"
                  value={invRent}
                  onChange={(e) => setInvRent(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2.5 font-mono font-bold text-slate-900 text-base sm:text-xs"
                />
              </div>

              <div className="bg-[#F3E3D0]/60 p-3 rounded-xl border border-[#D2C4B4]/60 space-y-1 text-[11px] text-slate-600">
                <div className="flex justify-between">
                  <span>ค่าน้ำประปา (ประมาณการ):</span>
                  <strong className="font-mono">฿216</strong>
                </div>
                <div className="flex justify-between">
                  <span>ค่าไฟฟ้า (ประมาณการ):</span>
                  <strong className="font-mono">฿1,280</strong>
                </div>
                <div className="flex justify-between">
                  <span>ค่าส่วนกลาง:</span>
                  <strong className="text-emerald-700 font-medium">รวมในค่าเช่าแล้ว</strong>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateInvoiceModal(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-[#81A6C6] hover:bg-[#688FA3] rounded-xl shadow-sm"
                >
                  สร้างใบแจ้งหนี้
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Login Security Modal Overlay */}
      {!isLoggedIn && (
        <LoginModal
          onLoginSuccess={(role) => {
            setUserRole(role);
            setIsLoggedIn(true);
          }}
        />
      )}

    </div>
  );
}
