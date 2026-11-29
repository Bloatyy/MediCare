export const ADMIN_DASHBOARD_ROUTES = {
  overview: '/admin/overview',
  users: '/admin/users',
  usersCreatePharmacist: '/admin/users/pharmacist',
  userStatus: (id: string) => `/admin/users/${encodeURIComponent(id)}/status`,
  medicines: '/admin/medicines',
  medicineDetail: (id: string) => `/admin/medicines/${encodeURIComponent(id)}`,
  medicineStatus: (id: string) => `/admin/medicines/${encodeURIComponent(id)}/status`,
  medicineStock: (id: string) => `/admin/medicines/${encodeURIComponent(id)}/stock`,
  reports: '/admin/reports',
} as const;

export const PHARMACIST_DASHBOARD_ROUTES = {
  overview: '/pharmacist/overview',
  prescriptions: '/pharmacist/prescriptions',
  orders: '/staff/orders',
} as const;
