export type UserRole = 'super_admin' | 'property_owner' | 'staff' | 'tenant';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  role: UserRole;
  assignedPropertyIds: string[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type RoomStatus = 'vacant' | 'occupied' | 'reserved' | 'maintenance';

export interface UtilityRates {
  waterRatePerUnit: number;
  waterMinCharge?: number;
  electricRatePerUnit: number;
}

export interface Property {
  id: string;
  ownerId: string;
  name: string;
  address: {
    street: string;
    subDistrict: string;
    district: string;
    province: string;
    zipCode: string;
  };
  promptpayAccount: {
    type: 'nat_id' | 'mobile';
    accountNo: string;
    accountName: string;
  };
  utilityRates: UtilityRates;
  logoUrl?: string;
  ceoPassword?: string;
  adminPassword?: string;
  createdAt: Date | string;
}

export interface RoomInventoryItem {
  id: string;
  name: string;
  brandModel?: string;
  condition: 'good' | 'damaged' | 'needs_repair';
  quantity: number;
}

export interface Room {
  id: string;
  propertyId: string;
  roomNumber: string;
  floor: number;
  building?: string;
  status: RoomStatus;
  baseRentPrice: number;
  currentTenantId?: string;
  currentContractId?: string;
  inventory: RoomInventoryItem[];
  createdAt: Date | string;
}

export interface Tenant {
  id: string;
  propertyId: string;
  userId?: string;
  fullName: string;
  idCardNumber: string;
  phoneNumber: string;
  emergencyContact: {
    name: string;
    relation: string;
    phoneNumber: string;
  };
  currentRoomId?: string;
  createdAt: Date | string;
}

export interface Contract {
  id: string;
  propertyId: string;
  roomId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  securityDeposit: number;
  advanceRent: number;
  status: 'active' | 'expired' | 'terminated';
  inventoryChecklistApproved: boolean;
  documentUrls?: string[];
  createdAt: Date | string;
}

export interface MeterReading {
  id: string;
  propertyId: string;
  roomId: string;
  monthYear: string;
  waterPreviousUnit: number;
  waterCurrentUnit: number;
  waterUnitsUsed: number;
  electricPreviousUnit: number;
  electricCurrentUnit: number;
  electricUnitsUsed: number;
  recordedBy: string;
  recordedAt: Date | string;
}

export type InvoiceStatus = 'draft' | 'unpaid' | 'paid' | 'overdue' | 'cancelled';

export interface InvoiceLineItem {
  description: string;
  amount: number;
  unitPrice?: number;
  quantity?: number;
}

export interface Invoice {
  id: string;
  propertyId: string;
  roomId: string;
  tenantId: string;
  invoiceNumber: string;
  monthYear: string;
  dueDate: string;
  rentAmount: number;
  waterAmount: number;
  electricAmount: number;
  commonFeeAmount?: number;
  additionalItems: InvoiceLineItem[];
  totalAmount: number;
  status: InvoiceStatus;
  paymentDetails?: {
    paidAt: Date | string;
    slipUrl?: string;
    paidAmount: number;
    paymentMethod: 'promptpay' | 'bank_transfer' | 'cash';
    verifiedBy?: string;
  };
  createdAt: Date | string;
}

export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface MaintenanceTicket {
  id: string;
  propertyId: string;
  roomId: string;
  tenantId: string;
  title: string;
  description: string;
  images?: string[];
  priority: TicketPriority;
  status: TicketStatus;
  repairCost?: number;
  chargedTo: 'owner' | 'tenant' | 'shared';
  createdAt: Date | string;
  resolvedAt?: Date | string;
}

export interface Transaction {
  id: string;
  propertyId: string;
  date: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  roomId?: string;
}
