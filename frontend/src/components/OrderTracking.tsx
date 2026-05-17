import { useState, useEffect } from 'react';
import { Clock, CheckCircle2, Plus, X } from 'lucide-react';
import axios from 'axios';

interface PurchaseOrder {
  id: number;
  inventory_id: number;
  item_name: string;
  quantity_ordered: number;
  order_date: string;
  expected_delivery_date: string;
  actual_delivery_date: string | null;
  status: 'Pending' | 'Received';
  remarks: string | null;
  vendor_name: string;
}

interface InventoryItem {
  id: number;
  item_name: string;
  sku: string;
}

const OrderTracking = () => {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [showModal, setShowModal] = useState<'create' | 'receive' | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Create Order State
  const [newOrder, setNewOrder] = useState({
    inventory_id: 0,
    quantity_ordered: 0,
    expected_delivery_date: '',
    vendor_name: ''
  });

  // Receive Order State
  const [receiveDetails, setReceiveDetails] = useState({
    actual_delivery_date: new Date().toISOString().split('T')[0],
    remarks: ''
  });

  useEffect(() => {
    fetchOrders();
    fetchInventory();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/orders');
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch orders', err);
    }
  };

  const fetchInventory = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/inventory');
      setInventory(res.data);
    } catch (err) {
      console.error('Failed to fetch inventory', err);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('http://localhost:8000/api/orders', newOrder);
      setShowModal(null);
      fetchOrders();
      setNewOrder({ inventory_id: 0, quantity_ordered: 0, expected_delivery_date: '', vendor_name: '' });
    } catch (err) {
      console.error('Failed to create order', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReceiveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setLoading(true);
    try {
      await axios.patch(`http://localhost:8000/api/orders/${selectedOrder.id}/receive`, receiveDetails);
      setShowModal(null);
      fetchOrders();
      setReceiveDetails({ actual_delivery_date: new Date().toISOString().split('T')[0], remarks: '' });
    } catch (err) {
      console.error('Failed to receive order', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight uppercase">Order Tracking</h1>
          <p className="text-slate-400 font-semibold text-sm mt-1">Manage vendor procurement, supply chain schedules, and order receipts.</p>
        </div>
        
        <button 
          onClick={() => setShowModal('create')}
          className="bg-gradient-to-r from-indigo-600 to-accent-violet hover:from-indigo-500 hover:to-indigo-600 text-white px-6 py-3.5 rounded-xl font-black text-sm flex items-center shadow-lg shadow-indigo-500/10 active:scale-95 border border-indigo-500/25 transition-all"
        >
          <Plus className="w-5 h-5 mr-2" />
          Place New Order
        </button>
      </div>

      {/* Orders List */}
      <div className="glass-card rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-900 bg-slate-950/20">
          <h2 className="text-lg font-black tracking-wide text-white uppercase">Procurement Ledger</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-900 bg-slate-950/40">
                <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Order ID</th>
                <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Product & SKU</th>
                <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Quantity</th>
                <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Expected By</th>
                <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4.5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/60 bg-transparent">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-950/30 transition-colors">
                  <td className="px-6 py-5">
                    <div className="text-sm font-black text-white">PO-{order.id.toString().padStart(4, '0')}</div>
                    <div className="text-xs text-slate-500 font-bold mt-0.5">{order.order_date}</div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="font-black text-white text-base">{order.item_name}</div>
                    <div className="text-xs text-indigo-400 font-bold mt-0.5">Vendor: {order.vendor_name}</div>
                  </td>
                  <td className="px-6 py-5 font-black text-white text-right text-base">{order.quantity_ordered}</td>
                  <td className="px-6 py-5 text-sm font-bold text-slate-300">{order.expected_delivery_date}</td>
                  <td className="px-6 py-5">
                    {order.status === 'Pending' ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-black bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5 mr-1.5" />
                        Pending
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                        Received
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-5 text-right">
                    {order.status === 'Pending' ? (
                      <button 
                        onClick={() => { setSelectedOrder(order); setShowModal('receive'); }}
                        className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 font-black text-xs px-3.5 py-2 rounded-xl transition-all"
                      >
                        Log Receipt
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500 font-bold italic">Arrived {order.actual_delivery_date}</span>
                    )}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center text-slate-500 font-bold tracking-wide">No purchase orders in database.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Order Modal */}
      {showModal === 'create' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md" onClick={() => setShowModal(null)} />
          <div className="relative bg-slate-950 border border-slate-900 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-fade-in-up">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6 border-b border-slate-900 pb-4">
                <h3 className="text-lg font-black tracking-wide text-white uppercase">Place New Order</h3>
                <button onClick={() => setShowModal(null)} className="text-slate-500 hover:text-slate-300 transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <form onSubmit={handleCreateOrder} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Select Product</label>
                  <div className="relative">
                    <select 
                      required
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 outline-none font-bold text-sm appearance-none"
                      value={newOrder.inventory_id}
                      onChange={(e) => setNewOrder({...newOrder, inventory_id: Number(e.target.value)})}
                    >
                      <option value="" className="text-slate-500">-- Choose SKU --</option>
                      {inventory.map(item => (
                        <option key={item.id} value={item.id} className="bg-slate-950 text-white">{item.item_name} ({item.sku})</option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
                      <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Quantity</label>
                    <input 
                      type="number" required min="1"
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 outline-none font-black text-sm"
                      value={newOrder.quantity_ordered || ''}
                      onChange={(e) => setNewOrder({...newOrder, quantity_ordered: Number(e.target.value)})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Expected By</label>
                    <input 
                      type="date" required
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 outline-none font-bold text-sm"
                      value={newOrder.expected_delivery_date}
                      onChange={(e) => setNewOrder({...newOrder, expected_delivery_date: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Vendor Name</label>
                  <input 
                    type="text" required placeholder="Distributor/Supplier..."
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 outline-none font-bold text-sm"
                    value={newOrder.vendor_name}
                    onChange={(e) => setNewOrder({...newOrder, vendor_name: e.target.value})}
                  />
                </div>

                <button 
                  type="submit" disabled={loading}
                  className="w-full bg-gradient-to-r from-indigo-600 to-accent-violet hover:from-indigo-500 hover:to-indigo-600 text-white font-black py-4.5 rounded-xl shadow-lg shadow-indigo-500/10 active:scale-[0.98] border border-indigo-500/25 transition-all mt-4"
                >
                  {loading ? 'Submitting Order...' : 'Submit Purchase Order'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Log Receipt Modal */}
      {showModal === 'receive' && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md" onClick={() => setShowModal(null)} />
          <div className="relative bg-slate-950 border border-slate-900 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-fade-in-up">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6 border-b border-slate-900 pb-4">
                <h3 className="text-lg font-black tracking-wide text-white uppercase">Log Order Receipt</h3>
                <button onClick={() => setShowModal(null)} className="text-slate-500 hover:text-slate-300 transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="mb-6 p-4 bg-slate-900/60 rounded-2xl border border-slate-800/80">
                <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1.5">Confirming Receipt For</div>
                <div className="text-lg font-black text-white">{selectedOrder.item_name}</div>
                <div className="text-xs font-bold text-slate-400">Order Quantity: <span className="text-slate-200 font-black">{selectedOrder.quantity_ordered} units</span></div>
              </div>
              
              <form onSubmit={handleReceiveOrder} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Actual Date Received</label>
                  <input 
                    type="date" required
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 outline-none font-bold text-sm"
                    value={receiveDetails.actual_delivery_date}
                    onChange={(e) => setReceiveDetails({...receiveDetails, actual_delivery_date: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Remarks / Notes</label>
                  <textarea 
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 outline-none font-bold text-sm"
                    placeholder="E.g. Received in excellent condition..."
                    value={receiveDetails.remarks}
                    onChange={(e) => setReceiveDetails({...receiveDetails, remarks: e.target.value})}
                  />
                </div>

                <button 
                  type="submit" disabled={loading}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-500 text-white font-black py-4.5 rounded-xl shadow-lg shadow-emerald-500/10 active:scale-[0.98] border border-emerald-500/25 transition-all mt-4"
                >
                  {loading ? 'Confirming Arrival...' : 'Confirm Stock Received'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderTracking;
