import React, { useState, useMemo } from 'react';
import { Vendor, Order, OrderStatus, MenuItem } from '../types';
import { Card, Button, StatusBadge, Badge, formatCurrency } from '../components/ui/UIComponents';
import { Bell, CheckCircle, Clock, Coffee, DollarSign, Power, Settings, Trash2 } from 'lucide-react';

interface VendorProps {
  vendor: Vendor;
  orders: Order[];
  menuItems: MenuItem[];
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onUpdateMenuStatus: (itemId: string, isAvailable: boolean) => void;
  onToggleShop: () => void;
}

export const VendorDashboard: React.FC<VendorProps> = ({ vendor, orders, menuItems, onUpdateStatus, onUpdateMenuStatus, onToggleShop }) => {
  const [activeTab, setActiveTab] = useState<'KDS' | 'MENU' | 'REPORT'>('KDS');

  // Filter orders for this vendor
  const vendorOrders = useMemo(() => orders.filter(o => o.vendorId === vendor.id).sort((a,b) => b.timestamp - a.timestamp), [orders, vendor.id]);

  const activeOrders = vendorOrders.filter(o => [OrderStatus.PENDING, OrderStatus.PREPARING, OrderStatus.READY].includes(o.status));
  const completedOrders = vendorOrders.filter(o => o.status === OrderStatus.COMPLETED);

  const totalSales = completedOrders.reduce((acc, curr) => acc + curr.totalAmount, 0);

  const KDSTile = ({ order }: { order: Order }) => {
    // Color coding based on time or status could go here
    const isPending = order.status === OrderStatus.PENDING;
    
    return (
      <Card className={`flex flex-col h-full border-l-8 ${isPending ? 'border-l-yellow-400' : order.status === OrderStatus.PREPARING ? 'border-l-blue-500' : 'border-l-green-500'}`}>
        <div className="p-4 flex-1">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900">{order.customerTable}</h3>
              <p className="text-xs text-gray-500 mt-1">#{order.id.slice(-4)} • {new Date(order.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <ul className="space-y-3">
            {order.items.map((item, i) => (
              <li key={i} className="flex justify-between text-base font-medium border-b border-gray-50 pb-2 last:border-0">
                <span>{item.quantity}x {item.name}</span>
                {item.note && <span className="text-red-500 text-xs block mt-1 italic">Note: {item.note}</span>}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-3 bg-gray-50 border-t flex gap-2">
           {order.status === OrderStatus.PENDING && (
             <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => onUpdateStatus(order.id, OrderStatus.PREPARING)}>
               Accept & Cook
             </Button>
           )}
           {order.status === OrderStatus.PREPARING && (
             <Button className="w-full bg-green-600 hover:bg-green-700" onClick={() => onUpdateStatus(order.id, OrderStatus.READY)}>
               Mark Ready
             </Button>
           )}
           {order.status === OrderStatus.READY && (
             <Button className="w-full bg-gray-800 hover:bg-gray-900" onClick={() => onUpdateStatus(order.id, OrderStatus.COMPLETED)}>
               Complete (Picked Up)
             </Button>
           )}
        </div>
      </Card>
    );
  };

  const MenuList = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {menuItems.filter(m => m.vendorId === vendor.id).map(item => (
        <Card key={item.id} className="flex flex-row overflow-hidden">
          <div className="w-32 bg-gray-100 relative">
             <img src={item.image} alt={item.name} className={`w-full h-full object-cover ${!item.isAvailable && 'grayscale opacity-50'}`} />
             {!item.isAvailable && <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white font-bold text-xs transform -rotate-12">SOLD OUT</div>}
          </div>
          <div className="p-4 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <h4 className="font-bold text-gray-900 line-clamp-1">{item.name}</h4>
                <span className="text-sm font-semibold text-brand-600">{formatCurrency(item.price)}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.description}</p>
            </div>
            <div className="mt-4 flex gap-2">
              <Button 
                size="sm" 
                variant={item.isAvailable ? "outline" : "primary"} 
                className={`text-xs py-1 px-2 w-full ${!item.isAvailable ? 'bg-green-600 border-transparent text-white hover:bg-green-700' : 'border-red-200 text-red-600 hover:bg-red-50'}`}
                onClick={() => onUpdateMenuStatus(item.id, !item.isAvailable)}
              >
                {item.isAvailable ? 'Mark Sold Out' : 'Mark Available'}
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Top Header */}
      <header className="bg-white shadow-sm z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <img src={vendor.image} className="w-10 h-10 rounded-full border border-gray-200" />
             <div>
               <h1 className="text-xl font-bold text-gray-900">{vendor.name} <span className="text-xs font-normal text-gray-500">Vendor Portal</span></h1>
               <div className="flex items-center gap-2 text-xs">
                 <span className={`w-2 h-2 rounded-full ${vendor.isActive ? 'bg-green-500' : 'bg-red-500'}`}></span>
                 {vendor.isActive ? 'Online' : 'Offline'}
               </div>
             </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs text-gray-500">Today's Sales</p>
              <p className="font-bold text-green-600">{formatCurrency(totalSales)}</p>
            </div>
            <Button 
              variant={vendor.isActive ? 'danger' : 'primary'}
              onClick={onToggleShop}
              className="flex items-center gap-2"
            >
              <Power size={16} />
              {vendor.isActive ? 'Close Shop' : 'Open Shop'}
            </Button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-8">
          {[
            { id: 'KDS', label: 'Live Orders', icon: Bell, count: activeOrders.length },
            { id: 'MENU', label: 'Menu Mgmt', icon: Coffee },
            { id: 'REPORT', label: 'Sales History', icon: DollarSign },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id ? 'border-brand-600 text-brand-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              <tab.icon size={18} />
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && <Badge color="red">{tab.count}</Badge>}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {activeTab === 'KDS' && (
            <>
              {activeOrders.length === 0 ? (
                <div className="text-center py-20">
                  <div className="bg-green-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
                    <CheckCircle size={40} />
                  </div>
                  <h3 className="text-xl font-medium text-gray-900">All caught up!</h3>
                  <p className="text-gray-500">No pending orders at the moment.</p>
                </div>
              ) : (
                <div className="flex flex-col lg:flex-row gap-6 h-full items-start">
                  
                  {/* Pending Column */}
                  <div className="flex-1 w-full bg-gray-50 rounded-xl p-4 border border-gray-200 shadow-inner">
                    <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                       <span className="w-3 h-3 rounded-full bg-yellow-400"></span> New Orders ({activeOrders.filter(o => o.status === OrderStatus.PENDING).length})
                    </h3>
                    <div className="space-y-4">
                      {activeOrders.filter(o => o.status === OrderStatus.PENDING).map(order => (
                        <KDSTile key={order.id} order={order} />
                      ))}
                    </div>
                  </div>

                  {/* Preparing Column */}
                  <div className="flex-1 w-full bg-gray-50 rounded-xl p-4 border border-gray-200 shadow-inner">
                    <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                       <span className="w-3 h-3 rounded-full bg-blue-500"></span> Preparing ({activeOrders.filter(o => o.status === OrderStatus.PREPARING).length})
                    </h3>
                    <div className="space-y-4">
                      {activeOrders.filter(o => o.status === OrderStatus.PREPARING).map(order => (
                        <KDSTile key={order.id} order={order} />
                      ))}
                    </div>
                  </div>

                  {/* Ready Column */}
                  <div className="flex-1 w-full bg-gray-50 rounded-xl p-4 border border-gray-200 shadow-inner">
                    <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                       <span className="w-3 h-3 rounded-full bg-green-500"></span> Ready for Pickup ({activeOrders.filter(o => o.status === OrderStatus.READY).length})
                    </h3>
                    <div className="space-y-4">
                      {activeOrders.filter(o => o.status === OrderStatus.READY).map(order => (
                        <KDSTile key={order.id} order={order} />
                      ))}
                    </div>
                  </div>

                </div>
              )}
            </>
          )}

          {activeTab === 'MENU' && <MenuList />}

          {activeTab === 'REPORT' && (
             <div className="bg-white rounded-xl shadow p-6">
                <h3 className="text-lg font-bold mb-4">Completed Orders History</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead>
                      <tr>
                        <th className="px-4 py-2 text-left text-gray-500">Order ID</th>
                        <th className="px-4 py-2 text-left text-gray-500">Time</th>
                        <th className="px-4 py-2 text-left text-gray-500">Items</th>
                        <th className="px-4 py-2 text-right text-gray-500">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {completedOrders.map(order => (
                        <tr key={order.id}>
                          <td className="px-4 py-3 font-mono text-xs">{order.id}</td>
                          <td className="px-4 py-3">{new Date(order.timestamp).toLocaleString()}</td>
                          <td className="px-4 py-3 text-gray-600">{order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</td>
                          <td className="px-4 py-3 text-right font-medium">{formatCurrency(order.totalAmount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
             </div>
          )}
        </div>
      </main>
    </div>
  );
};