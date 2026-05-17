import { useState, useEffect } from 'react';
import { CheckCircle2, ShoppingCart, Loader2, Package } from 'lucide-react';
import axios from 'axios';

interface InventoryItem {
  id: number;
  item_name: string;
  sku: string;
  current_stock: number;
}

const SalesLog = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number | ''>('');
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/inventory');
        setItems(response.data);
      } catch (error) {
        // Fallback for visual mock testing
        setItems([
          { id: 1, item_name: "Ceiling Fan 48''", sku: "FAN-48-WH", current_stock: 12 },
          { id: 2, item_name: "Copper Wire 2.5mm", sku: "WR-CU-25", current_stock: 4 },
          { id: 3, item_name: "LED Bulb 9W", sku: "BLB-LED-9W", current_stock: 45 },
          { id: 4, item_name: "Refrigerator 250L", sku: "REF-250-SL", current_stock: 2 },
        ]);
      }
    };
    fetchInventory();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || !quantity) return;

    setIsSubmitting(true);
    setStatus(null);

    try {
      await axios.post('http://localhost:8000/api/sales', {
        inventory_id: Number(selectedItem),
        quantity_sold: Number(quantity)
      });
      
      setStatus({ type: 'success', message: 'Sale logged successfully! Inventory updated.' });
      setSelectedItem('');
      setQuantity('');
      
      const response = await axios.get('http://localhost:8000/api/inventory');
      setItems(response.data);
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || 'Failed to log sale. Please check available stock levels.';
      setStatus({ type: 'error', message: errorMsg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedItemData = items.find(i => i.id === Number(selectedItem));

  return (
    <div className="max-w-2xl mx-auto py-8 animate-fade-in-up">
      <div className="glass-card rounded-3xl overflow-hidden relative group border border-white/5">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20 opacity-30 group-hover:opacity-50 transition-opacity duration-700"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -ml-20 -mb-20 opacity-30 group-hover:opacity-50 transition-opacity duration-700"></div>
        
        <div className="relative z-10 bg-gradient-to-br from-indigo-950/80 to-slate-950/90 px-8 py-10 text-white text-center border-b border-slate-900">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-500/10 backdrop-blur-md rounded-2xl mb-6 shadow-xl border border-indigo-500/20 transform hover:scale-105 transition-transform duration-300">
            <ShoppingCart className="w-10 h-10 text-indigo-400 drop-shadow-[0_0_15px_rgba(99,102,241,0.3)]" />
          </div>
          <h2 className="text-3xl font-black tracking-wide text-white uppercase">Daily Sales Logging</h2>
          <p className="text-slate-400 mt-3 font-semibold text-sm max-w-md mx-auto">Log your completed customer sales to update real-time stock levels instantly.</p>
        </div>

        <div className="p-8 sm:p-12 relative z-10 bg-transparent">
          {status && (
            <div className={`p-4 rounded-xl mb-8 flex items-start animate-fade-in-up border backdrop-blur-sm shadow-md ${status.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-pink-500/10 text-pink-400 border-pink-500/20'}`}>
              {status.type === 'success' && <CheckCircle2 className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5 text-emerald-400" />}
              <p className="font-bold">{status.message}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="group">
              <label className="block text-xs font-black text-slate-400 mb-2.5 uppercase tracking-widest">Select Item Sold</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Package className="h-5 w-5 text-slate-500 transition-colors" />
                </div>
                <select 
                  required
                  className="block w-full pl-12 pr-10 py-4 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all appearance-none font-bold text-sm"
                  value={selectedItem}
                  onChange={(e) => setSelectedItem(Number(e.target.value))}
                >
                  <option value="" disabled className="bg-slate-950 text-slate-500 font-bold">-- Search and choose product --</option>
                  {items.map(item => (
                    <option key={item.id} value={item.id} disabled={item.current_stock === 0} className="bg-slate-950 text-slate-100 font-semibold py-3">
                      {item.item_name} (SKU: {item.sku}) - {item.current_stock} available
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
                  <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>

            <div className="group">
              <label className="block text-xs font-black text-slate-400 mb-2.5 uppercase tracking-widest">Quantity Sold Today</label>
              <div className="relative">
                <input 
                  type="number" 
                  required
                  min="1"
                  max={selectedItemData ? selectedItemData.current_stock : undefined}
                  className="block w-full px-5 py-4 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all font-black text-lg"
                  placeholder="e.g. 5"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value) || '')}
                />
                {selectedItemData && (
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <span className="text-[10px] font-black text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">Max Available: {selectedItemData.current_stock}</span>
                  </div>
                )}
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting || !selectedItem || !quantity}
              className="w-full bg-gradient-to-r from-indigo-600 to-accent-violet hover:from-indigo-500 hover:to-indigo-600 text-white font-black text-base py-4.5 px-6 rounded-xl shadow-lg shadow-indigo-500/10 active:scale-[0.98] border border-indigo-500/25 transition-all flex justify-center items-center overflow-hidden relative group/btn"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                  Updating Ledger Database...
                </>
              ) : (
                'Log Sale & Update Inventory'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SalesLog;
