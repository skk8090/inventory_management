import { useState, useEffect } from 'react';
import { CheckCircle2, PackagePlus, ArrowDownToLine, MapPin, User } from 'lucide-react';
import axios from 'axios';

interface InventoryItem {
  id: number;
  item_name: string;
  sku: string;
  current_stock: number;
  selling_price: number;
}

const InventoryManager = () => {
  const [activeTab, setActiveTab] = useState<'new-item' | 'inward-stock'>('inward-stock');
  
  // Inward Stock State
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<number | ''>('');
  const [receiveQuantity, setReceiveQuantity] = useState<number | ''>('');
  const [receiveDate, setReceiveDate] = useState<string>('');
  const [vendorName, setVendorName] = useState<string>('');
  
  // New Item State
  const [newItem, setNewItem] = useState({
    item_name: '',
    sku: '',
    godown_location: '',
    current_stock: 0,
    min_stock_threshold: 5,
    selling_price: 0,
    purchase_price: 0,
    category_id: 1
  });

  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/inventory');
      setItems(response.data);
    } catch (error) {
      console.error('Failed to fetch inventory:', error);
    }
  };

  const handleInwardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || !receiveQuantity) return;

    setIsSubmitting(true);
    setStatus(null);

    try {
      await axios.post('http://localhost:8000/api/inward', {
        inventory_id: Number(selectedItem),
        quantity_received: Number(receiveQuantity),
        receive_date: receiveDate || undefined,
        vendor_name: vendorName || undefined
      });
      
      setStatus({ type: 'success', message: 'Stock received successfully!' });
      setSelectedItem('');
      setReceiveQuantity('');
      setReceiveDate('');
      setVendorName('');
      fetchInventory();
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || 'Failed to receive stock.';
      setStatus({ type: 'error', message: errorMsg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNewItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    try {
      await axios.post('http://localhost:8000/api/inventory', newItem);
      
      setStatus({ type: 'success', message: 'New item added successfully!' });
      setNewItem({
        item_name: '',
        sku: '',
        godown_location: '',
        current_stock: 0,
        min_stock_threshold: 5,
        selling_price: 0,
        purchase_price: 0,
        category_id: 1
      });
      fetchInventory();
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || 'Failed to add item.';
      setStatus({ type: 'error', message: errorMsg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-4 animate-fade-in-up">
      <div className="glass-card rounded-3xl overflow-hidden border border-white/5 shadow-2xl">
        
        {/* Header Tabs */}
        <div className="flex border-b border-slate-900 bg-slate-950/40">
          <button 
            type="button"
            className={`flex-1 py-5 text-center font-black text-xs uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 outline-none ${activeTab === 'inward-stock' ? 'text-indigo-400 bg-slate-900/40 border-b-2 border-indigo-500 shadow-inner' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-950/20'}`}
            onClick={() => { setActiveTab('inward-stock'); setStatus(null); }}
          >
            <ArrowDownToLine className="w-4 h-4" />
            Quick Receive
          </button>
          <button 
            type="button"
            className={`flex-1 py-5 text-center font-black text-xs uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 outline-none ${activeTab === 'new-item' ? 'text-indigo-400 bg-slate-900/40 border-b-2 border-indigo-500 shadow-inner' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-950/20'}`}
            onClick={() => { setActiveTab('new-item'); setStatus(null); }}
          >
            <PackagePlus className="w-4 h-4" />
            Add New SKU
          </button>
        </div>

        <div className="p-8 sm:p-10 bg-transparent">
          {status && (
            <div className={`p-4 rounded-xl mb-8 flex items-start animate-fade-in-up border backdrop-blur-sm shadow-md ${status.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-pink-500/10 text-pink-400 border-pink-500/20'}`}>
              {status.type === 'success' && <CheckCircle2 className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5 text-emerald-400" />}
              <p className="font-bold text-sm">{status.message}</p>
            </div>
          )}

          {activeTab === 'inward-stock' ? (
            <form onSubmit={handleInwardSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Select Item</label>
                <div className="relative">
                  <select 
                    required
                    className="block w-full px-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all font-bold text-sm appearance-none"
                    value={selectedItem}
                    onChange={(e) => setSelectedItem(Number(e.target.value))}
                  >
                    <option value="" disabled className="bg-slate-950 text-slate-500 font-bold">-- Choose a product to receive --</option>
                    {items.map(item => (
                      <option key={item.id} value={item.id} className="bg-slate-950 text-slate-100 font-semibold py-2">
                        {item.item_name} (SKU: {item.sku})
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
                    <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Quantity Received</label>
                  <input 
                    type="number" required min="1"
                    className="block w-full px-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all font-black text-lg"
                    placeholder="0"
                    value={receiveQuantity}
                    onChange={(e) => setReceiveQuantity(Number(e.target.value) || '')}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Date Received</label>
                  <div className="relative">
                    <input 
                      type="date" required
                      className="block w-full px-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all font-bold text-sm"
                      value={receiveDate}
                      onChange={(e) => setReceiveDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Vendor / Distributor</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="text" required
                    className="block w-full pl-11 pr-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all font-bold text-sm"
                    placeholder="E.g. Havells Distribution Center"
                    value={vendorName}
                    onChange={(e) => setVendorName(e.target.value)}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting || !selectedItem || !receiveQuantity}
                className="w-full bg-gradient-to-r from-indigo-600 to-accent-violet hover:from-indigo-500 hover:to-indigo-600 text-white font-black py-4.5 rounded-xl shadow-lg shadow-indigo-500/10 active:scale-[0.98] border border-indigo-500/25 transition-all mt-4"
              >
                {isSubmitting ? 'Syncing with Ledger...' : 'Confirm Stock Arrival'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleNewItemSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Item Name</label>
                  <input 
                    type="text" required
                    className="w-full px-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all font-bold text-sm"
                    placeholder="e.g. Havells 1.5sqmm Red Wire"
                    value={newItem.item_name}
                    onChange={(e) => setNewItem({...newItem, item_name: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">SKU / Serial</label>
                  <input 
                    type="text" required
                    className="w-full px-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all font-black uppercase tracking-wider text-sm"
                    placeholder="HAV-15-RD"
                    value={newItem.sku}
                    onChange={(e) => setNewItem({...newItem, sku: e.target.value.toUpperCase()})}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Godown Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" required
                      className="w-full pl-11 pr-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all font-bold text-sm"
                      placeholder="E.g. Aisle 3, Shelf B"
                      value={newItem.godown_location}
                      onChange={(e) => setNewItem({...newItem, godown_location: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Selling Price (₹)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-slate-500">₹</span>
                    <input 
                      type="number" required min="0"
                      className="w-full pl-9 pr-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all font-black text-sm"
                      value={newItem.selling_price || ''}
                      onChange={(e) => setNewItem({...newItem, selling_price: Number(e.target.value)})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Purchase Price (₹)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-slate-500">₹</span>
                    <input 
                      type="number" required min="0"
                      className="w-full pl-9 pr-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all font-black text-sm"
                      value={newItem.purchase_price || ''}
                      onChange={(e) => setNewItem({...newItem, purchase_price: Number(e.target.value)})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Initial Stock</label>
                  <input 
                    type="number" min="0" required
                    className="w-full px-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all font-black text-sm"
                    value={newItem.current_stock}
                    onChange={(e) => setNewItem({...newItem, current_stock: Number(e.target.value)})}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Min. Threshold</label>
                  <input 
                    type="number" min="0" required
                    className="w-full px-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-0 transition-all font-black text-sm"
                    value={newItem.min_stock_threshold}
                    onChange={(e) => setNewItem({...newItem, min_stock_threshold: Number(e.target.value)})}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting || !newItem.item_name || !newItem.sku}
                className="w-full bg-gradient-to-r from-indigo-600 to-accent-violet hover:from-indigo-500 hover:to-indigo-600 text-white font-black py-4.5 rounded-xl shadow-lg shadow-indigo-500/10 active:scale-[0.98] border border-indigo-500/25 transition-all mt-4"
              >
                {isSubmitting ? 'Registering SKU...' : 'Add Product to Inventory'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryManager;
