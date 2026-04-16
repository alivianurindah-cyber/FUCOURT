import { Vendor, MenuItem, Order, OrderStatus } from './types';

export const INITIAL_VENDORS: Vendor[] = [
  {
    id: 'v1',
    name: 'Satay King',
    category: 'Malaysian',
    image: 'https://picsum.photos/200/200?random=1',
    isActive: true,
    rating: 4.8,
    commissionRate: 15
  },
  {
    id: 'v2',
    name: 'Noodle House',
    category: 'Chinese',
    image: 'https://picsum.photos/200/200?random=2',
    isActive: true,
    rating: 4.5,
    commissionRate: 12
  },
  {
    id: 'v3',
    name: 'Spice Garden',
    category: 'Indian',
    image: 'https://picsum.photos/200/200?random=3',
    isActive: true,
    rating: 4.2,
    commissionRate: 15
  },
  {
    id: 'v4',
    name: 'Burger Bros',
    category: 'Western',
    image: 'https://picsum.photos/200/200?random=4',
    isActive: false, // Suspended vendor example
    rating: 3.9,
    commissionRate: 10
  }
];

export const INITIAL_MENU: MenuItem[] = [
  { id: 'm1', vendorId: 'v1', name: 'Chicken Satay (Set)', description: '10 sticks with peanut sauce', price: 15.00, image: 'https://picsum.photos/300/200?random=10', isAvailable: true, category: 'Main' },
  { id: 'm2', vendorId: 'v1', name: 'Beef Satay', description: '5 sticks juicy beef', price: 12.00, image: 'https://picsum.photos/300/200?random=11', isAvailable: true, category: 'Main' },
  { id: 'm3', vendorId: 'v2', name: 'Wanton Mee', description: 'Dry noodles with dumplings', price: 9.50, image: 'https://picsum.photos/300/200?random=12', isAvailable: true, category: 'Noodles' },
  { id: 'm4', vendorId: 'v2', name: 'Curry Laksa', description: 'Spicy coconut broth', price: 11.00, image: 'https://picsum.photos/300/200?random=13', isAvailable: false, category: 'Noodles' },
  { id: 'm5', vendorId: 'v3', name: 'Nasi Biryani', description: 'Spiced rice with chicken', price: 18.00, image: 'https://picsum.photos/300/200?random=14', isAvailable: true, category: 'Rice' },
  { id: 'm6', vendorId: 'v3', name: 'Teh Tarik', description: 'Pulled milk tea', price: 3.50, image: 'https://picsum.photos/300/200?random=15', isAvailable: true, category: 'Drinks' },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    customerTable: 'Table 5',
    vendorId: 'v1',
    items: [{ menuItemId: 'm1', name: 'Chicken Satay (Set)', quantity: 1, price: 15.00 }],
    totalAmount: 15.00,
    status: OrderStatus.COMPLETED,
    timestamp: Date.now() - 86400000 // Yesterday
  },
  {
    id: 'ord-1002',
    customerTable: 'Table 2',
    vendorId: 'v1',
    items: [{ menuItemId: 'm2', name: 'Beef Satay', quantity: 2, price: 12.00 }],
    totalAmount: 24.00,
    status: OrderStatus.READY,
    timestamp: Date.now() - 1000000
  },
  {
    id: 'ord-1003',
    customerTable: 'Table 2',
    vendorId: 'v2',
    items: [{ menuItemId: 'm3', name: 'Wanton Mee', quantity: 1, price: 9.50 }],
    totalAmount: 9.50,
    status: OrderStatus.PREPARING,
    timestamp: Date.now() - 500000
  },
  {
    id: 'ord-1004',
    customerTable: 'Table 8',
    vendorId: 'v1',
    items: [{ menuItemId: 'm1', name: 'Chicken Satay (Set)', quantity: 1, price: 15.00 }],
    totalAmount: 15.00,
    status: OrderStatus.PENDING,
    timestamp: Date.now() - 60000
  }
];