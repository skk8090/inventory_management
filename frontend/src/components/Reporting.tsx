import { useState, useEffect } from 'react';
import { ArrowDownToLine, Calendar, Search, TrendingUp, DollarSign, Package } from 'lucide-react';
import axios from 'axios';

interface DailySale {
  date: string;
  product_name: string;
  total_quantity: number;
  total_revenue: number;
}

interface InwardHistory {
  receive_date: string;
  product_name: string;
  quantity_received: number;
  vendor_name: string;
}

const Reporting = () => {
  const [activeReport, setActiveReport] = useState<'sales' | 'inward'>('sales');
  const [salesData, setSalesData] = useState<DailySale[]>([]);
  const [inwardData, setInwardData] = useState<InwardHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, [activeReport]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeReport === 'sales') {
        const res = await axios.get('http://localhost:8000/api/sales/daily');
        setSalesData(res.data);
      } else {
        const res = await axios.get('http://localhost:8000/api/inward/history');
        setInwardData(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch report data', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredSales = salesData.filter(item => 
    item.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.date.includes(searchTerm)
  );

  const filteredInward = inwardData.filter(item => 
    item.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.vendor_name && item.vendor_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    item.receive_date.includes(searchTerm)
  );

  const totalRevenue = salesData.reduce((acc, curr) => acc + curr.total_revenue, 0);
  const totalItemsSold = salesData.reduce((acc, curr) => acc + curr.total_quantity, 0);

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight uppercase">Analytics & Reporting</h1>
          <p className="text-slate-400 font-semibold text-sm mt-1">Real-time ledger insights into shop revenue and inward operations.</p>
        </div>
        
        <div className="flex bg-slate-950 p-1.5 rounded-xl shadow-lg border border-slate-900">
          <button 
            onClick={() => { setActiveReport('sales'); setSearchTerm(''); }}
            className={`px-5 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center gap-2 ${activeReport === 'sales' ? 'bg-gradient-to-r from-indigo-600 to-accent-violet text-white shadow-md border border-indigo-500/20' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <TrendingUp className="w-4 h-4" />
            Daily Sales
          </button>
          <button 
            onClick={() => { setActiveReport('inward'); setSearchTerm(''); }}
            className={`px-5 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center gap-2 ${activeReport === 'inward' ? 'bg-gradient-to-r from-indigo-600 to-accent-violet text-white shadow-md border border-indigo-500/20' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <ArrowDownToLine className="w-4 h-4" />
            Inward Log
          </button>
        </div>
      </div>

      {activeReport === 'sales' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Revenue */}
          <div className="glass-card p-6 rounded-3xl border border-white/5 shadow-xl relative overflow-hidden group">
            <div className="bg-emerald-500/10 w-12 h-12 rounded-xl flex items-center justify-center text-emerald-400 border border-emerald-500/25 mb-4 shadow-lg shadow-emerald-500/5">
              <DollarSign className="w-6 h-6" />
            </div>
            <div className="text-3xl font-black text-white tracking-tight">₹{totalRevenue.toLocaleString('en-IN')}</div>
            <div className="text-xs font-black text-slate-500 uppercase tracking-widest mt-1">Total Revenue</div>
          </div>
          
          {/* Items Sold */}
          <div className="glass-card p-6 rounded-3xl border border-white/5 shadow-xl relative overflow-hidden group">
            <div className="bg-indigo-500/10 w-12 h-12 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-500/25 mb-4 shadow-lg shadow-indigo-500/5">
              <Package className="w-6 h-6" />
            </div>
            <div className="text-3xl font-black text-white tracking-tight">{totalItemsSold}</div>
            <div className="text-xs font-black text-slate-500 uppercase tracking-widest mt-1">Items Sold</div>
          </div>

          {/* Days Tracked */}
          <div className="glass-card p-6 rounded-3xl border border-white/5 shadow-xl relative overflow-hidden group">
            <div className="bg-pink-500/10 w-12 h-12 rounded-xl flex items-center justify-center text-pink-400 border border-pink-500/25 mb-4 shadow-lg shadow-pink-500/5">
              <Calendar className="w-6 h-6" />
            </div>
            <div className="text-3xl font-black text-white tracking-tight">{salesData.length}</div>
            <div className="text-xs font-black text-slate-500 uppercase tracking-widest mt-1">Days Tracked</div>
          </div>
        </div>
      )}

      {/* Table Section */}
      <div className="glass-card rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-950/20">
          <h2 className="text-lg font-black tracking-wide text-white uppercase">
            {activeReport === 'sales' ? 'Detailed Sales Ledger' : 'Chronological Inward Log'}
          </h2>
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Filter by product or date..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950/70 border border-slate-800 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-indigo-500 outline-none placeholder-slate-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeReport === 'sales' ? (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-900 bg-slate-950/40">
                  <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Date</th>
                  <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Product Name</th>
                  <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Quantity Sold</th>
                  <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 bg-transparent">
                {filteredSales.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-950/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-400 text-sm">{item.date}</td>
                    <td className="px-6 py-4 font-black text-white text-base">{item.product_name}</td>
                    <td className="px-6 py-4 font-bold text-white text-right text-base">{item.total_quantity}</td>
                    <td className="px-6 py-4 font-black text-emerald-400 text-right text-base">₹{item.total_revenue.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
                {filteredSales.length === 0 && !loading && (
                  <tr>
                    <td colSpan={4} className="px-6 py-16 text-center text-slate-500 font-bold tracking-wide">No sales ledger records found matching your search filters.</td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-900 bg-slate-950/40">
                  <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Arrival Date</th>
                  <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Product Name</th>
                  <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Quantity Received</th>
                  <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Vendor / Distributor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 bg-transparent">
                {filteredInward.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-950/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-400 text-sm">{item.receive_date}</td>
                    <td className="px-6 py-4 font-black text-white text-base">{item.product_name}</td>
                    <td className="px-6 py-4 font-black text-indigo-400 text-right text-base">{item.quantity_received}</td>
                    <td className="px-6 py-4 font-bold text-slate-300">{item.vendor_name || 'N/A'}</td>
                  </tr>
                ))}
                {filteredInward.length === 0 && !loading && (
                  <tr>
                    <td colSpan={4} className="px-6 py-16 text-center text-slate-500 font-bold tracking-wide">No stock inward records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reporting;
