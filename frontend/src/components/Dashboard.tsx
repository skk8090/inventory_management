import { useState, useEffect } from 'react';
import { 
  PackageSearch, 
  TrendingUp, 
  Search, 
  MinusCircle, 
  PlusCircle, 
  CreditCard, 
  Banknote, 
  Smartphone,
  Package
} from 'lucide-react';
import axios from 'axios';

interface InventoryItem {
  id: number;
  item_name: string;
  brand: string;
  variant: string;
  sku: string;
  current_stock: number;
  unit: string;
  selling_price: number;
  min_stock_threshold: number;
}

const Dashboard = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'UPI' | 'Credit'>('Cash');
  const [stats, setStats] = useState({
    totalValue: 0,
    totalItems: 0,
    lowStockCount: 0
  });

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/inventory');
      const data = response.data;
      setInventory(data);
      
      const totalItems = data.reduce((acc: number, curr: any) => acc + curr.current_stock, 0);
      const totalValue = data.reduce((acc: number, curr: any) => acc + (curr.current_stock * curr.selling_price), 0);
      const lowStockCount = data.filter((item: any) => item.current_stock <= item.min_stock_threshold).length;
      
      setStats({ totalItems, totalValue, lowStockCount });
    } catch (error) {
      console.error("Error fetching inventory", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFastSale = async (id: number, quantity: number) => {
    try {
      await axios.post('http://localhost:8000/api/inventory/fast-sale', {
        inventory_id: id,
        quantity: quantity,
        payment_mode: paymentMode
      });
      fetchInventory();
    } catch (error) {
      console.error("Fast sale failed", error);
      alert("Error logging sale. Check stock levels.");
    }
  };

  const filteredInventory = inventory.filter(item => 
    item.item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 animate-pulse">
        <PackageSearch className="w-16 h-16 text-indigo-500 animate-bounce mb-6" />
        <h2 className="text-2xl font-black tracking-widest text-white uppercase">Pandey Electronics</h2>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">Loading Premium Inventory Suite...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in-up pb-20">
      
      {/* Dashboard Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase">
            Pandey <span className="text-accent-cyan">Electronics</span>
          </h1>
          <p className="text-sm font-semibold text-slate-400 mt-1">Real-time Retail Inventory & Daily End-of-Day Sales Engine</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Live SQLite Mode</span>
        </div>
      </div>

      {/* Smart Search Engine - High Priority UI */}
      <div className="relative group max-w-4xl mx-auto pt-4">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-accent-cyan rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative glass rounded-2xl flex items-center px-6 py-4 shadow-2xl border border-slate-800/80">
          <Search className="w-6 h-6 text-slate-400 mr-4" />
          <input 
            type="text" 
            placeholder="Quick Search: Type Brand (Havells), Item (1.5mm Wire), or SKU..."
            className="bg-transparent border-none outline-none w-full text-lg font-bold text-white placeholder-slate-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="flex gap-2.5 ml-4 border-l border-slate-800 pl-4">
             <button 
                onClick={() => setPaymentMode('Cash')}
                className={`p-2 rounded-xl transition-all ${paymentMode === 'Cash' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm shadow-emerald-500/5' : 'text-slate-500 border border-transparent hover:text-slate-300'}`}
                title="Cash Mode"
             >
                <Banknote className="w-5 h-5" />
             </button>
             <button 
                onClick={() => setPaymentMode('UPI')}
                className={`p-2 rounded-xl transition-all ${paymentMode === 'UPI' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-sm shadow-cyan-500/5' : 'text-slate-500 border border-transparent hover:text-slate-300'}`}
                title="UPI Mode"
             >
                <Smartphone className="w-5 h-5" />
             </button>
             <button 
                onClick={() => setPaymentMode('Credit')}
                className={`p-2 rounded-xl transition-all ${paymentMode === 'Credit' ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20 shadow-sm shadow-pink-500/5' : 'text-slate-500 border border-transparent hover:text-slate-300'}`}
                title="Credit/Udhaar Mode"
             >
                <CreditCard className="w-5 h-5" />
             </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Stock Value Card */}
        <div className="glass-card p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-colors"></div>
          <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Total Stock Value</div>
          <div className="text-3xl font-black text-white tracking-tight">
             ₹{stats.totalValue.toLocaleString('en-IN')}
          </div>
          <div className="mt-3 flex items-center text-xs font-bold text-emerald-400">
            <TrendingUp className="w-3.5 h-3.5 mr-1" /> Estimated Realization
          </div>
        </div>

        {/* Inventory Health Card */}
        <div className="glass-card p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/10 transition-colors"></div>
          <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Inventory Health</div>
          <div className="text-3xl font-black text-white tracking-tight">
             {stats.totalItems.toFixed(1)} <span className="text-sm font-semibold text-slate-400 uppercase">{inventory[0]?.unit || 'Units'}</span>
          </div>
          <div className="mt-3 flex items-center text-xs font-bold text-indigo-400">
             Across {inventory.length} Active SKUs
          </div>
        </div>

        {/* Stock Alerts Card */}
        <div className="glass-card p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 rounded-full blur-2xl group-hover:bg-pink-500/10 transition-colors"></div>
          <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Stock Alerts</div>
          <div className="text-3xl font-black text-pink-500 tracking-tight">
             {stats.lowStockCount}
          </div>
          <div className="mt-3 flex items-center text-[10px] font-black uppercase text-pink-400 bg-pink-500/10 w-fit px-2.5 py-1 rounded-lg border border-pink-500/20 tracking-wider">
             Action Required
          </div>
        </div>
      </div>

      {/* Action-Oriented Inventory List */}
      <div className="glass-card rounded-3xl overflow-hidden border border-white/5 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-900 bg-slate-950/40">
                <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Brand & Product</th>
                <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Pricing</th>
                <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Current Stock</th>
                <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Quick Actions (Log Sale)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/60 bg-transparent">
              {filteredInventory.map((item) => {
                const isLow = item.current_stock <= item.min_stock_threshold;
                return (
                  <tr key={item.id} className="hover:bg-slate-950/30 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center">
                        <div className={`p-3 rounded-xl mr-4 border transition-colors ${isLow ? 'bg-pink-500/5 text-pink-400 border-pink-500/20' : 'bg-slate-900/60 text-slate-400 border-slate-800'}`}>
                          <Package className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-[10px] font-black text-indigo-400 uppercase mb-0.5 tracking-wider">{item.brand}</div>
                          <div className="font-bold text-white tracking-wide text-base">{item.item_name}</div>
                          <div className="text-xs text-slate-400 font-semibold tracking-wide">{item.variant} | SKU: <span className="text-slate-300 font-bold">{item.sku}</span></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="font-black text-white text-base">₹{item.selling_price.toLocaleString('en-IN')}</div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">per {item.unit}</div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className={`text-2xl font-black ${isLow ? 'text-pink-500 drop-shadow-[0_0_15px_rgba(236,72,153,0.15)]' : 'text-white'}`}>
                        {item.current_stock}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{item.unit}</div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-3.5">
                        <button 
                          onClick={() => handleFastSale(item.id, 1)}
                          className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-accent-violet hover:from-indigo-500 hover:to-indigo-600 text-white px-4.5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/10 active:scale-95 border border-indigo-500/25 transition-all"
                        >
                          <MinusCircle className="w-4 h-4" />
                          Log 1 Sale
                        </button>
                        <div className="h-8 w-px bg-slate-800/80"></div>
                        <button 
                          onClick={() => {/* Open edit modal */}}
                          className="p-2.5 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-xl transition-all border border-transparent hover:border-indigo-500/10"
                        >
                          <PlusCircle className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredInventory.length === 0 && (
            <div className="py-24 text-center">
              <PackageSearch className="w-16 h-16 text-slate-700 mx-auto mb-4" />
              <p className="text-slate-400 font-bold tracking-wide">No items found matching your search criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
