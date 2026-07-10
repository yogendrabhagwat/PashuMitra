import { useState } from 'react';
import { useInventory } from '../hooks/useInventory';
import { 
  Plus, Search, Filter, AlertTriangle, Landmark, 
  ShoppingBag, ClipboardList, Layers, User, X, Sparkles, Calendar, DollarSign
} from 'lucide-react';

export default function InventoryPage() {
  const { 
    useInventoryItemsQuery, useTransactionHistoryQuery,
    createItem, logTransaction,
    isCreatingItem, isLoggingTransaction,
    createItemError, transactionError
  } = useInventory();

  // Tab State
  const [activeTab, setActiveTab] = useState<'stock' | 'history'>('stock');

  // Filter state
  const [categoryFilter, setCategoryFilter] = useState<string>('');

  // Drawers/Modals Toggles
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isTxDrawerOpen, setIsTxDrawerOpen] = useState(false);

  // Form State: Create Item
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('FEED');
  const [itemUnit, setItemUnit] = useState('kg');
  const [itemReorder, setItemReorder] = useState('10.0');

  // Form State: Log Transaction
  const [txItemId, setTxItemId] = useState('');
  const [txType, setTxType] = useState('STOCK_IN');
  const [txQty, setTxQty] = useState('');
  const [txCost, setTxCost] = useState('');
  const [txRef, setTxRef] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0]);

  // Load Queries
  const { data: items, isLoading: isLoadingItems } = useInventoryItemsQuery(categoryFilter || undefined);
  const { data: transactions, isLoading: isLoadingTx } = useTransactionHistoryQuery(txItemId || undefined);

  // Submit Handlers
  const handleCreateItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName || !itemCategory || !itemUnit || !itemReorder) return;

    createItem({
      name: itemName,
      category: itemCategory as any,
      unit: itemUnit,
      reorderLevel: Number(itemReorder)
    }, {
      onSuccess: () => {
        setIsItemModalOpen(false);
        setItemName('');
        setItemUnit('kg');
        setItemReorder('10.0');
      }
    });
  };

  const handleLogTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txItemId || !txType || !txQty || !txDate) return;

    logTransaction({
      inventoryItemId: txItemId,
      type: txType,
      quantity: Number(txQty),
      cost: txCost ? Number(txCost) : undefined,
      transactionDate: new Date(txDate).toISOString(),
      reference: txRef || undefined
    }, {
      onSuccess: () => {
        setIsTxDrawerOpen(false);
        setTxItemId('');
        setTxQty('');
        setTxCost('');
        setTxRef('');
      }
    });
  };

  return (
    <div className="space-y-6 relative min-h-[85vh]">
      
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-900 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Inventory stock Ledger</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Track feeds, veterinary medicines, vaccinations, and equipment stock levels</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsItemModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white font-bold text-xs cursor-pointer transition-colors"
          >
            <Plus size={14} /> Add Catalog Item
          </button>
          <button
            onClick={() => setIsTxDrawerOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs cursor-pointer shadow-lg transition-colors"
          >
            <Plus size={16} /> Log Stock Change
          </button>
        </div>
      </div>

      {/* 2. Tab Switcher */}
      <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-900 max-w-sm">
        <button
          onClick={() => setActiveTab('stock')}
          className={`flex-1 text-center py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeTab === 'stock' ? 'bg-emerald-500 text-black shadow' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Stock Balance Ledger
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 text-center py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeTab === 'history' ? 'bg-emerald-500 text-black shadow' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Audit History Logs
        </button>
      </div>

      {/* ==========================================
          TAB CONTENT: STOCK BALANCE LEDGER
          ========================================== */}
      {activeTab === 'stock' && (
        <div className="space-y-4">
          {/* Category Filter */}
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-zinc-900/40 border border-zinc-850">
            <span className="text-xs font-bold text-zinc-500">Filter category:</span>
            <div className="flex gap-2 flex-wrap">
              {['', 'FEED', 'MEDICINE', 'VACCINE', 'EQUIPMENT', 'OTHER'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                    categoryFilter === cat ? 'bg-emerald-550/15 text-emerald-400 border border-emerald-500/25' : 'text-zinc-500 hover:text-white border border-zinc-850'
                  }`}
                >
                  {cat === '' ? 'All categories' : cat}
                </button>
              ))}
            </div>
          </div>

          {isLoadingItems ? (
            <div className="flex items-center justify-center p-24"><div className="w-6 h-6 border-2 border-t-emerald-500 border-zinc-800 rounded-full animate-spin" /></div>
          ) : !items || items.length === 0 ? (
            <div className="p-16 border border-dashed border-zinc-850 rounded-2xl text-center text-zinc-500">No inventory items registered. Add a catalog item to begin tracking stock levels.</div>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
              {items.map((item) => {
                const isLow = Number(item.quantity) <= Number(item.reorderLevel);
                return (
                  <div 
                    key={item.id} 
                    className={`glass-panel border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all ${
                      isLow ? 'border-amber-500/25 bg-amber-500/5' : 'border-zinc-850'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-full">{item.category}</span>
                        <h3 className="text-sm font-extrabold text-white mt-2.5">{item.name}</h3>
                      </div>
                      {isLow && (
                        <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-amber-500/10 text-amber-400 flex items-center gap-0.5 animate-pulse uppercase tracking-wider">
                          <AlertTriangle size={8} /> Low Stock
                        </span>
                      )}
                    </div>

                    <div className="bg-zinc-950/40 border border-zinc-900 rounded-xl p-3.5 text-center space-y-1">
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">In stock</p>
                      <p className={`text-2xl font-black ${isLow ? 'text-amber-400' : 'text-white'}`}>
                        {Number(item.quantity).toFixed(1)} <span className="text-xs font-semibold text-zinc-500">{item.unit}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-zinc-500 border-t border-zinc-900/60 pt-3">
                      <span>Min Threshold: {item.reorderLevel} {item.unit}</span>
                      <button
                        onClick={() => {
                          setTxItemId(item.id);
                          setIsTxDrawerOpen(true);
                        }}
                        className="text-emerald-400 hover:text-emerald-300 font-bold hover:underline cursor-pointer"
                      >
                        Log change
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          TAB CONTENT: AUDIT HISTORY LOGS
          ========================================== */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {isLoadingTx ? (
            <div className="flex items-center justify-center p-24"><div className="w-6 h-6 border-2 border-t-emerald-500 border-zinc-800 rounded-full animate-spin" /></div>
          ) : !transactions || transactions.length === 0 ? (
            <div className="p-16 border border-dashed border-zinc-850 rounded-2xl text-center text-zinc-500">No stock change transactions recorded yet.</div>
          ) : (
            <div className="glass-panel border border-zinc-850 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-zinc-900/60 border-b border-zinc-850 text-zinc-500 font-bold uppercase text-[10px]">
                      <th className="p-4">Item Name</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Type</th>
                      <th className="p-4">Qty Change</th>
                      <th className="p-4">Unit Cost</th>
                      <th className="p-4">Actor</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Reference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-900">
                    {transactions.map((tx) => {
                      const isIn = tx.type === 'STOCK_IN';
                      const isOut = tx.type === 'STOCK_OUT';
                      return (
                        <tr key={tx.id} className="hover:bg-zinc-900/20 transition-colors">
                          <td className="p-4 font-bold text-white">{tx.inventoryItem?.name}</td>
                          <td className="p-4 text-zinc-400 capitalize">{tx.inventoryItem?.category.toLowerCase()}</td>
                          <td className="p-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wider ${
                              isIn ? 'bg-emerald-500/10 text-emerald-400' :
                              isOut ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'
                            }`}>
                              {tx.type.replace('_', ' ')}
                            </span>
                          </td>
                          <td className={`p-4 font-bold ${isIn ? 'text-emerald-400' : isOut ? 'text-red-400' : 'text-zinc-400'}`}>
                            {isIn ? '+' : isOut ? '-' : ''}{Number(tx.quantity).toFixed(1)} {tx.inventoryItem?.unit}
                          </td>
                          <td className="p-4 text-zinc-400">{tx.cost ? `$${Number(tx.cost).toFixed(2)}` : '—'}</td>
                          <td className="p-4 text-zinc-400">{tx.performedBy?.firstName} {tx.performedBy?.lastName}</td>
                          <td className="p-4 text-zinc-500">{new Date(tx.transactionDate).toLocaleDateString()}</td>
                          <td className="p-4 text-zinc-500 italic max-w-xs truncate">{tx.reference || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          MODAL: REGISTER NEW CATALOG ITEM
          ========================================== */}
      {isItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsItemModalOpen(false)} />
          
          <div className="glass-panel w-full max-w-md border border-zinc-850 rounded-2xl shadow-2xl overflow-hidden z-10 animate-scale-up">
            <div className="px-6 py-4 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Register Catalog Item</h3>
              </div>
              <button onClick={() => setIsItemModalOpen(false)} className="p-1 rounded bg-zinc-900 hover:text-white cursor-pointer"><X size={14} /></button>
            </div>
            
            <form onSubmit={handleCreateItem} className="p-6 space-y-4">
              {createItemError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center">
                  {(createItemError as any)?.response?.data?.message || 'Creation failed'}
                </div>
              )}
              
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Item Name *</label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g. Grower Mash Feed"
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Category</label>
                  <select
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none"
                  >
                    <option value="FEED">Feed</option>
                    <option value="MEDICINE">Medicine</option>
                    <option value="VACCINE">Vaccine</option>
                    <option value="EQUIPMENT">Equipment</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Stock Unit *</label>
                  <input
                    type="text"
                    required
                    value={itemUnit}
                    onChange={(e) => setItemUnit(e.target.value)}
                    placeholder="e.g. kg, bags, doses"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Reorder Level Warning Threshold *</label>
                <input
                  type="number"
                  required
                  value={itemReorder}
                  onChange={(e) => setItemReorder(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isCreatingItem}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-sm rounded-lg py-2 transition-colors cursor-pointer"
                >
                  {isCreatingItem ? 'Adding to Catalog...' : 'Complete Registry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          DRAWER: LOG STOCK CHANGE TRANSACTION
          ========================================== */}
      {isTxDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsTxDrawerOpen(false)} />
          
          <div className="relative w-full max-w-lg bg-zinc-950 border-l border-zinc-900 h-full flex flex-col z-10 animate-slide-in">
            <div className="px-6 py-4 border-b border-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Log Stock change</h3>
              </div>
              <button onClick={() => setIsTxDrawerOpen(false)} className="p-1 rounded bg-zinc-900 hover:text-white cursor-pointer"><X size={16} /></button>
            </div>
            
            <form onSubmit={handleLogTransaction} className="flex-1 overflow-y-auto p-6 space-y-4">
              {transactionError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center">
                  {(transactionError as any)?.response?.data?.message || 'Logging failed'}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Select Catalog Item *</label>
                <select
                  required
                  value={txItemId}
                  onChange={(e) => setTxItemId(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                >
                  <option value="">Choose item name...</option>
                  {items && items.map((item) => (
                    <option key={item.id} value={item.id}>[{item.category}] {item.name} (Stock: {Number(item.quantity).toFixed(1)} {item.unit})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Transaction Type</label>
                  <select
                    value={txType}
                    onChange={(e) => setTxType(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none"
                  >
                    <option value="STOCK_IN">Stock In (Purchase/Restock)</option>
                    <option value="STOCK_OUT">Stock Out (Consumption)</option>
                    <option value="ADJUSTMENT">Adjustment (Audit Override)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Quantity *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={txQty}
                    onChange={(e) => setTxQty(e.target.value)}
                    placeholder="e.g. 15.0"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Total Cost (optional $)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={txCost}
                    onChange={(e) => setTxCost(e.target.value)}
                    placeholder="e.g. 50.00"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Transaction Date *</label>
                  <input
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Reference / Invoice code (optional)</label>
                <input
                  type="text"
                  value={txRef}
                  onChange={(e) => setTxRef(e.target.value)}
                  placeholder="e.g. Purchase invoice INV-981"
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoggingTransaction}
                className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-black font-bold text-sm rounded-lg py-2.5 transition-colors cursor-pointer"
              >
                {isLoggingTransaction ? 'Logging...' : 'Submit Transaction'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
