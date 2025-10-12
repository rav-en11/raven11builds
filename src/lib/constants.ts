export const APP_CONFIG = {
  name: "leaf.io",
  description: "Manage your retail business with ease",
  version: "1.0.0",
  author: "Leaf Technologies",
} as const;

export const ROUTES = {
  HOME: "/",
  DASHBOARD: "/summary",
  ORDERS: "/summary/orders",
  INVENTORY: "/summary/inventory",
  CUSTOMERS: "/summary/customers",
  REPORTS: "/summary/reports",
  DUES: "/summary/dues",
  SETTINGS: "/summary/settings",
} as const;

export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  "2XL": 1536,
} as const;

export const ANIMATIONS = {
  FAST: "150ms",
  NORMAL: "300ms",
  SLOW: "500ms",
} as const;

export const STATUS_COLORS = {
  SUCCESS: "text-green-600",
  WARNING: "text-amber-600", 
  ERROR: "text-red-600",
  INFO: "text-slate-600",
  PENDING: "text-orange-600",
  NEUTRAL: "text-gray-600",
} as const;

export const ORDER_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing", 
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
} as const;

export const DUE_STATUS = {
  PENDING: "pending",
  PAID: "paid",
  OVERDUE: "overdue",
} as const;
