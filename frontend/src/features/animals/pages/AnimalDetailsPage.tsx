import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAnimals } from '../hooks/useAnimals';
import { useFarms } from '../../farms/hooks/useFarms';
import { 
  ArrowLeft, Activity, Calendar, ShieldAlert, Award, 
  MapPin, Scale, RefreshCw, AlertCircle, Sparkles, User, Camera, Zap
} from 'lucide-react';
import { aiApi } from '../../ai/services/aiApi';
import type { WeightPrediction } from '../../ai/services/aiApi';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

export default function AnimalDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { useAnimalDetailsQuery } = useAnimals();
  
  // Pedigree Root Focus state (allows walking up/down the tree!)
  const [pedigreeRootId, setPedigreeRootId] = useState<string | null>(null);

  // Fetch animal details
  const { data: animal, isLoading, isError } = useAnimalDetailsQuery(id || '');

  // Fetch pedigree details based on active root focus (falls back to main animal id)
  const activePedigreeId = pedigreeRootId || id || '';
  const { data: pedigreeTree, isLoading: isLoadingPedigree } = useAnimals().usePedigreeQuery(activePedigreeId, 4);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin mx-auto" />
          <p className="text-zinc-500 text-sm">Loading livestock profile...</p>
        </div>
      </div>
    );
  }

  if (isError || !animal) {
    return (
      <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
        Animal record not found or unauthorized farm context.
        <div className="mt-4">
          <Link to="/animals" className="text-white underline text-xs">Back to Directory</Link>
        </div>
      </div>
    );
  }

  // Calculate age helper
  const getAge = (dobString: string) => {
    const dob = new Date(dobString);
    const diffMs = Date.now() - dob.getTime();
    const ageDate = new Date(diffMs);
    const years = Math.abs(ageDate.getUTCFullYear() - 1970);
    const months = ageDate.getUTCMonth();
    
    if (years > 0) {
      return `${years} yr ${months} mo`;
    }
    return `${months} months`;
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header Toolbar */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/animals')}
          className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:text-white cursor-pointer transition-colors"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center gap-2">
            Tag: {animal.earTag} {animal.name && <span className="text-zinc-500 font-normal">({animal.name})</span>}
          </h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
            Species: <span className="text-emerald-400">{animal.species}</span> | Status: <span className="text-zinc-300">{animal.status}</span>
          </p>
        </div>
      </div>

      {/* 2. Main details grid split */}
      <div className="grid lg:grid-cols-12 gap-6">
        
        {/* Left: General Profile & Weight History */}
        <div className="lg:col-span-4 space-y-6">
          {/* Profile Card */}
          <div className="glass-panel rounded-2xl p-6 border border-zinc-850 space-y-5">
            <div className="flex justify-between items-start">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider text-zinc-400">Livestock Profile</h3>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                animal.gender === 'FEMALE' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-400'
              }`}>
                {animal.gender}
              </span>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between py-1 border-b border-zinc-900">
                <span className="text-zinc-500">Breed</span>
                <span className="text-white font-semibold">{animal.breed || 'Unknown'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-900">
                <span className="text-zinc-500">Color Markings</span>
                <span className="text-white font-semibold">{animal.color || 'No markings'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-900">
                <span className="text-zinc-500">Date of Birth</span>
                <span className="text-white font-semibold">{new Date(animal.dateOfBirth).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-900">
                <span className="text-zinc-500">Computed Age</span>
                <span className="text-emerald-400 font-bold">{getAge(animal.dateOfBirth)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-900">
                <span className="text-zinc-500">RFID Microchip</span>
                <span className="text-white font-mono">{animal.rfid || 'None'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-900">
                <span className="text-zinc-500">QR Code Marker</span>
                <span className="text-[10px] text-zinc-400 font-mono truncate max-w-[180px]">{animal.qrCode}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-900">
                <span className="text-zinc-500">Shed Assignment</span>
                <span className="text-white font-semibold">{animal.shed?.name || 'Unassigned'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-zinc-500">Pen Partition</span>
                <span className="text-white font-semibold">{animal.pen?.name || 'Unassigned'}</span>
              </div>
            </div>
          </div>

          {/* Weight Ledger Card */}
          <div className="glass-panel rounded-2xl p-6 border border-zinc-850 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Scale size={16} className="text-emerald-400" /> Weight Tracking Logs
            </h3>
            
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-850">
              <div>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Latest Weight</p>
                <p className="text-lg font-black text-white">{animal.currentWeight ? `${animal.currentWeight} kg` : 'Not recorded'}</p>
              </div>
              {animal.birthWeight && (
                <div className="text-right">
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Birth Weight</p>
                  <p className="text-sm font-bold text-zinc-400">{animal.birthWeight} kg</p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Weight History</h4>
              {animal.weightRecords && animal.weightRecords.length === 0 ? (
                <p className="text-xs text-zinc-600 italic">No historical weights logged.</p>
              ) : (
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {animal.weightRecords?.map((record) => (
                    <div key={record.id} className="flex justify-between items-center text-xs py-1 border-b border-zinc-900/60 last:border-0">
                      <span className="text-zinc-400">{new Date(record.recordedAt).toLocaleDateString()}</span>
                      <span className="text-white font-bold">{record.weight} kg</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* AI Smart Weight Scanner Card */}
          <AiScannerCard animalId={animal.id} />
        </div>

        {/* Right: 7-Generation Lineage Visualization */}
        <div className="lg:col-span-8 space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-zinc-850 space-y-6 overflow-hidden">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-zinc-900 pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Award size={18} className="text-emerald-400" /> Pedigree Ancestry Explorer
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">Click any ancestor card to shift pedigree tree focus and explore up to 7 generations</p>
              </div>

              {pedigreeRootId && (
                <button
                  onClick={() => setPedigreeRootId(null)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-semibold cursor-pointer transition-colors animate-pulse"
                >
                  <RefreshCw size={12} /> Reset to Root Animal
                </button>
              )}
            </div>

            {/* Tree Viewbox */}
            {isLoadingPedigree ? (
              <div className="h-96 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-t-emerald-500 border-zinc-800 rounded-full animate-spin" />
              </div>
            ) : !pedigreeTree ? (
              <div className="h-96 flex items-center justify-center text-zinc-650 text-xs italic">
                Lineage data unavailable for this animal context.
              </div>
            ) : (
              <div className="overflow-x-auto pb-4">
                <div className="min-w-[840px] py-4 flex items-center justify-start gap-8">
                  
                  {/* Generation 0: Active Focus Animal */}
                  <div className="w-52 shrink-0">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3 text-center">Root Focus</p>
                    <AncestorCard 
                      node={pedigreeTree} 
                      isRoot={true} 
                      onClickCard={() => {}} 
                    />
                  </div>

                  {/* Branches Connecting Lineage columns */}
                  <div className="flex flex-col gap-12 w-52 shrink-0">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3 text-center">Parents (1st Gen)</p>
                    <div className="space-y-6 relative">
                      <AncestorCard 
                        node={pedigreeTree.father} 
                        gender="MALE" 
                        onClickCard={(id) => setPedigreeRootId(id)} 
                      />
                      <AncestorCard 
                        node={pedigreeTree.mother} 
                        gender="FEMALE" 
                        onClickCard={(id) => setPedigreeRootId(id)} 
                      />
                    </div>
                  </div>

                  {/* Generation 2: Grandparents */}
                  <div className="flex flex-col gap-6 w-52 shrink-0">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3 text-center">Grandparents (2nd Gen)</p>
                    
                    {/* Sire Side Grandparents */}
                    <div className="space-y-4">
                      <AncestorCard 
                        node={pedigreeTree.father?.father || null} 
                        gender="MALE" 
                        label="Paternal G-Sire"
                        onClickCard={(id) => setPedigreeRootId(id)} 
                      />
                      <AncestorCard 
                        node={pedigreeTree.father?.mother || null} 
                        gender="FEMALE" 
                        label="Paternal G-Dam"
                        onClickCard={(id) => setPedigreeRootId(id)} 
                      />
                    </div>

                    {/* Dam Side Grandparents */}
                    <div className="space-y-4 border-t border-zinc-900/60 pt-6">
                      <AncestorCard 
                        node={pedigreeTree.mother?.father || null} 
                        gender="MALE" 
                        label="Maternal G-Sire"
                        onClickCard={(id) => setPedigreeRootId(id)} 
                      />
                      <AncestorCard 
                        node={pedigreeTree.mother?.mother || null} 
                        gender="FEMALE" 
                        label="Maternal G-Dam"
                        onClickCard={(id) => setPedigreeRootId(id)} 
                      />
                    </div>
                  </div>

                  {/* Generation 3: Great Grandparents */}
                  <div className="flex flex-col gap-3 w-52 shrink-0">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3 text-center">G-Grandparents (3rd Gen)</p>
                    
                    {/* Sire Sire Side */}
                    <div className="space-y-2">
                      <AncestorCard node={pedigreeTree.father?.father?.father || null} gender="MALE" label="Sire G-G-Sire" onClickCard={(id) => setPedigreeRootId(id)} />
                      <AncestorCard node={pedigreeTree.father?.father?.mother || null} gender="FEMALE" label="Sire G-G-Dam" onClickCard={(id) => setPedigreeRootId(id)} />
                    </div>

                    {/* Sire Dam Side */}
                    <div className="space-y-2 pt-4 border-t border-zinc-900/30">
                      <AncestorCard node={pedigreeTree.father?.mother?.father || null} gender="MALE" onClickCard={(id) => setPedigreeRootId(id)} />
                      <AncestorCard node={pedigreeTree.father?.mother?.mother || null} gender="FEMALE" onClickCard={(id) => setPedigreeRootId(id)} />
                    </div>

                    {/* Dam Sire Side */}
                    <div className="space-y-2 pt-4 border-t border-zinc-900/30">
                      <AncestorCard node={pedigreeTree.mother?.father?.father || null} gender="MALE" onClickCard={(id) => setPedigreeRootId(id)} />
                      <AncestorCard node={pedigreeTree.mother?.father?.mother || null} gender="FEMALE" onClickCard={(id) => setPedigreeRootId(id)} />
                    </div>

                    {/* Dam Dam Side */}
                    <div className="space-y-2 pt-4 border-t border-zinc-900/30">
                      <AncestorCard node={pedigreeTree.mother?.mother?.father || null} gender="MALE" onClickCard={(id) => setPedigreeRootId(id)} />
                      <AncestorCard node={pedigreeTree.mother?.mother?.mother || null} gender="FEMALE" onClickCard={(id) => setPedigreeRootId(id)} />
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>
        </div>

      </div>
      
    </div>
  );
}

// Subcomponent: Pedigree ancestor node card
interface AncestorCardProps {
  node: any | null;
  gender?: 'MALE' | 'FEMALE';
  label?: string;
  isRoot?: boolean;
  onClickCard: (id: string) => void;
}

function AncestorCard({ node, gender, label, isRoot = false, onClickCard }: AncestorCardProps) {
  if (!node) {
    return (
      <div className="p-3.5 rounded-xl border border-dashed border-zinc-900 bg-zinc-950/20 text-center text-[10px] text-zinc-600 flex flex-col items-center justify-center h-20">
        <AlertCircle size={14} className="mb-1 text-zinc-700" />
        <span>Lineage Unknown</span>
        {gender && <span className="opacity-55 text-[8px] uppercase">({gender})</span>}
      </div>
    );
  }

  const isMale = node.gender === 'MALE';
  const displayLabel = label || (isMale ? 'Sire' : 'Dam');
  
  return (
    <div
      onClick={() => !isRoot && onClickCard(node.id)}
      className={`p-3.5 rounded-xl border text-left h-20 flex flex-col justify-between transition-all select-none ${
        isRoot 
          ? 'bg-emerald-500 border-emerald-400 text-black shadow-lg shadow-emerald-500/10' 
          : 'bg-zinc-900/60 border-zinc-850 hover:border-emerald-500/40 hover:bg-zinc-850/60 cursor-pointer'
      }`}
    >
      <div className="flex justify-between items-start">
        <span className={`text-[8px] font-bold uppercase tracking-wider ${isRoot ? 'text-black/60' : 'text-zinc-500'}`}>
          {displayLabel}
        </span>
        <span className={`text-[8px] px-1 rounded uppercase font-bold ${
          isRoot 
            ? 'bg-black/10 text-black' 
            : isMale ? 'bg-amber-500/10 text-amber-400' : 'bg-indigo-500/10 text-indigo-400'
        }`}>
          {node.gender}
        </span>
      </div>

      <div className="mt-1">
        <h4 className={`text-xs font-extrabold truncate ${isRoot ? 'text-black' : 'text-white'}`}>
          Tag: {node.earTag}
        </h4>
        <p className={`text-[9px] truncate ${isRoot ? 'text-black/75' : 'text-zinc-500'}`}>
          {node.breed || node.species} {node.name && `(${node.name})`}
        </p>
      </div>
    </div>
  );
}

// ==========================================================
// AI SMART WEIGHT SCANNER CARD COMPONENT
// ==========================================================
function AiScannerCard({ animalId }: { animalId: string }) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<WeightPrediction | null>(null);
  const [scanStage, setScanStage] = useState('');

  const handleSimulateScan = async () => {
    setIsScanning(true);
    setScanStage('Initializing computer vision feed...');

    setTimeout(() => {
      setScanStage('Detecting carcass contour points...');
    }, 800);

    setTimeout(() => {
      setScanStage('Analyzing volumetric muscle mass...');
    }, 1600);

    setTimeout(async () => {
      try {
        const result = await aiApi.predictWeight(animalId);
        setScanResult(result);
      } catch (err) {
        console.error(err);
      } finally {
        setIsScanning(false);
        setScanStage('');
      }
    }, 2500);
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-zinc-850 space-y-4 relative overflow-hidden">
      <style>{`
        @keyframes scanLaser {
          0% { top: 0%; opacity: 0.8; }
          50% { top: 100%; opacity: 1; }
          100% { top: 0%; opacity: 0.8; }
        }
        .laser-scanner-line {
          position: absolute;
          left: 0;
          width: 100%;
          height: 3px;
          background: #10b981;
          box-shadow: 0 0 10px #10b981, 0 0 20px #10b981;
          animation: scanLaser 2s infinite linear;
        }
      `}</style>

      <h3 className="text-sm font-bold text-white flex items-center gap-2">
        <Sparkles size={16} className="text-emerald-400" /> AI Weight Scan Estimation
      </h3>

      {/* Viewport Box */}
      {!scanResult && !isScanning ? (
        <div className="border border-dashed border-zinc-850 rounded-xl p-6 text-center space-y-4 bg-zinc-950/20">
          <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-850 flex items-center justify-center mx-auto text-zinc-500">
            <Camera size={20} />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-white">Carcass Structural Photo Analysis</p>
            <p className="text-[10px] text-zinc-500 leading-normal max-w-xs mx-auto">Upload or capture a lateral photo of the livestock animal to estimate current weight metrics using AI computer vision.</p>
          </div>
          <button
            onClick={handleSimulateScan}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs cursor-pointer shadow transition-colors"
          >
            Start simulated AI Scan
          </button>
        </div>
      ) : isScanning ? (
        <div className="relative border border-emerald-500/20 rounded-xl p-8 text-center bg-zinc-950/40 h-48 flex flex-col items-center justify-center overflow-hidden">
          {/* Laser Scanner Line */}
          <div className="laser-scanner-line" />
          
          <div className="w-8 h-8 rounded-full border-2 border-t-emerald-500 border-zinc-800 animate-spin mb-3" />
          <p className="text-xs font-extrabold text-emerald-400 animate-pulse">{scanStage}</p>
          <p className="text-[9px] text-zinc-500 mt-1 uppercase tracking-wider">Simulating Neural Network Analysis...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Results details */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-zinc-950/40 border border-zinc-900">
              <p className="text-[9px] text-zinc-500 uppercase font-bold">Estimated Weight</p>
              <p className="text-lg font-black text-emerald-400 mt-0.5">{scanResult?.estimatedWeight} kg</p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-950/40 border border-zinc-900">
              <p className="text-[9px] text-zinc-500 uppercase font-bold">AI Confidence</p>
              <p className="text-lg font-black text-indigo-400 mt-0.5">{scanResult?.confidence}%</p>
            </div>
          </div>

          {/* Growth projections area chart */}
          <div className="space-y-1.5">
            <h4 className="text-[10px] font-bold text-zinc-550 uppercase tracking-wider">6-Month Growth Projection</h4>
            <div className="h-28 w-full bg-zinc-950/20 border border-zinc-900/50 rounded-xl p-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={scanResult?.growthProjection} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <XAxis dataKey="month" tick={{ fill: '#4b5563', fontSize: 8 }} />
                  <YAxis tick={{ fill: '#4b5563', fontSize: 8 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#090d16', border: '1px solid #1f2937', borderRadius: '8px' }}
                    labelStyle={{ fontSize: 9, color: '#9ca3af', fontWeight: 'bold' }}
                    itemStyle={{ fontSize: 10, color: '#10b981' }}
                  />
                  <Area type="monotone" dataKey="predictedWeight" stroke="#10b981" fill="url(#growthGrad)" strokeWidth={1.5} />
                  <defs>
                    <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setScanResult(null)}
              className="w-full py-2 rounded-xl bg-zinc-900 hover:text-white border border-zinc-800 text-zinc-400 font-bold text-xs cursor-pointer transition-colors"
            >
              Reset Scan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

