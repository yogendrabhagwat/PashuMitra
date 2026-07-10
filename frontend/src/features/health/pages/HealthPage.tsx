import { useState } from 'react';
import { useHealth } from '../hooks/useHealth';
import { useVaccine } from '../hooks/useVaccine';
import { useAnimals } from '../../animals/hooks/useAnimals';
import { 
  Plus, Search, Filter, ShieldCheck, Heart, 
  AlertTriangle, Clipboard, User, X, Sparkles, Calendar, ShieldAlert
} from 'lucide-react';
import { aiApi } from '../../ai/services/aiApi';

export default function HealthPage() {
  const { useHealthListQuery, createRecord, updateRecord, isCreating, createError } = useHealth();
  const { 
    useVaccinationsQuery, useDewormingsQuery,
    createVaccination, createDeworming,
    isCreatingVaccine, isCreatingDewormer,
    vaccineError, dewormerError
  } = useVaccine();
  const { useAnimalsListQuery } = useAnimals();

  // Tab State
  const [activeTab, setActiveTab] = useState<'sickness' | 'vaccines' | 'deworming'>('sickness');

  // Search/Filter state
  const [status, setStatus] = useState<string>('');
  const [page, setPage] = useState(1);

  // Drawer Toggles
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isVaccineOpen, setIsVaccineOpen] = useState(false);
  const [isDewormingOpen, setIsDewormingOpen] = useState(false);

  // 1. Sickness Form State
  const [selectedAnimalId, setSelectedAnimalId] = useState('');
  const [diagnosedAt, setDiagnosedAt] = useState(new Date().toISOString().split('T')[0]);
  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [treatment, setTreatment] = useState('');
  
  const [isAiRecommending, setIsAiRecommending] = useState(false);

  const handleAiAssist = async () => {
    if (!symptoms) return;
    setIsAiRecommending(true);
    try {
      const species = animalsList.find(a => a.id === selectedAnimalId)?.species || 'goat';
      const res = await aiApi.recommendTreatment(symptoms, species);
      setDiagnosis(res.diagnosedDisease);
      setTreatment(res.recommendedProtocol);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiRecommending(false);
    }
  };

  // 2. Vaccination Form State
  const [vacAnimalId, setVacAnimalId] = useState('');
  const [vaccineName, setVaccineName] = useState('');
  const [vacAdminAt, setVacAdminAt] = useState(new Date().toISOString().split('T')[0]);
  const [vacDueAt, setVacDueAt] = useState('');
  const [batchNumber, setBatchNumber] = useState('');

  // 3. Deworming Form State
  const [dewAnimalId, setDewAnimalId] = useState('');
  const [medicineName, setMedicineName] = useState('');
  const [dewAdminAt, setDewAdminAt] = useState(new Date().toISOString().split('T')[0]);
  const [dewDosage, setDewDosage] = useState('');
  const [dewDueAt, setDewDueAt] = useState('');

  // Fetch queries
  const { data: healthResult, isLoading: isLoadingHealth } = useHealthListQuery({
    status: status || undefined,
    page,
    limit: 15
  });

  const { data: vaccinesList, isLoading: isLoadingVac } = useVaccinationsQuery();
  const { data: dewormingsList, isLoading: isLoadingDew } = useDewormingsQuery();
  
  // List of animals for form select
  const { data: animalsResult } = useAnimalsListQuery({ limit: 100 });
  const animalsList = animalsResult?.items || [];

  const healthRecords = healthResult?.items || [];
  const totalPages = healthResult?.totalPages || 1;

  // Submit Handlers
  const handleLogSickness = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAnimalId || !diagnosedAt || !symptoms || !diagnosis || !treatment) return;

    createRecord({
      animalId: selectedAnimalId,
      diagnosedAt: new Date(diagnosedAt).toISOString(),
      symptoms,
      diagnosis,
      treatment,
      status: 'UNDER_TREATMENT'
    }, {
      onSuccess: () => {
        setIsLogOpen(false);
        setSelectedAnimalId('');
        setSymptoms('');
        setDiagnosis('');
        setTreatment('');
      }
    });
  };

  const handleLogVaccination = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vacAnimalId || !vaccineName || !vacAdminAt) return;

    createVaccination({
      animalId: vacAnimalId,
      vaccineName,
      administeredAt: new Date(vacAdminAt).toISOString(),
      dueDate: vacDueAt ? new Date(vacDueAt).toISOString() : undefined,
      batchNumber: batchNumber || undefined
    }, {
      onSuccess: () => {
        setIsVaccineOpen(false);
        setVacAnimalId('');
        setVaccineName('');
        setVacDueAt('');
        setBatchNumber('');
      }
    });
  };

  const handleLogDeworming = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dewAnimalId || !medicineName || !dewAdminAt) return;

    createDeworming({
      animalId: dewAnimalId,
      medicineName,
      administeredAt: new Date(dewAdminAt).toISOString(),
      dosage: dewDosage ? Number(dewDosage) : undefined,
      dueDate: dewDueAt ? new Date(dewDueAt).toISOString() : undefined
    }, {
      onSuccess: () => {
        setIsDewormingOpen(false);
        setDewAnimalId('');
        setMedicineName('');
        setDewDosage('');
        setDewDueAt('');
      }
    });
  };

  const handleMarkRecovered = (recordId: string) => {
    updateRecord({
      id: recordId,
      payload: { status: 'RECOVERED' }
    });
  };

  return (
    <div className="space-y-6 relative min-h-[85vh]">
      
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-900 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Medical Health Hub</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Manage sickness treatments, deworming cycles, and vaccination schedules</p>
        </div>
        
        {/* Action Button depends on active tab */}
        <div>
          {activeTab === 'sickness' && (
            <button
              onClick={() => setIsLogOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs cursor-pointer shadow-lg transition-colors"
            >
              <Plus size={16} /> Log Diagnosis Case
            </button>
          )}
          {activeTab === 'vaccines' && (
            <button
              onClick={() => setIsVaccineOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs cursor-pointer shadow-lg transition-colors"
            >
              <Plus size={16} /> Administer Vaccine
            </button>
          )}
          {activeTab === 'deworming' && (
            <button
              onClick={() => setIsDewormingOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs cursor-pointer shadow-lg transition-colors"
            >
              <Plus size={16} /> Log Dewormer
            </button>
          )}
        </div>
      </div>

      {/* 2. Unified Tab Switcher */}
      <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-900 self-start sm:self-auto max-w-md">
        <button
          onClick={() => setActiveTab('sickness')}
          className={`flex-1 text-center py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeTab === 'sickness' ? 'bg-emerald-500 text-black shadow' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Sickness & Rx
        </button>
        <button
          onClick={() => setActiveTab('vaccines')}
          className={`flex-1 text-center py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeTab === 'vaccines' ? 'bg-emerald-500 text-black shadow' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Vaccinations
        </button>
        <button
          onClick={() => setActiveTab('deworming')}
          className={`flex-1 text-center py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeTab === 'deworming' ? 'bg-emerald-500 text-black shadow' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Dewormings
        </button>
      </div>

      {/* ==========================================
          TAB CONTENT: SICKNESS & RX TREATMENTS
          ========================================== */}
      {activeTab === 'sickness' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-zinc-900/40 border border-zinc-850">
            <span className="text-xs font-bold text-zinc-500">Filter sickness state:</span>
            <div className="flex gap-2">
              {['', 'UNDER_TREATMENT', 'RECOVERED'].map((filterVal) => (
                <button
                  key={filterVal}
                  onClick={() => setStatus(filterVal)}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                    status === filterVal ? 'bg-emerald-550/15 text-emerald-400 border border-emerald-500/25' : 'text-zinc-500 hover:text-white border border-zinc-850'
                  }`}
                >
                  {filterVal === '' ? 'All Cases' : filterVal.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {isLoadingHealth ? (
            <div className="flex items-center justify-center p-24"><div className="w-6 h-6 border-2 border-t-emerald-500 border-zinc-800 rounded-full animate-spin" /></div>
          ) : healthRecords.length === 0 ? (
            <div className="p-16 border border-dashed border-zinc-850 rounded-2xl text-center text-zinc-500">No sickness logs logged.</div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {healthRecords.map((record) => {
                const isActive = record.status === 'UNDER_TREATMENT';
                return (
                  <div key={record.id} className={`glass-panel border rounded-2xl p-5 flex flex-col justify-between gap-4 ${isActive ? 'border-red-500/20 bg-red-950/5' : 'border-zinc-850'}`}>
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white bg-zinc-850 px-2 py-0.5 rounded">Tag: {record.animal?.earTag}</span>
                          <span className="text-[10px] text-zinc-500 capitalize">{record.animal?.species}</span>
                        </div>
                        <h3 className="text-sm font-extrabold text-white mt-3">Diagnosis: {record.diagnosis}</h3>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${isActive ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                        {record.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs bg-zinc-950/40 border border-zinc-900 rounded-xl p-3">
                      <p className="text-zinc-400"><span className="text-zinc-650 font-semibold">Symptoms:</span> {record.symptoms}</p>
                      <p className="text-emerald-400"><span className="text-zinc-650 font-semibold">Rx / Treatment:</span> {record.treatment}</p>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-zinc-500 border-t border-zinc-900/60 pt-3">
                      <span className="text-zinc-500">Logged by: {record.veterinarian ? `${record.veterinarian.firstName} ${record.veterinarian.lastName.slice(0,1)}.` : 'Staff'} | {new Date(record.diagnosedAt).toLocaleDateString()}</span>
                      {isActive && (
                        <button
                          onClick={() => handleMarkRecovered(record.id)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-bold cursor-pointer transition-colors"
                        >
                          <Heart size={10} /> Mark Recovered
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          TAB CONTENT: VACCINATIONS
          ========================================== */}
      {activeTab === 'vaccines' && (
        <div className="space-y-4">
          {isLoadingVac ? (
            <div className="flex items-center justify-center p-24"><div className="w-6 h-6 border-2 border-t-emerald-500 border-zinc-800 rounded-full animate-spin" /></div>
          ) : !vaccinesList || vaccinesList.length === 0 ? (
            <div className="p-16 border border-dashed border-zinc-850 rounded-2xl text-center text-zinc-500">No vaccination treatments logged.</div>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              {vaccinesList.map((vac) => {
                const isOverdue = vac.dueDate && new Date(vac.dueDate) < new Date();
                return (
                  <div key={vac.id} className="glass-panel border border-zinc-850 rounded-2xl p-5 flex flex-col justify-between gap-4">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="text-xs font-bold text-white bg-zinc-850 px-2 py-0.5 rounded">Tag: {vac.animal?.earTag}</span>
                        <h3 className="text-sm font-extrabold text-white mt-3">{vac.vaccineName}</h3>
                        {vac.batchNumber && <p className="text-[10px] text-zinc-500 mt-0.5">Batch: {vac.batchNumber}</p>}
                      </div>
                      
                      {vac.dueDate && (
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${isOverdue ? 'bg-red-500/10 text-red-400 animate-pulse' : 'bg-indigo-500/10 text-indigo-400'}`}>
                          {isOverdue ? 'Booster Overdue' : 'Booster Scheduled'}
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] text-zinc-400 bg-zinc-950/40 border border-zinc-900 rounded-xl p-3 space-y-1">
                      <p><span className="text-zinc-650">Administered:</span> <span className="text-white font-bold">{new Date(vac.administeredAt).toLocaleDateString()}</span></p>
                      {vac.dueDate && (
                        <p><span className="text-zinc-650">Next booster:</span> <span className={`${isOverdue ? 'text-red-400 font-black' : 'text-indigo-400 font-bold'}`}>{new Date(vac.dueDate).toLocaleDateString()}</span></p>
                      )}
                    </div>

                    <p className="text-[9px] text-zinc-650 border-t border-zinc-900/60 pt-3">
                      Logged by: {vac.administeredBy ? `${vac.administeredBy.firstName} ${vac.administeredBy.lastName.slice(0,1)}.` : 'Staff'}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          TAB CONTENT: DEWORMING
          ========================================== */}
      {activeTab === 'deworming' && (
        <div className="space-y-4">
          {isLoadingDew ? (
            <div className="flex items-center justify-center p-24"><div className="w-6 h-6 border-2 border-t-emerald-500 border-zinc-800 rounded-full animate-spin" /></div>
          ) : !dewormingsList || dewormingsList.length === 0 ? (
            <div className="p-16 border border-dashed border-zinc-850 rounded-2xl text-center text-zinc-500">No dewormings logged.</div>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              {dewormingsList.map((dew) => {
                const isOverdue = dew.dueDate && new Date(dew.dueDate) < new Date();
                return (
                  <div key={dew.id} className="glass-panel border border-zinc-850 rounded-2xl p-5 flex flex-col justify-between gap-4">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="text-xs font-bold text-white bg-zinc-850 px-2 py-0.5 rounded">Tag: {dew.animal?.earTag}</span>
                        <h3 className="text-sm font-extrabold text-white mt-3">{dew.medicineName}</h3>
                        {dew.dosage && <p className="text-[10px] text-emerald-400 mt-0.5">Dosage: {dew.dosage} ml/mg</p>}
                      </div>
                      
                      {dew.dueDate && (
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${isOverdue ? 'bg-red-500/10 text-red-400' : 'bg-indigo-500/10 text-indigo-400'}`}>
                          {isOverdue ? 'Due booster' : 'Next booster'}
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] text-zinc-400 bg-zinc-950/40 border border-zinc-900 rounded-xl p-3 space-y-1">
                      <p><span className="text-zinc-650">Administered:</span> <span className="text-white font-bold">{new Date(dew.administeredAt).toLocaleDateString()}</span></p>
                      {dew.dueDate && (
                        <p><span className="text-zinc-650"> बूस्टर तारीख:</span> <span className="text-indigo-400 font-bold">{new Date(dew.dueDate).toLocaleDateString()}</span></p>
                      )}
                    </div>

                    <p className="text-[9px] text-zinc-650 border-t border-zinc-900/60 pt-3">
                      Logged by: {dew.administeredBy ? `${dew.administeredBy.firstName} ${dew.administeredBy.lastName.slice(0,1)}.` : 'Staff'}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          DRAWER: LOG SICKNESS DIAGNOSIS
          ========================================== */}
      {isLogOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsLogOpen(false)} />
          <div className="relative w-full max-w-lg bg-zinc-950 border-l border-zinc-900 h-full flex flex-col z-10 animate-slide-in">
            <div className="px-6 py-4 border-b border-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Log Sickness Case</h3>
              </div>
              <button onClick={() => setIsLogOpen(false)} className="p-1 rounded bg-zinc-900 hover:text-white cursor-pointer"><X size={16} /></button>
            </div>
            <form onSubmit={handleLogSickness} className="flex-1 overflow-y-auto p-6 space-y-4">
              {createError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center">
                  {(createError as any)?.response?.data?.message || 'Logging failed'}
                </div>
              )}
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Select Animal *</label>
                <select required value={selectedAnimalId} onChange={(e) => setSelectedAnimalId(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none">
                  <option value="">Choose livestock animal...</option>
                  {animalsList.map((animal) => (
                    <option key={animal.id} value={animal.id}>Tag: {animal.earTag} ({animal.breed || animal.species})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Diagnosis Date *</label>
                <input type="date" required value={diagnosedAt} onChange={(e) => setDiagnosedAt(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Observed Symptoms *</label>
                <textarea required rows={2} value={symptoms} onChange={(e) => setSymptoms(e.target.value)} placeholder="Symptoms..." className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none resize-none" />
                <button
                  type="button"
                  disabled={isAiRecommending || !symptoms || !selectedAnimalId}
                  onClick={handleAiAssist}
                  className="text-[9px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 mt-1.5 disabled:opacity-40 cursor-pointer"
                >
                  <Sparkles size={11} /> {isAiRecommending ? 'AI Analyzing symptoms...' : 'AI Assist Diagnose & Rx'}
                </button>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Veterinary Diagnosis *</label>
                <input type="text" required value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="Diagnosis..." className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Rx Treatment / Prescription *</label>
                <textarea required rows={3} value={treatment} onChange={(e) => setTreatment(e.target.value)} placeholder="Treatment..." className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none resize-none" />
              </div>
              <button type="submit" disabled={isCreating} className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-black font-bold text-sm rounded-lg py-2.5 transition-colors">{isCreating ? 'Logging...' : 'Log Diagnosis'}</button>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          DRAWER: ADMINISTER VACCINE
          ========================================== */}
      {isVaccineOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsVaccineOpen(false)} />
          <div className="relative w-full max-w-lg bg-zinc-950 border-l border-zinc-900 h-full flex flex-col z-10 animate-slide-in">
            <div className="px-6 py-4 border-b border-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Log Vaccination</h3>
              </div>
              <button onClick={() => setIsVaccineOpen(false)} className="p-1 rounded bg-zinc-900 hover:text-white cursor-pointer"><X size={16} /></button>
            </div>
            <form onSubmit={handleLogVaccination} className="flex-1 overflow-y-auto p-6 space-y-4">
              {vaccineError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center">
                  {(vaccineError as any)?.response?.data?.message || 'Logging failed'}
                </div>
              )}
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Select Animal *</label>
                <select required value={vacAnimalId} onChange={(e) => setVacAnimalId(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none">
                  <option value="">Choose livestock animal...</option>
                  {animalsList.map((animal) => (
                    <option key={animal.id} value={animal.id}>Tag: {animal.earTag} ({animal.breed || animal.species})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Vaccine Name *</label>
                <input type="text" required value={vaccineName} onChange={(e) => setVaccineName(e.target.value)} placeholder="e.g. PPR Vaccine" className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Administered Date *</label>
                <input type="date" required value={vacAdminAt} onChange={(e) => setVacAdminAt(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Booster Due Date (optional)</label>
                <input type="date" value={vacDueAt} onChange={(e) => setVacDueAt(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Batch / Lot number</label>
                <input type="text" value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} placeholder="e.g. LOT-A872" className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none" />
              </div>
              <button type="submit" disabled={isCreatingVaccine} className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-black font-bold text-sm rounded-lg py-2.5 transition-colors">{isCreatingVaccine ? 'Logging...' : 'Log Vaccine'}</button>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          DRAWER: LOG DEWORMER
          ========================================== */}
      {isDewormingOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsDewormingOpen(false)} />
          <div className="relative w-full max-w-lg bg-zinc-950 border-l border-zinc-900 h-full flex flex-col z-10 animate-slide-in">
            <div className="px-6 py-4 border-b border-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Log Deworming Treatment</h3>
              </div>
              <button onClick={() => setIsDewormingOpen(false)} className="p-1 rounded bg-zinc-900 hover:text-white cursor-pointer"><X size={16} /></button>
            </div>
            <form onSubmit={handleLogDeworming} className="flex-1 overflow-y-auto p-6 space-y-4">
              {dewormerError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center">
                  {(dewormerError as any)?.response?.data?.message || 'Logging failed'}
                </div>
              )}
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Select Animal *</label>
                <select required value={dewAnimalId} onChange={(e) => setDewAnimalId(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none">
                  <option value="">Choose livestock animal...</option>
                  {animalsList.map((animal) => (
                    <option key={animal.id} value={animal.id}>Tag: {animal.earTag} ({animal.breed || animal.species})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Dewormer Medicine *</label>
                <input type="text" required value={medicineName} onChange={(e) => setMedicineName(e.target.value)} placeholder="e.g. Fenbendazole" className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Administered Date *</label>
                <input type="date" required value={dewAdminAt} onChange={(e) => setDewAdminAt(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Dosage volume (optional ml/mg)</label>
                <input type="number" step="0.1" value={dewDosage} onChange={(e) => setDewDosage(e.target.value)} placeholder="e.g. 5.0" className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Next Deworming booster due date</label>
                <input type="date" value={dewDueAt} onChange={(e) => setDewDueAt(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none" />
              </div>
              <button type="submit" disabled={isCreatingDewormer} className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-black font-bold text-sm rounded-lg py-2.5 transition-colors">{isCreatingDewormer ? 'Logging...' : 'Log Dewormer'}</button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
