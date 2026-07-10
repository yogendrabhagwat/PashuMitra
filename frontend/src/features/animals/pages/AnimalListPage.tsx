import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnimals } from '../hooks/useAnimals';
import { useFarms } from '../../farms/hooks/useFarms';
import { 
  Plus, Search, Filter, ArrowUpDown, Landmark, 
  MapPin, Scale, ChevronRight, X, Sparkles, CheckSquare, Calendar
} from 'lucide-react';

export default function AnimalListPage() {
  const navigate = useNavigate();
  const { useAnimalsListQuery, createAnimal, isCreating, createError } = useAnimals();
  const { useShedsQuery, usePensQuery } = useFarms();

  // Search, filter, sorting, and pagination state
  const [search, setSearch] = useState('');
  const [species, setSpecies] = useState('');
  const [gender, setGender] = useState('');
  const [status, setStatus] = useState('');
  const [shedId, setShedId] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  // Register Drawer/Modal toggle
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  // Register Form State
  const [earTag, setEarTag] = useState('');
  const [name, setName] = useState('');
  const [rfid, setRfid] = useState('');
  const [formSpecies, setFormSpecies] = useState('cow');
  const [breed, setBreed] = useState('');
  const [formGender, setFormGender] = useState<'MALE' | 'FEMALE' | 'CASTRATED'>('FEMALE');
  const [color, setColor] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState(new Date().toISOString().split('T')[0]);
  const [birthWeight, setBirthWeight] = useState('');
  const [currentWeight, setCurrentWeight] = useState('');
  const [formShedId, setFormShedId] = useState('');
  const [formPenId, setFormPenId] = useState('');
  const [fatherId, setFatherId] = useState('');
  const [motherId, setMotherId] = useState('');
  
  // Queries
  const { data: sheds } = useShedsQuery();
  const { data: pens } = usePensQuery(formShedId); // Dynamically loads pens for selected form shed!

  const { data: result, isLoading, refetch } = useAnimalsListQuery({
    search,
    species: species || undefined,
    gender: gender || undefined,
    status: status || undefined,
    shedId: shedId || undefined,
    sortBy,
    sortOrder,
    page,
    limit: 12
  });

  const animals = result?.items || [];
  const totalPages = result?.totalPages || 1;

  // Age helper
  const getAge = (dobString: string) => {
    const dob = new Date(dobString);
    const diffMs = Date.now() - dob.getTime();
    const ageDate = new Date(diffMs);
    const years = Math.abs(ageDate.getUTCFullYear() - 1970);
    const months = ageDate.getUTCMonth();
    
    if (years > 0) {
      return `${years}y ${months}m`;
    }
    return `${months}m`;
  };

  // Submit Handler
  const handleRegisterAnimal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!earTag || !formSpecies || !dateOfBirth) return;

    const payload = {
      earTag,
      name: name || undefined,
      rfid: rfid || undefined,
      species: formSpecies,
      breed: breed || undefined,
      gender: formGender,
      color: color || undefined,
      dateOfBirth: new Date(dateOfBirth).toISOString(),
      birthWeight: birthWeight ? Number(birthWeight) : undefined,
      currentWeight: currentWeight ? Number(currentWeight) : undefined,
      shedId: formShedId || undefined,
      penId: formPenId || undefined,
      fatherId: fatherId || undefined,
      motherId: motherId || undefined,
    };

    createAnimal(payload, {
      onSuccess: () => {
        setIsRegisterOpen(false);
        // Reset form
        setEarTag('');
        setName('');
        setRfid('');
        setBreed('');
        setColor('');
        setBirthWeight('');
        setCurrentWeight('');
        setFormShedId('');
        setFormPenId('');
        setFatherId('');
        setMotherId('');
      }
    });
  };

  return (
    <div className="space-y-6 relative min-h-[80vh]">
      
      {/* 1. Header Toolbar */}
      <div className="flex items-center justify-between gap-4 border-b border-zinc-900 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Livestock Directory</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Track animal profiles, lineages, weight logs, and parameters</p>
        </div>
        <button
          onClick={() => setIsRegisterOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-black font-bold text-xs cursor-pointer shadow-lg shadow-emerald-500/10 transition-colors"
        >
          <Plus size={16} /> Register Animal
        </button>
      </div>

      {/* 2. Search & Filters Panel */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 p-4 rounded-2xl bg-zinc-900/40 border border-zinc-850">
        {/* Search */}
        <div className="col-span-2 relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500">
            <Search size={14} />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ear tag, name, breed..."
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl pl-9 pr-3 py-2 text-white text-xs outline-none transition-all"
          />
        </div>

        {/* Species */}
        <div>
          <select
            value={species}
            onChange={(e) => setSpecies(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-zinc-400 text-xs outline-none transition-all"
          >
            <option value="">All Species</option>
            <option value="cow">Cows</option>
            <option value="buffalo">Buffaloes</option>
            <option value="goat">Goats</option>
            <option value="sheep">Sheep</option>
            <option value="pig">Pigs</option>
          </select>
        </div>

        {/* Gender */}
        <div>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-zinc-400 text-xs outline-none transition-all"
          >
            <option value="">All Genders</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="CASTRATED">Castrated</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-zinc-400 text-xs outline-none transition-all"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SOLD">Sold</option>
            <option value="SICK">Sick</option>
            <option value="DEAD">Dead</option>
            <option value="QUARANTINED">Quarantined</option>
          </select>
        </div>

        {/* Sort option */}
        <div>
          <button
            onClick={() => {
              setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
            }}
            className="w-full flex items-center justify-between bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-xl px-3 py-2 text-zinc-400 text-xs transition-colors"
          >
            <span>Sort by DOB</span>
            <ArrowUpDown size={14} />
          </button>
        </div>
      </div>

      {/* 3. Catalog Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center p-24">
          <div className="w-8 h-8 border-2 border-t-emerald-500 border-zinc-800 rounded-full animate-spin" />
        </div>
      ) : animals.length === 0 ? (
        <div className="p-16 border border-dashed border-zinc-850 rounded-2xl text-center text-zinc-500 space-y-3">
          <p className="text-sm">No animals match your search query or filters.</p>
          <button
            onClick={() => {
              setSearch('');
              setSpecies('');
              setGender('');
              setStatus('');
            }}
            className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs cursor-pointer hover:bg-zinc-850 transition-all"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {animals.map((animal) => (
              <div
                key={animal.id}
                onClick={() => navigate(`/animals/${animal.id}`)}
                className="glass-card hover:bg-zinc-800/30 border border-zinc-800 hover:border-emerald-500/40 rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer group transition-all"
              >
                {/* Top parameters */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                      Tag: {animal.earTag}
                    </h3>
                    <p className="text-[10px] text-zinc-500 mt-0.5 capitalize">{animal.species} | {animal.breed || 'Mixed'}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                    animal.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400' :
                    animal.status === 'SICK' ? 'bg-red-500/10 text-red-400' : 'bg-zinc-800 text-zinc-400'
                  }`}>
                    {animal.status}
                  </span>
                </div>

                {/* Mid Details */}
                <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-400 bg-zinc-950/40 border border-zinc-900 rounded-xl p-3">
                  <div>
                    <span className="text-zinc-650 block uppercase text-[8px] font-bold">Age</span>
                    <span className="text-white font-bold">{getAge(animal.dateOfBirth)}</span>
                  </div>
                  <div>
                    <span className="text-zinc-650 block uppercase text-[8px] font-bold">Weight</span>
                    <span className="text-white font-bold">{animal.currentWeight ? `${animal.currentWeight} kg` : 'None'}</span>
                  </div>
                </div>

                {/* Location context footer */}
                <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1">
                  <div className="flex items-center gap-1">
                    <Landmark size={12} className="text-zinc-600" />
                    <span className="truncate max-w-[120px]">{animal.shed?.name || 'Unassigned'}</span>
                  </div>
                  <span className="text-zinc-400 font-semibold group-hover:text-white flex items-center gap-0.5 transition-colors">
                    View Profile <ChevronRight size={12} />
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination controls */}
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
          DRAWER: REGISTER ANIMAL FORM
          ========================================== */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop overlay */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsRegisterOpen(false)}
          />

          {/* Sliding Panel */}
          <div className="relative w-full max-w-lg bg-zinc-950 border-l border-zinc-900 h-full flex flex-col z-10 animate-slide-in">
            
            {/* Drawer Header */}
            <div className="px-6 py-4 border-b border-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Register Livestock</h3>
              </div>
              <button
                onClick={() => setIsRegisterOpen(false)}
                className="p-1 rounded bg-zinc-900 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Drawer Form Scroll Area */}
            <form onSubmit={handleRegisterAnimal} className="flex-1 overflow-y-auto p-6 space-y-4">
              {createError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center">
                  {(createError as any)?.response?.data?.message || 'Registration failed'}
                </div>
              )}

              {/* Tag / Name */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Ear Tag *</label>
                  <input
                    type="text"
                    required
                    value={earTag}
                    onChange={(e) => setEarTag(e.target.value)}
                    placeholder="e.g. PM-1024"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Nickname</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Siri"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none transition-all"
                  />
                </div>
              </div>

              {/* RFID microchip */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">RFID Code (optional)</label>
                <input
                  type="text"
                  value={rfid}
                  onChange={(e) => setRfid(e.target.value)}
                  placeholder="e.g. RFID982731"
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none transition-all"
                />
              </div>

              {/* Species / Breed / Gender */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Species</label>
                  <select
                    value={formSpecies}
                    onChange={(e) => setFormSpecies(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none transition-all"
                  >
                    <option value="cow">Cow</option>
                    <option value="buffalo">Buffalo</option>
                    <option value="goat">Goat</option>
                    <option value="sheep">Sheep</option>
                    <option value="pig">Pig</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Breed</label>
                  <input
                    type="text"
                    value={breed}
                    onChange={(e) => setBreed(e.target.value)}
                    placeholder="e.g. Jamunapari"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Gender</label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value as any)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none"
                  >
                    <option value="FEMALE">Female</option>
                    <option value="MALE">Male</option>
                    <option value="CASTRATED">Castrated</option>
                  </select>
                </div>
              </div>

              {/* Color markings */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Color Markings</label>
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="e.g. Brown patches on neck"
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                />
              </div>

              {/* DOB / Birth Weight / Current Weight */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Birth Date *</label>
                  <input
                    type="date"
                    required
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Birth Wt (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={birthWeight}
                    onChange={(e) => setBirthWeight(e.target.value)}
                    placeholder="3.5"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2.5 py-2 text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Current Wt (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={currentWeight}
                    onChange={(e) => setCurrentWeight(e.target.value)}
                    placeholder="45.0"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2.5 py-2 text-white text-xs outline-none"
                  />
                </div>
              </div>

              {/* Shed / Pen selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Shed Enclosure</label>
                  <select
                    value={formShedId}
                    onChange={(e) => {
                      setFormShedId(e.target.value);
                      setFormPenId(''); // Reset pen when shed changes
                    }}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none"
                  >
                    <option value="">Unassigned</option>
                    {sheds && sheds.map((shed) => (
                      <option key={shed.id} value={shed.id}>{shed.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Pen Partition</label>
                  <select
                    value={formPenId}
                    onChange={(e) => setFormPenId(e.target.value)}
                    disabled={!formShedId}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2 py-2 text-white text-xs outline-none disabled:opacity-50"
                  >
                    <option value="">Unassigned</option>
                    {pens && pens.map((pen) => (
                      <option key={pen.id} value={pen.id}>{pen.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Parents (Father / Mother ID) */}
              <div className="grid grid-cols-2 gap-4 border-t border-zinc-900 pt-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Sire ID (Father UUID)</label>
                  <input
                    type="text"
                    value={fatherId}
                    onChange={(e) => setFatherId(e.target.value)}
                    placeholder="Sire animal UUID"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Dam ID (Mother UUID)</label>
                  <input
                    type="text"
                    value={motherId}
                    onChange={(e) => setMotherId(e.target.value)}
                    placeholder="Dam animal UUID"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none"
                  />
                </div>
              </div>

              {/* Submit panel */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isCreating}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-black font-bold text-sm rounded-lg py-2.5 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  {isCreating ? 'Registering...' : 'Complete Registration'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
