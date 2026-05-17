import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import SalesLog from './components/SalesLog';
import InventoryManager from './components/InventoryManager';
import Reporting from './components/Reporting';
import OrderTracking from './components/OrderTracking';
import { 
  Package, 
  LayoutDashboard, 
  PackagePlus, 
  ShoppingCart, 
  BarChart3, 
  Truck,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';

const SidebarLink = ({ to, icon: Icon, children, onClick }: { to: string, icon: any, children: React.ReactNode, onClick?: () => void }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link 
      to={to} 
      onClick={onClick}
      className={`flex items-center px-4 py-3 rounded-xl transition-all duration-300 group mb-1.5 border border-transparent ${
        isActive 
        ? 'bg-gradient-to-r from-indigo-600 to-accent-violet text-white shadow-lg shadow-indigo-500/25 border-indigo-500/20' 
        : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-100 hover:border-slate-800/40'
      }`}
    >
      <Icon className={`w-5 h-5 mr-3 transition-transform duration-300 ${isActive ? 'text-white' : 'text-slate-400 group-hover:scale-110 group-hover:text-indigo-400'}`} />
      <span className="font-bold text-sm tracking-wide">{children}</span>
    </Link>
  );
};

function App() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  return (
    <Router>
      <div className="min-h-screen bg-[#070b15] flex font-sans text-slate-100 antialiased">
        
        {/* Mobile Sidebar Toggle */}
        <button 
          onClick={() => setSidebarOpen(!isSidebarOpen)}
          className="lg:hidden fixed top-4 left-4 z-50 p-2.5 bg-slate-900 rounded-xl shadow-xl border border-slate-800 text-slate-300 hover:text-white"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Sidebar */}
        <aside className={`
          fixed inset-y-0 left-0 z-40 w-72 bg-slate-950/80 backdrop-blur-xl border-r border-slate-900/80 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="h-full flex flex-col p-6">
            <div className="flex items-center mb-10 px-2 mt-4 lg:mt-0">
              <div className="bg-gradient-to-tr from-indigo-500 to-accent-cyan p-2.5 rounded-xl mr-3 shadow-lg shadow-indigo-500/20">
                <Package className="h-6 w-6 text-slate-950 stroke-[2.5]" />
              </div>
              <div>
                <span className="block font-black text-lg text-white leading-tight tracking-wider uppercase">Pandey</span>
                <span className="block text-[10px] font-black text-accent-cyan uppercase tracking-widest">Electronics</span>
              </div>
            </div>

            <nav className="flex-1">
              <div className="mb-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4">Core Modules</div>
              <SidebarLink to="/" icon={LayoutDashboard} onClick={() => setSidebarOpen(false)}>Dashboard</SidebarLink>
              <SidebarLink to="/inventory" icon={PackagePlus} onClick={() => setSidebarOpen(false)}>Inventory</SidebarLink>
              <SidebarLink to="/sales-log" icon={ShoppingCart} onClick={() => setSidebarOpen(false)}>Sales Entry</SidebarLink>
              
              <div className="mt-8 mb-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4">Supply Chain</div>
              <SidebarLink to="/orders" icon={Truck} onClick={() => setSidebarOpen(false)}>Order Tracking</SidebarLink>
              
              <div className="mt-8 mb-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4">Analytics</div>
              <SidebarLink to="/reports" icon={BarChart3} onClick={() => setSidebarOpen(false)}>Reporting</SidebarLink>
            </nav>

            <div className="mt-auto p-4 bg-slate-900/40 rounded-2xl border border-slate-800/40 backdrop-blur-md">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-accent-cyan flex items-center justify-center text-white font-black text-xs mr-3 shadow-md shadow-indigo-500/10">PE</div>
                <div>
                  <div className="text-sm font-bold text-white tracking-wide">Pandey Admin</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Store Manager</div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Overlay for mobile sidebar */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 w-full min-w-0 overflow-auto">
          <div className="max-w-6xl mx-auto p-6 lg:p-10">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/inventory" element={<InventoryManager />} />
              <Route path="/sales-log" element={<SalesLog />} />
              <Route path="/reports" element={<Reporting />} />
              <Route path="/orders" element={<OrderTracking />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
