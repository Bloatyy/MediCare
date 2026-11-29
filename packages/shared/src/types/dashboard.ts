import type { PublicUser } from './auth.js';
import type { OrderStatus } from '../constants/cart.js';

export interface AdminOverviewMetrics {
  totalCustomers: number;
  totalPharmacists: number;
  activeMedicines: number;
  lowStockMedicines: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  pendingPrescriptions: number;
}

export interface AdminUserQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  isActive?: boolean;
}

export interface AdminUserListPayload {
  users: PublicUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  filters: {
    search?: string;
    role?: string;
    isActive?: boolean;
  };
}

export interface CreatePharmacistInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface UpdateUserStatusInput {
  isActive: boolean;
}

export interface AdminMedicineInput {
  name: string;
  slug?: string;
  description: string;
  brand: string;
  category: string;
  price: number;
  mrp: number;
  stock: number;
  requiresPrescription: boolean;
  dosageForm: string;
  strength?: string;
  packSize?: string;
  imageUrl?: string;
  isActive?: boolean;
}

export interface AdminReportsPayload {
  ordersByStatus: Record<OrderStatus, number>;
  revenue: {
    paidRevenue: number;
    unpaidCodRevenue: number;
    totalOrderValue: number;
  };
  inventorySummary: {
    totalActiveItems: number;
    totalStockUnits: number;
    outOfStockCount: number;
    lowStockCount: number;
  };
  bestSellers: Array<{
    medicineId: string;
    name: string;
    brand: string;
    totalSold: number;
    revenue: number;
  }>;
}

export interface PharmacistDashboardOverview {
  pendingPrescriptionsCount: number;
  approvedPrescriptionsCount: number;
  rejectedPrescriptionsCount: number;
  processingOrdersCount: number;
  readyForDispatchOrdersCount: number;
}
