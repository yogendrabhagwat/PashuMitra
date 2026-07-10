import { useState } from 'react';
import { reportsApi } from '../services/reportsApi';
import { 
  FileText, Download, Sparkles, Layers, Landmark, ShieldCheck 
} from 'lucide-react';

export default function ReportsPage() {
  const [exporting, setExporting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async (type: 'ANIMALS' | 'FINANCIAL' | 'INVENTORY') => {
    try {
      setExporting(type);
      setError(null);
      await reportsApi.downloadCsv(type);
    } catch (err: any) {
      console.error(err);
      setError(`Failed to compile ${type.toLowerCase()} report. Please check server connections.`);
    } finally {
      setExporting(null);
    }
  };

  const templates = [
    {
      type: 'ANIMALS' as const,
      title: 'Livestock Inventory Audit',
      description: 'Generates a spreadsheet auditing ear tags, species classifications, breeds, genders, current weights, and enclosure locations.',
      icon: Layers,
      color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      tag: 'Livestock'
    },
    {
      type: 'FINANCIAL' as const,
      title: 'General Financial Ledger',
      description: 'Generates a bookkeeping report auditing sales, feed purchases, utility bills, wages, transaction dates, and performing actors.',
      icon: Landmark,
      color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      tag: 'Finance'
    },
    {
      type: 'INVENTORY' as const,
      title: 'Stock Balance ledger',
      description: 'Generates a report detailing feed inventories, vaccine stock levels, tools, units in stock, and reorder warning limits.',
      icon: FileText,
      color: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      tag: 'Inventory'
    }
  ];

  return (
    <div className="space-y-6 relative min-h-[80vh]">
      
      {/* Header */}
      <div className="border-b border-zinc-900 pb-4">
        <h1 className="text-2xl font-extrabold text-white">Reports & Export Hub</h1>
        <p className="text-xs text-zinc-500 mt-0.5">Generate and download audit reports in CSV format for Microsoft Excel or Google Sheets</p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center">
          {error}
        </div>
      )}

      {/* Templates Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {templates.map((tpl) => {
          const Icon = tpl.icon;
          const isBusy = exporting === tpl.type;
          return (
            <div 
              key={tpl.type}
              className="glass-panel border border-zinc-850 rounded-3xl p-6 flex flex-col justify-between gap-6 hover:border-zinc-800 transition-all group"
            >
              <div className="space-y-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${tpl.color}`}>
                  <Icon size={22} />
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest bg-zinc-900 border border-zinc-850 px-2 py-0.5 rounded-full">{tpl.tag}</span>
                  </div>
                  <h3 className="text-base font-extrabold text-white group-hover:text-emerald-400 transition-colors pt-1.5">{tpl.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed pt-1">{tpl.description}</p>
                </div>
              </div>

              <div>
                <button
                  disabled={exporting !== null}
                  onClick={() => handleDownload(tpl.type)}
                  className={`w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isBusy 
                      ? 'bg-zinc-900 border border-zinc-800 text-zinc-500' 
                      : 'bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-black shadow-lg shadow-emerald-500/5'
                  }`}
                >
                  <Download size={14} />
                  {isBusy ? 'Compiling Excel...' : 'Download Spreadsheet'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
