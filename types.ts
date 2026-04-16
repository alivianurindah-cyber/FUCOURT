export enum Role {
  ADMIN = 'ADMIN',
  VENDOR = 'VENDOR',
  CUSTOMER = 'CUSTOMER'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PREPARING = 'PREPARING',
  READY = 'READY',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  image: string;
  isActive: boolean;
  rating: number;
  commissionRate: number; // Percentage 0-100
}

export interface MenuItem {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  isAvailable: boolean;
  category: string;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
  note?: string;
}

export interface Order {
  id: string;
  customerTable: string;
  vendorId: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  timestamp: number;
}

export interface CartItem extends OrderItem {
  vendorId: string; // Needed to group orders by vendor
}

export interface AppState {
  vendors: Vendor[];
  menuItems: MenuItem[];
  orders: Order[];
  currentUserRole: Role | null;
  currentVendorId?: string; // If role is VENDOR
}