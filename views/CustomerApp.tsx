import React, { useState, useMemo } from 'react';
import { ShoppingCart, X, Plus, Minus, ChefHat, Utensils, Search, ArrowLeft } from 'lucide-react';
import { Vendor, MenuItem, CartItem, Order, OrderStatus } from '../types';
import { Button, Card, Badge, formatCurrency, StatusBadge } from '../components/ui/UIComponents';

interface CustomerProps {
  vendors: Vendor[];
  menuItems: MenuItem[];
  onPlaceOrder: (items: CartItem[], tableNo: string) => void;
  orders: Order[];
}

export const CustomerApp: React.FC<CustomerProps> = ({ vendors, menuItems, onPlaceOrder, orders }) => {
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [view, setView] = useState<'VENDORS' | 'MENU' | 'CART' | 'ORDERS'>('VENDORS');
  const [tableNo] = useState<string>('Table ' + Math.floor(Math.random() * 20 + 1)); // Simulated QR Scan

  const activeVendors = useMemo(() => vendors.filter(v => v.isActive), [vendors]);
  
  const vendorMenu = useMemo(() => {
    if (!selectedVendor) return [];
    let items = menuItems.filter(m => m.vendorId === selectedVendor.id);
    if (selectedCategory !== 'All') {
      items = items.filter(m => m.category === selectedCategory);
    }
    return items;
  }, [selectedVendor, menuItems, selectedCategory]);

  const categories = useMemo(() => {
    if (!selectedVendor) return ['All'];
    const cats = new Set(menuItems.filter(m => m.vendorId === selectedVendor.id).map(m => m.category));
    return ['All', ...Array.from(cats)];
  }, [selectedVendor, menuItems]);

  // Derived state for existing orders made by "this" session
  // In a real app, this would filter by session ID or User ID. Here we just show all recent orders for demo.
  const myOrders = useMemo(() => orders.filter(o => o.customerTable === tableNo).sort((a,b) => b.timestamp - a.timestamp), [orders, tableNo]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItemId === item.id);
      if (existing) {
        return prev.map(i => i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1, vendorId: item.vendorId }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(i => i.menuItemId !== itemId));
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.menuItemId === itemId) {
        return { ...i, quantity: Math.max(1, i.quantity + delta) };
      }
      return i;
    }));
  };

  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleCheckout = () => {
    setIsProcessing(true);
    // Simulate payment delay
    setTimeout(() => {
      setIsProcessing(false);
      setShowSuccess(true);
      onPlaceOrder(cart, tableNo);
      setCart([]);
      
      // Auto close success after 3s
      setTimeout(() => {
        setShowSuccess(false);
        setView('ORDERS');
      }, 3000);
    }, 2000);
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // --- SUB-COMPONENTS FOR VIEWS ---

  const VendorListView = () => (
    <div className="p-4 space-y-4 pb-24">
      <div className="bg-brand-600 text-white p-6 rounded-2xl shadow-lg mb-6">
        <h1 className="text-2xl font-bold">Hello! 👋</h1>
        <p className="opacity-90">You are seated at <span className="font-bold bg-white text-brand-600 px-2 py-0.5 rounded">{tableNo}</span></p>
        <p className="text-sm mt-2 opacity-80">Select a stall to order food.</p>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {activeVendors.map(vendor => (
          <button 
            key={vendor.id}
            onClick={() => { setSelectedVendor(vendor); setView('MENU'); }}
            className="text-left group relative bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all"
          >
            <div className="h-24 bg-gray-200 w-full overflow-hidden">
              <img src={vendor.image} alt={vendor.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="p-3">
              <h3 className="font-bold text-gray-800 truncate">{vendor.name}</h3>
              <p className="text-xs text-gray-500">{vendor.category}</p>
              <div className="mt-2 flex items-center text-xs text-yellow-600 font-medium">
                ★ {vendor.rating}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const VendorMenuView = () => (
    <div className="pb-24">
      <div className="sticky top-0 z-10 bg-white shadow-sm p-4 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => setView('VENDORS')} className="p-2 hover:bg-gray-100 rounded-full">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="font-bold text-lg">{selectedVendor?.name}</h2>
            <p className="text-xs text-gray-500">{selectedVendor?.category}</p>
          </div>
        </div>
        
        {/* Category Pills */}
        <div className="flex overflow-x-auto gap-2 scrollbar-hide py-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === cat 
                  ? 'bg-brand-600 text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-4">
        {vendorMenu.map(item => (
          <div key={item.id} className={`flex gap-3 p-3 bg-white rounded-xl border ${!item.isAvailable ? 'opacity-50 grayscale' : ''}`}>
            <img src={item.image} className="w-24 h-24 object-cover rounded-lg bg-gray-100" />
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 line-clamp-1">{item.name}</h3>
                <p className="text-xs text-gray-500 line-clamp-2 mt-1">{item.description}</p>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="font-bold text-brand-600">{formatCurrency(item.price)}</span>
                {item.isAvailable ? (
                  <Button size="sm" onClick={() => addToCart(item)} className="py-1 px-3 text-sm">
                    Add +
                  </Button>
                ) : (
                  <span className="text-xs font-bold text-red-500">Sold Out</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const CartView = () => (
    <div className="p-4 pb-24 h-full flex flex-col">
      <h2 className="text-2xl font-bold mb-6">Your Cart</h2>
      {cart.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
          <ShoppingCart size={48} className="mb-4" />
          <p>Your cart is empty</p>
          <Button variant="outline" className="mt-4" onClick={() => setView('VENDORS')}>Browse Vendors</Button>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-auto space-y-4">
            {cart.map((item, idx) => (
              <div key={`${item.menuItemId}-${idx}`} className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border">
                <div className="flex-1">
                  <h4 className="font-semibold">{item.name}</h4>
                  <p className="text-sm text-brand-600 font-medium">{formatCurrency(item.price * item.quantity)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => updateQuantity(item.menuItemId, -1)} className="p-1 bg-gray-100 rounded hover:bg-gray-200">
                     <Minus size={14} />
                  </button>
                  <span className="font-medium w-4 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.menuItemId, 1)} className="p-1 bg-gray-100 rounded hover:bg-gray-200">
                     <Plus size={14} />
                  </button>
                  <button onClick={() => removeFromCart(item.menuItemId)} className="ml-2 text-red-500 p-2">
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t pt-4 mt-4 bg-white sticky bottom-20">
            <div className="flex justify-between text-lg font-bold mb-4">
              <span>Total</span>
              <span>{formatCurrency(cartTotal)}</span>
            </div>
            <Button 
               className="w-full py-3 text-lg shadow-lg shadow-brand-200 flex justify-center items-center gap-2" 
               onClick={handleCheckout}
               disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Processing Payment...
                </>
              ) : 'Pay & Place Order'}
            </Button>
          </div>

          {/* Success Overlay */}
          {showSuccess && (
            <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4 animate-in fade-in">
               <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl animate-in zoom-in-95">
                 <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                 </div>
                 <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
                 <p className="text-gray-500 mb-6">Your order has been sent to the kitchen.</p>
                 <div className="bg-gray-50 p-4 rounded-xl text-sm text-gray-600 font-mono mb-4">
                    Amount Paid: {formatCurrency(cartTotal)}
                 </div>
               </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  const OrdersView = () => (
    <div className="p-4 pb-24">
      <h2 className="text-2xl font-bold mb-6">My Orders</h2>
      {myOrders.length === 0 ? (
        <p className="text-gray-500 text-center mt-10">No active orders found.</p>
      ) : (
        <div className="space-y-4">
          {myOrders.map(order => {
             const vendorName = vendors.find(v => v.id === order.vendorId)?.name || 'Unknown Stall';
             return (
              <Card key={order.id} className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900">{vendorName}</h3>
                    <p className="text-xs text-gray-500">Order #{order.id.slice(-4)}</p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <div className="border-t border-gray-100 my-2 pt-2 space-y-1">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-gray-600">{item.quantity}x {item.name}</span>
                      <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center mt-3 pt-2 border-t border-dashed">
                  <span className="text-sm font-semibold">Total</span>
                  <span className="font-bold text-brand-600">{formatCurrency(order.totalAmount)}</span>
                </div>
              </Card>
             );
          })}
        </div>
      )}
    </div>
  );

  // --- MAIN RENDER ---

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto shadow-2xl relative overflow-hidden flex flex-col">
      {/* View Router */}
      <div className="flex-1 overflow-auto scrollbar-hide">
        {view === 'VENDORS' && <VendorListView />}
        {view === 'MENU' && <VendorMenuView />}
        {view === 'CART' && <CartView />}
        {view === 'ORDERS' && <OrdersView />}
      </div>

      {/* Bottom Nav */}
      <div className="bg-white border-t border-gray-200 fixed bottom-0 max-w-md w-full flex justify-around items-center py-2 pb-4 z-50">
        <button 
          onClick={() => setView('VENDORS')} 
          className={`flex flex-col items-center p-2 rounded-lg ${view === 'VENDORS' || view === 'MENU' ? 'text-brand-600' : 'text-gray-400'}`}
        >
          <Utensils size={24} />
          <span className="text-[10px] font-medium mt-1">Stalls</span>
        </button>
        <button 
          onClick={() => setView('CART')} 
          className={`flex flex-col items-center p-2 rounded-lg relative ${view === 'CART' ? 'text-brand-600' : 'text-gray-400'}`}
        >
          <div className="relative">
            <ShoppingCart size={24} />
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                {cartItemCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium mt-1">Cart</span>
        </button>
        <button 
          onClick={() => setView('ORDERS')} 
          className={`flex flex-col items-center p-2 rounded-lg relative ${view === 'ORDERS' ? 'text-brand-600' : 'text-gray-400'}`}
        >
           <div className="relative">
            <ChefHat size={24} />
            {myOrders.some(o => o.status === OrderStatus.READY) && (
               <span className="absolute -top-1 -right-1 bg-green-500 w-3 h-3 rounded-full border-2 border-white animate-pulse"></span>
            )}
           </div>
          <span className="text-[10px] font-medium mt-1">Status</span>
        </button>
      </div>
    </div>
  );
};