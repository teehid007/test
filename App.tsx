
import React, { useState, useEffect } from 'react';
import { Order, OrderStatus, User, UserRole, ViewMode, Product } from './types';
import { gasService } from './services/gasService';
import { MOCK_PRODUCTS } from './constants';

// Components
import Navbar from './components/Navbar';
import AdminPanel from './components/AdminPanel';
import AuthScreen from './components/Auth/AuthScreen';
import PublicQueue from './components/Customer/PublicQueue';
import CustomerDashboard from './components/Customer/CustomerDashboard';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    return (localStorage.getItem('store_made_view_mode') as ViewMode) || 'customer';
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const mode = (localStorage.getItem('store_made_view_mode') as ViewMode) || 'customer';
    const saved = localStorage.getItem(`store_made_session_${mode}`);
    return saved ? JSON.parse(saved) : null;
  });

  const [view, setView] = useState<'main' | 'queue' | 'help'>('main');
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [isProcessing, setIsProcessing] = useState(false);
  // Track the current sheet URL used by the admin system
  const [currentSheetUrl, setCurrentSheetUrl] = useState(() => localStorage.getItem('google_sheet_url') || '');

  const fetchAllData = async () => {
    try {
      const fetchedProducts = await gasService.getProducts();
      if (fetchedProducts.length > 0) setProducts(fetchedProducts);
      
      const fetchedOrders = await gasService.getOrders();
      setOrders(fetchedOrders);
    } catch (e) {}
  };

  useEffect(() => {
    fetchAllData();
    const interval = setInterval(fetchAllData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    if (window.confirm('ยืนยันการออกจากระบบ?')) {
      localStorage.removeItem(`store_made_session_admin`);
      localStorage.removeItem(`store_made_session_customer`);
      setCurrentUser(null);
      setView('main');
    }
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    const sessionKey = user.role === UserRole.ADMIN ? 'store_made_session_admin' : 'store_made_session_customer';
    localStorage.setItem(sessionKey, JSON.stringify(user));
  };

  // 1. Landing View / Public Queue (No Login Required)
  if (view === 'queue') return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-red-700 p-6 text-white text-center shadow-lg">
        <h1 className="text-2xl font-black italic">PTC STORE QUEUE</h1>
        <button onClick={() => setView('main')} className="mt-2 text-xs font-bold uppercase tracking-widest bg-white/20 px-4 py-1 rounded-full">กลับหน้าหลัก</button>
      </div>
      <PublicQueue />
    </div>
  );

  // 2. Login Screen
  if (!currentUser) return <AuthScreen onLoginSuccess={handleLoginSuccess} />;

  return (
    <div className={`min-h-screen ${viewMode === 'admin' ? 'bg-slate-900' : 'bg-gray-50'} pb-28 md:pb-0 font-['Kanit']`}>
      <Navbar 
        viewMode={viewMode} 
        onViewModeChange={(m) => setViewMode(m)} 
        onNavigate={(v: any) => setView(v)} 
        activeView={view} 
        onLogout={handleLogout} 
        userName={currentUser.firstName}
      />

      <main className="max-w-6xl mx-auto p-4 md:pt-28">
        {/* Quick Access Bar */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            <button 
                onClick={() => setView('queue')}
                className="bg-white px-6 py-3 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3 shrink-0 active:scale-95 transition-all"
            >
                <div className="w-8 h-8 bg-red-100 text-red-600 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <span className="text-xs font-black uppercase text-slate-700">ดูคิวปัจจุบัน</span>
            </button>
        </div>

        {view === 'main' && (
          viewMode === 'admin' ? (
            <AdminPanel 
              orders={orders} 
              products={products}
              // Corrected: gasService.updateStatus -> updateOrderStatus and using correct id variable
              onUpdateStatus={async (id, status) => {
                const ok = await gasService.updateOrderStatus(id, status);
                if (ok) fetchAllData();
              }} 
              onRefreshProducts={fetchAllData}
              // Added required props for AdminPanel
              currentSheetUrl={currentSheetUrl}
              onUpdateSheetUrl={setCurrentSheetUrl}
            />
          ) : (
            <CustomerDashboard 
              orders={orders.filter(o => o.userPhone === currentUser.phone)} 
              products={products}
              user={currentUser} 
              onOrderSuccess={async (newOrder) => {
                setIsProcessing(true);
                const res = await gasService.saveOrder(newOrder);
                if (res.success) fetchAllData();
                setIsProcessing(false);
              }} 
            />
          )
        )}
      </main>
    </div>
  );
};

export default App;
