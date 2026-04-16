import React, { useMemo } from 'react';
import { AppState, Vendor, OrderStatus, Order } from '../types';
import { Card, Button, Badge, formatCurrency } from '../components/ui/UIComponents';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, Store, TrendingUp, AlertTriangle } from 'lucide-react';

interface AdminProps {
  state: AppState;
  onToggleVendorStatus: (vendorId: string) => void;
}

export const AdminDashboard: React.FC<AdminProps> = ({ state, onToggleVendorStatus }) => {
  const { orders, vendors } = state;

  // Analytics Calculation
  const totalSales = useMemo(() => orders.filter(o => o.status === OrderStatus.COMPLETED).reduce((acc, o) => acc + o.totalAmount, 0), [orders]);
  const activeOrderCount = useMemo(() => orders.filter(o => o.status !== OrderStatus.COMPLETED && o.status !== OrderStatus.CANCELLED).length, [orders]);
  
  // Sales by Vendor
  const salesByVendor = useMemo(() => {
    const data: Record<string, number> = {};
    orders.filter(o => o.status === OrderStatus.COMPLETED).forEach(o => {
      const vName = vendors.find(v => v.id === o.vendorId)?.name || 'Unknown';
      data[vName] = (data[vName] || 0) + o.totalAmount;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value }));
  }, [orders, vendors]);

  const COLORS = ['#ea580c', '#fb923c', '#fdba74', '#9ca3af', '#4b5563'];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
       <header className="bg-gray-900 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
           <div className="flex items-center gap-3">
             <div className="bg-brand-500 p-2 rounded-lg">
               <TrendingUp size={20} className="text-white"/>
             </div>
             <h1 className="text-xl font-bold tracking-tight">FSOS <span className="font-light opacity-70">Administrator</span></h1>
           </div>
           <div className="text-sm opacity-70">
             Centralized Control Panel
           </div>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-8">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-6 border-l-4 border-l-brand-500">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(totalSales)}</h3>
              </div>
              <TrendingUp className="text-brand-500 opacity-20" size={40} />
            </div>
          </Card>
          <Card className="p-6 border-l-4 border-l-blue-500">
             <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-500">Active Orders</p>
                <h3 className="text-2xl font-bold text-gray-900">{activeOrderCount}</h3>
              </div>
              <AlertTriangle className="text-blue-500 opacity-20" size={40} />
            </div>
          </Card>
          <Card className="p-6 border-l-4 border-l-green-500">
             <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-500">Vendors Online</p>
                <h3 className="text-2xl font-bold text-gray-900">{vendors.filter(v => v.isActive).length} <span className="text-sm text-gray-400 font-normal">/ {vendors.length}</span></h3>
              </div>
              <Store className="text-green-500 opacity-20" size={40} />
            </div>
          </Card>
          <Card className="p-6 border-l-4 border-l-purple-500">
             <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Customers</p>
                <h3 className="text-2xl font-bold text-gray-900">{new Set(orders.map(o => o.customerTable)).size}</h3>
              </div>
              <Users className="text-purple-500 opacity-20" size={40} />
            </div>
          </Card>
        </div>

        {/* Charts & Lists Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Sales Chart */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="p-6">
              <h3 className="text-lg font-bold mb-6 text-gray-800">Sales Distribution by Vendor</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={salesByVendor} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={100} />
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                      <Bar dataKey="value" fill="#ea580c" radius={[0, 4, 4, 0]} />
                   </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

             {/* Recent Transactions List */}
             <Card className="p-6">
              <h3 className="text-lg font-bold mb-4 text-gray-800">Recent Transactions Log</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left">Time</th>
                      <th className="px-4 py-2 text-left">Order ID</th>
                      <th className="px-4 py-2 text-left">Vendor</th>
                      <th className="px-4 py-2 text-right">Amount</th>
                      <th className="px-4 py-2 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {orders.sort((a,b) => b.timestamp - a.timestamp).slice(0, 5).map(order => (
                      <tr key={order.id}>
                        <td className="px-4 py-2 text-gray-500">{new Date(order.timestamp).toLocaleTimeString()}</td>
                        <td className="px-4 py-2 font-mono">{order.id.slice(-4)}</td>
                        <td className="px-4 py-2">{vendors.find(v => v.id === order.vendorId)?.name}</td>
                        <td className="px-4 py-2 text-right">{formatCurrency(order.totalAmount)}</td>
                        <td className="px-4 py-2 text-center"><span className="text-xs px-2 py-1 bg-gray-100 rounded-full">{order.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Vendor Management Panel */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Store size={20} /> Vendor Management
              </h3>
              <div className="space-y-4">
                {vendors.map(vendor => (
                  <div key={vendor.id} className="flex items-center justify-between p-3 border rounded-lg bg-white shadow-sm">
                    <div className="flex items-center gap-3">
                      <img src={vendor.image} className="w-10 h-10 rounded-full bg-gray-200 object-cover" />
                      <div>
                        <h4 className="font-bold text-sm text-gray-900">{vendor.name}</h4>
                        <p className="text-xs text-gray-500">{vendor.category} • {vendor.commissionRate}% Comm.</p>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      variant={vendor.isActive ? "secondary" : "primary"}
                      onClick={() => onToggleVendorStatus(vendor.id)}
                      className={`text-xs px-3 ${!vendor.isActive ? 'bg-green-600 hover:bg-green-700' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}
                    >
                      {vendor.isActive ? 'Suspend' : 'Approve'}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6 bg-brand-900 text-white">
               <h3 className="font-bold mb-2">System Health</h3>
               <div className="space-y-2 text-sm opacity-90">
                 <div className="flex justify-between"><span>Server Uptime</span> <span>99.9%</span></div>
                 <div className="flex justify-between"><span>Database</span> <span className="text-green-400">Connected</span></div>
                 <div className="flex justify-between"><span>Payment Gateway</span> <span className="text-green-400">Online</span></div>
               </div>
            </Card>
          </div>

        </div>
      </main>
    </div>
  );
};