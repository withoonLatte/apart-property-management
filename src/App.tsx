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
  mockTransactions,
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
import { AccountingView } from './components/AccountingView';

import { LoginModal } from './components/LoginModal';
import { Property, Room, Tenant, MeterReading, Invoice, MaintenanceTicket, Contract, UserProfile, Transaction, InvoiceLineItem } from './types/property';
import { X, FilePlus, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { isFirebaseConfigured } from './firebase';
import { 
  initFirestoreData, 
  saveDocToFirestore, 
  deleteDocFromFirestore,
  fetchCollection,
  fetchDocFromFirestore
} from './services/firebaseService';

const getLocalStorage = <T,>(key: string, fallback: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (error) {
    return fallback;
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(() => getLocalStorage('isLoggedIn', false));
  const [userRole, setUserRole] = useState<'ceo' | 'admin'>(() => getLocalStorage('userRole', 'ceo'));



  // Mobile menu drawer state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Property & Admin Profile state
  const [currentUser, setCurrentUser] = useState<UserProfile>(mockCurrentUser);
  const [property, setProperty] = useState<Property>(mockProperty);

  // State Stores initialized with mock data
  const [rooms, setRooms] = useState<Room[]>(mockRooms);
  const [tenants, setTenants] = useState<Tenant[]>(mockTenants);
  const [contracts, setContracts] = useState<Contract[]>(mockContracts);

  const [isLoadingFromFirebase, setIsLoadingFromFirebase] = useState(isFirebaseConfigured);

  // Firestore Sync Helper Methods
  const dbSave = async (collection: string, docId: string, data: any) => {
    if (isFirebaseConfigured) {
      await saveDocToFirestore(collection, docId, data);
    }
  };

  const dbDelete = (collection: string, docId: string) => {
    if (isFirebaseConfigured) {
      deleteDocFromFirestore(collection, docId);
    }
  };

  const [firebaseError, setFirebaseError] = useState<string | null>(null);

  // Firebase Load Hook
  React.useEffect(() => {
    const loadFirebaseData = async () => {
      if (!isFirebaseConfigured) return;
      try {
        console.log("Connecting to Firebase Firestore...");
        await initFirestoreData({
          currentUser: currentUser,
          property: property,
          rooms: mockRooms,
          tenants: mockTenants,
          contracts: mockContracts,
          readings: mockMeterReadings,
          invoices: mockInvoices,
          tickets: mockMaintenanceTickets,
          transactions: mockTransactions,
        });

        const dbAdmin = await fetchDocFromFirestore('adminProfile', 'admin-001');
        if (dbAdmin) {
          setCurrentUser(dbAdmin as unknown as UserProfile);
        } else {
          dbSave('adminProfile', 'admin-001', currentUser);
        }

        const dbProperty = await fetchDocFromFirestore('properties', 'prop-001');
        if (dbProperty) {
          setProperty(dbProperty as Property);
        } else {
          dbSave('properties', 'prop-001', property);
        }

        const dbRooms = await fetchCollection('rooms');
        if (dbRooms.length > 0) {
          setRooms(dbRooms as Room[]);
        } else {
          rooms.forEach((r) => dbSave('rooms', r.id, r));
        }

        const dbTenants = await fetchCollection('tenants');
        if (dbTenants.length > 0) {
          setTenants(dbTenants as Tenant[]);
        } else {
          tenants.forEach((t) => dbSave('tenants', t.id, t));
        }

        const dbContracts = await fetchCollection('contracts');
        if (dbContracts.length > 0) {
          setContracts(dbContracts as Contract[]);
        } else {
          contracts.forEach((c) => dbSave('contracts', c.id, c));
        }

        const dbReadings = await fetchCollection('readings');
        if (dbReadings.length > 0) {
          setReadings(dbReadings as MeterReading[]);
        } else {
          readings.forEach((rd) => dbSave('readings', rd.id, rd));
        }

        const dbInvoices = await fetchCollection('invoices');
        if (dbInvoices.length > 0) {
          setInvoices(dbInvoices as Invoice[]);
        } else {
          invoices.forEach((inv) => dbSave('invoices', inv.id, inv));
        }

        const dbTickets = await fetchCollection('tickets');
        if (dbTickets.length > 0) {
          setTickets(dbTickets as MaintenanceTicket[]);
        } else {
          tickets.forEach((tk) => dbSave('tickets', tk.id, tk));
        }

        const dbTransactions = await fetchCollection('transactions');
        if (dbTransactions.length > 0) {
          setTransactions(dbTransactions as Transaction[]);
        } else {
          transactions.forEach((tx) => dbSave('transactions', tx.id, tx));
        }

        console.log("Firebase sync completed successfully.");
      } catch (err: any) {
        console.error("Firebase sync error:", err);
        setFirebaseError(err?.message || String(err));
      } finally {
        setIsLoadingFromFirebase(false);
      }
    };
    loadFirebaseData();
  }, []);

  React.useEffect(() => {
    localStorage.setItem('isLoggedIn', JSON.stringify(isLoggedIn));
  }, [isLoggedIn]);

  React.useEffect(() => {
    localStorage.setItem('userRole', JSON.stringify(userRole));
  }, [userRole]);

  React.useEffect(() => {
    if (activeTab === 'accounting' && userRole !== 'ceo') {
      setActiveTab('dashboard');
    }
  }, [activeTab, userRole]);



  const handleUpdateContract = (updated: Contract) => {
    setContracts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    dbSave('contracts', updated.id, updated);
  };

  const handleUpdateRoom = (updatedRoom: Room) => {
    setRooms((prev) => prev.map((r) => (r.id === updatedRoom.id ? updatedRoom : r)));
    dbSave('rooms', updatedRoom.id, updatedRoom);
  };

  const handleAddRoom = (newRoom: Room) => {
    setRooms((prev) => [...prev, newRoom]);
    dbSave('rooms', newRoom.id, newRoom);
  };

  const handleDeleteRoom = (roomId: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== roomId));
    dbDelete('rooms', roomId);
  };

  const handleAddTenant = (newTenant: Tenant) => {
    setTenants((prev) => [newTenant, ...prev]);
    dbSave('tenants', newTenant.id, newTenant);
  };

  const handleUpdateTenant = (updatedTenant: Tenant) => {
    setTenants((prev) => prev.map((t) => (t.id === updatedTenant.id ? updatedTenant : t)));
    dbSave('tenants', updatedTenant.id, updatedTenant);
  };

  const handleDeleteTenant = (tenantId: string) => {
    setTenants((prev) => prev.filter((t) => t.id !== tenantId));
    dbDelete('tenants', tenantId);
  };

  const handleDeleteReading = (readingId: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== readingId));
    dbDelete('readings', readingId);
  };

  const [readings, setReadings] = useState<MeterReading[]>(mockMeterReadings);
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
  const [tickets, setTickets] = useState<MaintenanceTicket[]>(mockMaintenanceTickets);
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);



  const handleAddTransaction = (newTx: Transaction) => {
    setTransactions((prev) => [newTx, ...prev]);
    dbSave('transactions', newTx.id, newTx);
  };

  const handleDeleteTransaction = (txId: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== txId));
    dbDelete('transactions', txId);
  };

  const [meterFormRoom, setMeterFormRoom] = useState<string | undefined>(undefined);
  const [showCreateInvoiceModal, setShowCreateInvoiceModal] = useState(false);

  // New Invoice form state
  const [invRoomId, setInvRoomId] = useState('101');
  const [invMonth, setInvMonth] = useState('2026-07');
  const [invRent, setInvRent] = useState(5500);
  const [invWaterUnits, setInvWaterUnits] = useState(0);
  const [invElectricUnits, setInvElectricUnits] = useState(0);
  const [invWifi, setInvWifi] = useState(0);
  const [invMotorcycleParking, setInvMotorcycleParking] = useState(0);
  const [invOtherDesc, setInvOtherDesc] = useState('');
  const [invOtherAmount, setInvOtherAmount] = useState(0);

  // Sync meter readings to invoice form dynamically
  React.useEffect(() => {
    const matching = readings.find(
      (r) => r.roomId === `room-${invRoomId}` && r.monthYear === invMonth
    );
    if (matching) {
      setInvWaterUnits(matching.waterUnitsUsed);
      setInvElectricUnits(matching.electricUnitsUsed);
    } else {
      setInvWaterUnits(0);
      setInvElectricUnits(0);
    }
  }, [invRoomId, invMonth, readings]);

  const handleAddReading = (newReading: MeterReading) => {
    setReadings((prev) => [newReading, ...prev]);
    dbSave('readings', newReading.id, newReading);
  };

  const handleMarkPaid = (invoiceId: string) => {
    let paidInvoice: Invoice | undefined;
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === invoiceId) {
          paidInvoice = {
            ...inv,
            status: 'paid',
            paymentDetails: {
              paidAt: new Date().toISOString().split('T')[0],
              paidAmount: inv.totalAmount,
              paymentMethod: 'promptpay',
            },
          };
          dbSave('invoices', paidInvoice.id, paidInvoice);
          return paidInvoice;
        }
        return inv;
      })
    );

    // If invoice found and updated, automatically create an income transaction!
    if (paidInvoice) {
      const roomNo = paidInvoice.roomId.replace('room-', '');
      const newTx: Transaction = {
        id: `tx-auto-${Date.now()}`,
        propertyId: 'prop-001',
        date: new Date().toISOString().split('T')[0],
        type: 'income',
        category: 'ค่าเช่าและสาธารณูปโภค',
        amount: paidInvoice.totalAmount,
        description: `รับชำระบิล ${paidInvoice.invoiceNumber} (ห้อง ${roomNo})`,
        roomId: roomNo,
      };
      setTransactions((prev) => [newTx, ...prev]);
      dbSave('transactions', newTx.id, newTx);
    }
  };

  const handleAddTicket = (newTicket: MaintenanceTicket) => {
    setTickets((prev) => [newTicket, ...prev]);
    dbSave('tickets', newTicket.id, newTicket);
  };

  const handleUpdateTicketStatus = (ticketId: string, status: MaintenanceTicket['status']) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id === ticketId) {
          const updated = { ...t, status };
          dbSave('tickets', t.id, updated);
          return updated;
        }
        return t;
      })
    );
  };

  const handleOpenMeterForRoom = (roomNumber: string) => {
    setMeterFormRoom(roomNumber);
    setActiveTab('meters');
  };

  const handleCreateNewInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    
    const waterRate = property.utilityRates?.waterRatePerUnit || 18;
    const electricRate = property.utilityRates?.electricRatePerUnit || 8;
    const waterAmt = invWaterUnits * waterRate;
    const electricAmt = invElectricUnits * electricRate;

    const additionalItems: InvoiceLineItem[] = [];
    if (invWifi > 0) {
      additionalItems.push({
        description: 'ค่า Wifi',
        amount: invWifi,
        quantity: 1,
        unitPrice: invWifi
      });
    }
    if (invMotorcycleParking > 0) {
      additionalItems.push({
        description: 'ค่าจอดรถจักรยานยนต์',
        amount: invMotorcycleParking,
        quantity: 1,
        unitPrice: invMotorcycleParking
      });
    }
    if (invOtherAmount > 0 && invOtherDesc.trim() !== '') {
      additionalItems.push({
        description: invOtherDesc.trim(),
        amount: invOtherAmount,
        quantity: 1,
        unitPrice: invOtherAmount
      });
    }

    const totalAdditional = additionalItems.reduce((sum, item) => sum + item.amount, 0);
    const total = invRent + waterAmt + electricAmt + totalAdditional;

    const newInv: Invoice = {
      id: `inv-${Date.now()}`,
      propertyId: property.id,
      roomId: `room-${invRoomId}`,
      tenantId: 'tnt-001',
      invoiceNumber: `INV-${invMonth.replace('-', '')}-${invRoomId}`,
      monthYear: invMonth,
      dueDate: `${invMonth}-05`,
      rentAmount: invRent,
      waterAmount: waterAmt,
      electricAmount: electricAmt,
      additionalItems: additionalItems,
      totalAmount: total,
      status: 'unpaid',
      createdAt: new Date().toISOString().split('T')[0],
    };

    setInvoices((prev) => [newInv, ...prev]);
    dbSave('invoices', newInv.id, newInv);
    
    // Reset additional forms
    setInvWifi(0);
    setInvMotorcycleParking(0);
    setInvOtherDesc('');
    setInvOtherAmount(0);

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
        user={{ ...currentUser, displayName: userRole === 'ceo' ? 'CEO' : 'Admin' }}
        onOpenMeterModal={() => setActiveTab('meters')}
        onOpenCreateInvoice={() => setShowCreateInvoiceModal(true)}
        activeTab={activeTab}
        onToggleMobileMenu={() => setMobileMenuOpen(true)}
        firebaseError={firebaseError}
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
          onLogout={() => setIsLoggedIn(false)}
          property={property}
          userRole={userRole}
        />

        {/* Content Area with Bottom Bar Spacing for Mobile */}
        <main className="flex-1 p-3 sm:p-6 pb-20 md:pb-6 overflow-y-auto w-full">
          {activeTab === 'dashboard' && (
            <DashboardView
              rooms={rooms}
              invoices={invoices}
              tickets={tickets}
              adminName={userRole === 'ceo' ? 'CEO' : 'Admin'}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenMeterModal={() => setActiveTab('meters')}
              onOpenCreateInvoice={() => setShowCreateInvoiceModal(true)}
            />
          )}

          {activeTab === 'rooms' && (
            <RoomBoard
              rooms={rooms}
              tenants={tenants}
              contracts={contracts}
              onOpenMeterFormForRoom={handleOpenMeterForRoom}
              onUpdateRoom={handleUpdateRoom}
              onAddRoom={handleAddRoom}
              onDeleteRoom={handleDeleteRoom}
              onUpdateContract={handleUpdateContract}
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
              onUpdateContract={handleUpdateContract}
            />
          )}

          {activeTab === 'accounting' && userRole === 'ceo' && (
            <AccountingView
              transactions={transactions}
              rooms={rooms}
              onAddTransaction={handleAddTransaction}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}
        </main>
      </div>

      {/* Property Settings Modal */}
      {showSettingsModal && (
        <SettingsModal
          property={property}
          currentUser={currentUser}
          userRole={userRole}
          onSave={async (updatedProperty) => {
            await dbSave('properties', 'prop-001', updatedProperty);
            setProperty(updatedProperty);
          }}
          onSaveUser={async (updatedUser) => {
            await dbSave('adminProfile', 'admin-001', updatedUser);
            setCurrentUser(updatedUser);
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
                <FilePlus className="w-5 h-5 text-[#6366F1]" />
                <h3 className="text-lg font-bold">ออกใบแจ้งหนี้ใหม่</h3>
              </div>
              <button
                onClick={() => setShowCreateInvoiceModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewInvoice} className="p-5 space-y-3.5 text-xs max-h-[82vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">เลือกห้องพัก</label>
                  <select
                    value={invRoomId}
                    onChange={(e) => {
                      setInvRoomId(e.target.value);
                      const room = rooms.find((r) => r.roomNumber === e.target.value);
                      if (room) setInvRent(room.baseRentPrice);
                    }}
                    className="w-full border border-slate-300 rounded-lg p-2 font-bold font-mono text-slate-800 focus:ring-2 focus:ring-[#6366F1]"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.roomNumber}>
                        ห้อง {r.roomNumber}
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
                    className="w-full border border-slate-300 rounded-lg p-2 font-mono text-slate-800 focus:ring-2 focus:ring-[#6366F1]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block font-medium text-slate-700 mb-1">ค่าเช่าห้อง (บาท)</label>
                  <input
                    type="number"
                    value={invRent}
                    onChange={(e) => setInvRent(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-mono font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">ค่าน้ำ (หน่วยที่ใช้)</label>
                  <input
                    type="number"
                    value={invWaterUnits}
                    onChange={(e) => setInvWaterUnits(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-mono font-semibold text-slate-800"
                  />
                  <span className="text-[10px] text-slate-400 block mt-0.5">฿{property.utilityRates?.waterRatePerUnit || 18}/ยูนิต</span>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">ค่าไฟ (หน่วยที่ใช้)</label>
                  <input
                    type="number"
                    value={invElectricUnits}
                    onChange={(e) => setInvElectricUnits(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-mono font-semibold text-slate-800"
                  />
                  <span className="text-[10px] text-slate-400 block mt-0.5">฿{property.utilityRates?.electricRatePerUnit || 8}/ยูนิต</span>
                </div>
              </div>

              {/* Additional Fees section */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <span className="font-bold text-slate-800 text-[11px] block">📡 ค่าใช้จ่ายเพิ่มเติม (Additional charges)</span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-500 mb-1">ค่า Wifi (บาท)</label>
                    <input
                      type="number"
                      placeholder="เช่น 300"
                      value={invWifi || ''}
                      onChange={(e) => setInvWifi(Number(e.target.value))}
                      className="w-full border border-slate-300 rounded-lg p-2 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-500 mb-1">ค่าจอดรถ จยย. (บาท)</label>
                    <input
                      type="number"
                      placeholder="เช่น 100"
                      value={invMotorcycleParking || ''}
                      onChange={(e) => setInvMotorcycleParking(Number(e.target.value))}
                      className="w-full border border-slate-300 rounded-lg p-2 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block font-medium text-slate-500 mb-1">คำอธิบายค่าใช้จ่ายอื่นๆ</label>
                    <input
                      type="text"
                      placeholder="เช่น ค่าอินเทอร์เน็ต, ค่าทำความสะอาด"
                      value={invOtherDesc}
                      onChange={(e) => setInvOtherDesc(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-500 mb-1">จำนวนเงิน (บาท)</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={invOtherAmount || ''}
                      onChange={(e) => setInvOtherAmount(Number(e.target.value))}
                      className="w-full border border-slate-300 rounded-lg p-2 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Total Calculation summary box */}
              <div className="bg-[#6366F1]/5 p-3 rounded-xl border border-[#6366F1]/20 space-y-1.5 text-[11px] text-slate-700 shadow-sm">
                <div className="flex justify-between">
                  <span>ค่าเช่าห้องพัก:</span>
                  <span className="font-mono font-semibold">฿{invRent.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>ค่าน้ำ ({invWaterUnits} ยูนิต):</span>
                  <span className="font-mono">฿{(invWaterUnits * (property.utilityRates?.waterRatePerUnit || 18)).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>ค่าไฟ ({invElectricUnits} ยูนิต):</span>
                  <span className="font-mono">฿{(invElectricUnits * (property.utilityRates?.electricRatePerUnit || 8)).toLocaleString()}</span>
                </div>
                {(invWifi > 0 || invMotorcycleParking > 0 || invOtherAmount > 0) && (
                  <div className="flex justify-between text-slate-600">
                    <span>ค่า Wifi/บริการอื่นๆ:</span>
                    <span className="font-mono">฿{(invWifi + invMotorcycleParking + invOtherAmount).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs font-bold text-[#4338CA] pt-1.5 border-t border-slate-200">
                  <span>ยอดรวมทั้งสิ้น (Total):</span>
                  <span className="font-mono text-sm">
                    ฿{(invRent + (invWaterUnits * (property.utilityRates?.waterRatePerUnit || 18)) + (invElectricUnits * (property.utilityRates?.electricRatePerUnit || 8)) + invWifi + invMotorcycleParking + invOtherAmount).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    // Reset forms on cancel
                    setInvWifi(0);
                    setInvMotorcycleParking(0);
                    setInvOtherDesc('');
                    setInvOtherAmount(0);
                    setShowCreateInvoiceModal(false);
                  }}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-gradient-to-r from-[#a855f7] to-[#00c6ff] hover:brightness-110 active:scale-95 rounded-xl shadow-premium cursor-pointer"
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
          ceoPassword={property.ceoPassword || '123456'}
          adminPassword={property.adminPassword || '636360'}
          onLoginSuccess={(role) => {
            setUserRole(role);
            setIsLoggedIn(true);
          }}
        />
      )}

    </div>
  );
}
