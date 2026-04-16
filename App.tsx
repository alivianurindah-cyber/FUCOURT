import React, { useState, useEffect } from 'react';
import { INITIAL_VENDORS, INITIAL_MENU, INITIAL_ORDERS } from './mockData';
import { Role, Vendor, MenuItem, Order, OrderStatus, CartItem, AppState } from './types';
import { AdminDashboard } from './views/AdminDashboard';
import { VendorDashboard } from './views/VendorDashboard';
import { CustomerApp } from './views/CustomerApp';
import { Button } from './components/ui/UIComponents';
import { LayoutDashboard, Store, Smartphone } from 'lucide-react';
import { useSharedState } from './lib/store';

const App: React.FC = () => {
  // --- GLOBAL STATE ---
  const [vendors, setVendors] = useSharedState<Vendor[]>('fsos_vendors', INITIAL_VENDORS);
  const [menuItems, setMenuItems] = useSharedState<MenuItem[]>('fsos_menu', INITIAL_MENU);
  const [orders, setOrders] = useSharedState<Order[]>('fsos_orders', INITIAL_ORDERS);
  
  // --- SESSION STATE ---
  const [currentRole, setCurrentRole] = useState<Role | null>(null);
  const [currentVendorId, setCurrentVendorId] = useState<string>('v1'); // Default for demo

  // --- ACTIONS ---

  // Admin Actions
  const toggleVendorStatus = (vendorId: string) => {
    setVendors(prev => prev.map(v => v.id === vendorId ? { ...v, isActive: !v.isActive } : v));
  };

  // Vendor Actions
  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  };

  const updateMenuStatus = (itemId: string, isAvailable: boolean) => {
    setMenuItems(prev => prev.map(m => m.id === itemId ? { ...m, isAvailable } : m));
  };

  const toggleShopOpen = () => {
     if (currentVendorId) {
        toggleVendorStatus(currentVendorId);
     }
  };

  // Customer Actions
  const placeOrder = (items: CartItem[], tableNo: string) => {
    // Group items by vendor, as a single cart might contain items from multiple vendors
    const vendorIds = Array.from(new Set(items.map(i => i.vendorId)));

    vendorIds.forEach(vid => {
       const vendorItems = items.filter(i => i.vendorId === vid);
       const total = vendorItems.reduce((sum, i) => sum + (i.price * i.quantity), 0);
       
       const newOrder: Order = {
         id: `ord-${Date.now()}-${Math.floor(Math.random()*1000)}`,
         customerTable: tableNo,
         vendorId: vid,
         items: vendorItems,
         totalAmount: total,
         status: OrderStatus.PENDING,
         timestamp: Date.now()
       };

       setOrders(prev => [...prev, newOrder]);
    });
    
    // Simulate Notification
    alert('Order placed successfully! Please wait for vendor confirmation.');
  };

  // --- VIEW ROUTING ---
  
  if (!currentRole) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-brand-500 to-brand-700 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-lg w-full text-center">
          <div className="mb-8">
            <h1 className="text-4xl font-extrabold text-brand-700 mb-2">FSOS</h1>
            <p className="text-gray-500">Foodcourt Smart Ordering System</p>
          </div>
          <p className="mb-6 text-gray-600">Select a role to simulate the experience:</p>
          
          <div className="grid gap-4">
            <button 
              onClick={() => setCurrentRole(Role.CUSTOMER)}
              className="flex items-center justify-between p-4 border-2 border-brand-100 rounded-xl hover:border-brand-500 hover:bg-brand-50 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="bg-brand-100 p-3 rounded-full text-brand-600 group-hover:bg-brand-500 group-hover:text-white transition-colors">
                  <Smartphone size={24} />
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-gray-800">Customer App</h3>
                  <p className="text-sm text-gray-500">Scan QR, Order & Pay</p>
                </div>
              </div>
            </button>

            <button 
               onClick={() => setCurrentRole(Role.VENDOR)}
               className="flex items-center justify-between p-4 border-2 border-brand-100 rounded-xl hover:border-brand-500 hover:bg-brand-50 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="bg-blue-100 p-3 rounded-full text-blue-600 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <Store size={24} />
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-gray-800">Vendor Portal</h3>
                  <p className="text-sm text-gray-500">KDS, Menu & Orders</p>
                </div>
              </div>
            </button>

            <button 
               onClick={() => setCurrentRole(Role.ADMIN)}
               className="flex items-center justify-between p-4 border-2 border-brand-100 rounded-xl hover:border-brand-500 hover:bg-brand-50 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="bg-purple-100 p-3 rounded-full text-purple-600 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                  <LayoutDashboard size={24} />
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-gray-800">Admin Dashboard</h3>
                  <p className="text-sm text-gray-500">Sales, Vendors & Control</p>
                </div>
              </div>
            </button>
          </div>

          <p className="mt-8 text-xs text-gray-400">
            For Vendor demo, defaulting to "Satay King".
          </p>
        </div>
      </div>
    );
  }

  // --- ROLE LAYOUTS ---

  if (currentRole === Role.ADMIN) {
    return (
      <div className="relative">
        <AdminDashboard 
          state={{ vendors, menuItems, orders, currentUserRole: Role.ADMIN }} 
          onToggleVendorStatus={toggleVendorStatus} 
        />
        <FloatingHomeButton onClick={() => setCurrentRole(null)} />
      </div>
    );
  }

  if (currentRole === Role.VENDOR) {
    const myVendor = vendors.find(v => v.id === currentVendorId);
    if (!myVendor) return <div>Error: Vendor not found</div>;

    return (
      <div className="relative">
        <VendorDashboard 
          vendor={myVendor}
          orders={orders}
          menuItems={menuItems}
          onUpdateStatus={updateOrderStatus}
          onUpdateMenuStatus={updateMenuStatus}
          onToggleShop={toggleShopOpen}
        />
        <FloatingHomeButton onClick={() => setCurrentRole(null)} />
      </div>
    );
  }

  if (currentRole === Role.CUSTOMER) {
    return (
      <div className="relative bg-gray-100 min-h-screen flex justify-center">
         <CustomerApp 
           vendors={vendors} 
           menuItems={menuItems} 
           onPlaceOrder={placeOrder} 
           orders={orders}
         />
         <div className="absolute top-4 left-4 z-50">
           <Button size="sm" variant="secondary" className="opacity-50 hover:opacity-100 text-xs py-1" onClick={() => setCurrentRole(null)}>
             Exit Demo
           </Button>
         </div>
      </div>
    );
  }

  return null;
};

// Helper for demo navigation
const FloatingHomeButton = ({ onClick }: { onClick: () => void }) => (
  <button 
    onClick={onClick}
    className="fixed bottom-6 right-6 bg-gray-800 text-white p-3 rounded-full shadow-lg hover:bg-black transition-all z-50"
    title="Exit to Role Selection"
  >
    <LayoutDashboard size={20} />
  </button>
);

export default App;