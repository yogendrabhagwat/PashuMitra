import { useState } from 'react';
import { useFinance } from '../hooks/useFinance';
import { 
  Plus, Filter, DollarSign, ArrowUpRight, ArrowDownRight, 
  Trash2, X, Sparkles, Calendar, BookOpen, AlertTriangle
} from 'lucide-react';

export default function FinancePage() {
  const { 
    useTransactionsQuery, createTransaction, deleteTransaction,
    isLoggingTransaction, transactionError
  } = useFinance();

  // Search/Filter state
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [catFilter, setCatFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  // Drawer Toggle
  const [isLogOpen, setIsLogOpen] = useState(false);

  // Form State
  const [txType, setTxType] = useState('EXPENSE');
  const [txCategory, setTxCategory] = useState('FEED_PURCHASE');
  const [txAmount, setTxAmount] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0]);
  const [txDesc, setTxDesc] = useState('');

  // Fetch Transactions List
  const { data: financeResult, isLoading } = useTransactionsQuery({
    type: typeFilter || undefined,
    category: catFilter || undefined,
    page,
    limit: 15
  });

  const transactions = financeResult?.items || [];
  const totalPages = financeResult?.totalPages || 1;

  // In-memory aggregations from current page/ledger context
  const getAggregations = () => {
    let income = 0;
    let expense = 0;
    
    // Querying all records would be ideal, but for our list view context:
    transactions.forEach(tx => {
      const amt = Number(tx.amount);
      if (tx.type === 'INCOME') {
        income += amt;
      } else {
        expense += amt;
      }
    });

    return {
      income,
      expense,
      net: income - expense
    };
  };

  const { income, expense, net } = getAggregations();

  // Submit Handler
  const handleLogTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txType || !txCategory || !txAmount || !txDate) return;

    createTransaction({
      type: txType,
      category: txCategory,
      amount: Number(txAmount),
      transactionDate: new Date(txDate).toISOString(),
      description: txDesc || undefined
    }, {
      onSuccess: () => {
        setIsLogOpen(false);
        setTxAmount('');
        setTxDesc('');
      }
    });
  };

  return (
    <div className="space-y-6 relative min-h-[85vh]">
      
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-900 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">General Financial Ledger</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Record sales invoices, feed/medicine purchase costs, labor wages, and track net profits</p>
        </div>
        <button
          onClick={() => setIsLogOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs cursor-pointer shadow-lg transition-colors animate-pulse"
        >
          <Plus size={16} /> Log Cash Transaction
        </button>
      </div>

      {/* 2. KPI Summary blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Income Card */}
        <div className="glass-panel border border-zinc-850 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Total Cash Inflow</p>
            <h3 className="text-2xl font-black text-emerald-400 mt-1">+${income.toFixed(2)}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <ArrowUpRight size={20} />
          </div>
        </div>

        {/* Expenses Card */}
        <div className="glass-panel border border-zinc-850 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Total Expenses</p>
            <h3 className="text-2xl font-black text-red-400 mt-1">-${expense.toFixed(2)}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
            <ArrowDownRight size={20} />
          </div>
        </div>

        {/* Net Profit Card */}
        <div className="glass-panel border border-zinc-850 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Net Cash Flow</p>
            <h3 className={`text-2xl font-black mt-1 ${net >= 0 ? 'text-indigo-400' : 'text-red-500'}`}>
              {net >= 0 ? '+' : ''}${net.toFixed(2)}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
            <DollarSign size={20} />
          </div>
        </div>
      </div>

      {/* 3. Filters panel */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 rounded-2xl bg-zinc-900/40 border border-zinc-850">
        <div>
          <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Filter Cash Flow</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-zinc-400 text-xs outline-none"
          >
            <option value="">All Cash Flow</option>
            <option value="INCOME">Income / Revenues</option>
            <option value="EXPENSE">Expenses / Costs</option>
          </select>
        </div>

        <div>
          <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Filter Ledger Category</label>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-zinc-400 text-xs outline-none"
          >
            <option value="">All Categories</option>
            <option value="ANIMAL_SALE">Animal Sales</option>
            <option value="ANIMAL_PURCHASE">Animal Purchases</option>
            <option value="FEED_PURCHASE">Feed Purchases</option>
            <option value="MEDICINE_PURCHASE">Medicine Purchases</option>
            <option value="LABOUR">Labor Wages</option>
            <option value="UTILITIES">Utility Bills</option>
            <option value="OTHER">Other ledger</option>
          </select>
        </div>
      </div>

      {/* 4. Ledger Table List */}
      {isLoading ? (
        <div className="flex items-center justify-center p-24"><div className="w-8 h-8 border-2 border-t-emerald-500 border-zinc-800 rounded-full animate-spin" /></div>
      ) : transactions.length === 0 ? (
        <div className="p-16 border border-dashed border-zinc-850 rounded-2xl text-center text-zinc-500">
          No financial logs recorded matching filters.
        </div>
      ) : (
        <div className="space-y-4">
          <div className="glass-panel border border-zinc-850 rounded-2xl overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-zinc-900/60 border-b border-zinc-850 text-zinc-500 font-bold uppercase text-[10px]">
                    <th className="p-4">Reference Date</th>
                    <th className="p-4">Cashflow Type</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Description Note</th>
                    <th className="p-4">Monetary Value</th>
                    <th className="p-4">Recorded By</th>
                    <th className="p-4 text-center">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {transactions.map((tx) => {
                    const isIncome = tx.type === 'INCOME';
                    return (
                      <tr key={tx.id} className="hover:bg-zinc-900/20 transition-colors">
                        <td className="p-4 text-zinc-400 font-semibold">{new Date(tx.transactionDate).toLocaleDateString()}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                            isIncome ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                          }`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="p-4 text-zinc-300 font-semibold">{tx.category.replace('_', ' ')}</td>
                        <td className="p-4 text-zinc-400 max-w-xs truncate italic">{tx.description || '—'}</td>
                        <td className={`p-4 font-black ${isIncome ? 'text-emerald-400' : 'text-red-400'}`}>
                          {isIncome ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                        </td>
                        <td className="p-4 text-zinc-500">{tx.recordedBy?.firstName} {tx.recordedBy?.lastName.slice(0, 1)}.</td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this financial record? This will alter historical reports.')) {
                                deleteTransaction(tx.id);
                              }
                            }}
                            className="text-zinc-650 hover:text-red-400 p-1 cursor-pointer transition-colors"
                            title="Remove transaction log"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 hover:text-white disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-3 py-1.5 text-xs text-zinc-500">Page {page} of {totalPages}</span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 hover:text-white disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          DRAWER: LOG CASH TRANSACTION
          ========================================== */}
      {isLogOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsLogOpen(false)} />
          
          <div className="relative w-full max-w-lg bg-zinc-950 border-l border-zinc-900 h-full flex flex-col z-10 animate-slide-in">
            <div className="px-6 py-4 border-b border-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Log Cash Transaction</h3>
              </div>
              <button onClick={() => setIsLogOpen(false)} className="p-1 rounded bg-zinc-900 hover:text-white cursor-pointer"><X size={16} /></button>
            </div>
            
            <form onSubmit={handleLogTransaction} className="flex-1 overflow-y-auto p-6 space-y-4">
              {transactionError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center">
                  {(transactionError as any)?.response?.data?.message || 'Logging failed'}
                </div>
              )}

              {/* Type selection */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Cashflow Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setTxType('EXPENSE');
                      setTxCategory('FEED_PURCHASE');
                    }}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      txType === 'EXPENSE' 
                        ? 'bg-red-500/10 border-red-500/40 text-red-400 font-extrabold' 
                        : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                    }`}
                  >
                    Expense Outflow
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => {
                      setTxType('INCOME');
                      setTxCategory('ANIMAL_SALE');
                    }}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      txType === 'INCOME' 
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 font-extrabold' 
                        : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                    }`}
                  >
                    Income Revenue
                  </button>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Ledger Category</label>
                <select
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                >
                  {txType === 'EXPENSE' ? (
                    <>
                      <option value="FEED_PURCHASE">Feed Purchase</option>
                      <option value="MEDICINE_PURCHASE">Medicine Purchase</option>
                      <option value="ANIMAL_PURCHASE">Animal Purchases</option>
                      <option value="LABOUR">Labor Wages</option>
                      <option value="UTILITIES">Utility Bills</option>
                      <option value="OTHER">Other Expense</option>
                    </>
                  ) : (
                    <>
                      <option value="ANIMAL_SALE">Animal Sales Revenue</option>
                      <option value="OTHER">Other Milk/Produce Sales</option>
                    </>
                  )}
                </select>
              </div>

              {/* Amount / Date */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Amount ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="e.g. 150.00"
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

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Description / Notes</label>
                <textarea
                  rows={3}
                  value={txDesc}
                  onChange={(e) => setTxDesc(e.target.value)}
                  placeholder="Details of purchase or invoice metadata..."
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoggingTransaction}
                className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-black font-bold text-sm rounded-lg py-2.5 transition-colors cursor-pointer"
              >
                {isLoggingTransaction ? 'Recording...' : 'Record Transaction'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
