import { useState } from 'react';
import { useFarms } from '../hooks/useFarms';
import { Landmark, Plus, Trash2, Users, UserPlus, ShieldAlert, CheckCircle, HelpCircle } from 'lucide-react';

export default function FarmsConfigPage() {
  const {
    useShedsQuery,
    useFarmUsersQuery,
    createShed,
    deleteShed,
    createPen,
    deletePen,
    assignUser,
    unassignUser,
    isCreatingShed,
    isAssigningUser,
    assignUserError
  } = useFarms();

  const [activeTab, setActiveTab] = useState<'layout' | 'staff'>('layout');
  
  // Shed builder state
  const [shedName, setShedName] = useState('');
  const [shedCode, setShedCode] = useState('');
  const [newPenState, setNewPenState] = useState<{ [shedId: string]: { name: string; capacity: number } }>({});

  // Staff assignment state
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState('WORKER');
  const [successMessage, setSuccessMessage] = useState('');

  // Load queries
  const { data: sheds, isLoading: isLoadingSheds } = useShedsQuery();
  const { data: staff, isLoading: isLoadingStaff } = useFarmUsersQuery();

  // Create Shed Handler
  const handleCreateShed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shedName || !shedCode) return;
    createShed({ name: shedName, code: shedCode }, {
      onSuccess: () => {
        setShedName('');
        setShedCode('');
      }
    });
  };

  // Create Pen Handler
  const handleCreatePen = (shedId: string) => {
    const penInfo = newPenState[shedId];
    if (!penInfo || !penInfo.name || !penInfo.capacity) return;
    
    createPen({ shedId, name: penInfo.name, capacity: Number(penInfo.capacity) }, {
      onSuccess: () => {
        setNewPenState(prev => ({
          ...prev,
          [shedId]: { name: '', capacity: 10 }
        }));
      }
    });
  };

  // Assign Staff Handler
  const handleAssignStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffEmail || !staffRole) return;
    setSuccessMessage('');
    assignUser({ email: staffEmail, roleName: staffRole }, {
      onSuccess: () => {
        setStaffEmail('');
        setSuccessMessage('Staff member successfully assigned to farm!');
        setTimeout(() => setSuccessMessage(''), 4000);
      }
    });
  };

  const handlePenInputChange = (shedId: string, field: 'name' | 'capacity', value: any) => {
    setNewPenState(prev => ({
      ...prev,
      [shedId]: {
        ...(prev[shedId] || { name: '', capacity: 10 }),
        [field]: value
      }
    }));
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header & Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-900 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Farm Settings</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Manage enclosures layout and staff access permissions</p>
        </div>
        <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-900 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('layout')}
            className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              activeTab === 'layout' ? 'bg-emerald-500 text-black shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Sheds & Pens Layout
          </button>
          <button
            onClick={() => setActiveTab('staff')}
            className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              activeTab === 'staff' ? 'bg-emerald-500 text-black shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Staff Access Control
          </button>
        </div>
      </div>

      {/* ==========================================
          TAB: SHEDS & PENS ENCLOSURES LAYOUT
          ========================================== */}
      {activeTab === 'layout' && (
        <div className="grid lg:grid-cols-12 gap-6">
          
          {/* Left: Create Shed Form */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-panel rounded-2xl p-6 border border-zinc-850 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Landmark size={16} className="text-emerald-400" /> Add New Shed Enclosure
              </h3>
              
              <form onSubmit={handleCreateShed} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Shed Name</label>
                  <input
                    type="text"
                    required
                    value={shedName}
                    onChange={(e) => setShedName(e.target.value)}
                    placeholder="Shed A - Lactating Goats"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Shed Code</label>
                  <input
                    type="text"
                    required
                    value={shedCode}
                    onChange={(e) => setShedCode(e.target.value)}
                    placeholder="SHEDA"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isCreatingShed}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs rounded-lg py-2 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus size={14} /> {isCreatingShed ? 'Creating...' : 'Create Shed'}
                </button>
              </form>
            </div>
          </div>

          {/* Right: Enclosure Builder List */}
          <div className="lg:col-span-8 space-y-4">
            <h3 className="text-sm font-bold text-zinc-400">Current Farm Layout</h3>
            
            {isLoadingSheds ? (
              <div className="flex items-center justify-center p-12 bg-zinc-950/20 border border-zinc-900 rounded-2xl">
                <div className="w-6 h-6 border-2 border-t-emerald-500 border-emerald-500/20 rounded-full animate-spin" />
              </div>
            ) : sheds && sheds.length === 0 ? (
              <div className="p-12 border border-dashed border-zinc-850 rounded-2xl text-center text-xs text-zinc-500">
                No sheds registered yet. Setup your first shed enclosure to partition pens.
              </div>
            ) : (
              <div className="space-y-4">
                {sheds && sheds.map((shed) => (
                  <ShedCard
                    key={shed.id}
                    shed={shed}
                    onDeleteShed={deleteShed}
                    onAddPen={handleCreatePen}
                    onDeletePen={deletePen}
                    penState={newPenState[shed.id] || { name: '', capacity: 10 }}
                    onPenStateChange={(field, val) => handlePenInputChange(shed.id, field, val)}
                  />
                ))}
              </div>
            )}
          </div>
          
        </div>
      )}

      {/* ==========================================
          TAB: STAFF ACCESS CONTROL
          ========================================== */}
      {activeTab === 'staff' && (
        <div className="grid lg:grid-cols-12 gap-6">
          
          {/* Left: Assign User Form */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-panel rounded-2xl p-6 border border-zinc-850 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <UserPlus size={16} className="text-emerald-400" /> Assign Staff Member
              </h3>

              {successMessage && (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-1.5 justify-center">
                  <CheckCircle size={14} /> {successMessage}
                </div>
              )}

              {assignUserError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-1.5 justify-center">
                  <ShieldAlert size={14} /> {(assignUserError as any)?.response?.data?.message || 'Assignment failed'}
                </div>
              )}

              <form onSubmit={handleAssignStaff} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Staff Member Email</label>
                  <input
                    type="email"
                    required
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    placeholder="vet@pashumitra.com"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Operational Role</label>
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-3 py-2 text-white text-xs outline-none transition-all"
                  >
                    <option value="FARM_OWNER">Farm Owner (Co-Owner)</option>
                    <option value="FARM_MANAGER">Farm Manager</option>
                    <option value="VETERINARIAN">Veterinarian</option>
                    <option value="WORKER">Worker</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isAssigningUser}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs rounded-lg py-2 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus size={14} /> {isAssigningUser ? 'Assigning...' : 'Assign User'}
                </button>
              </form>
            </div>
          </div>

          {/* Right: Assigned Staff List */}
          <div className="lg:col-span-8 space-y-4">
            <h3 className="text-sm font-bold text-zinc-400">Assigned Staff Directory</h3>

            {isLoadingStaff ? (
              <div className="flex items-center justify-center p-12 bg-zinc-950/20 border border-zinc-900 rounded-2xl">
                <div className="w-6 h-6 border-2 border-t-emerald-500 border-emerald-500/20 rounded-full animate-spin" />
              </div>
            ) : staff && staff.length === 0 ? (
              <div className="p-12 border border-dashed border-zinc-850 rounded-2xl text-center text-xs text-zinc-500">
                No staff members associated. Map coworkers to help log animal checks.
              </div>
            ) : (
              <div className="glass-panel rounded-2xl border border-zinc-850 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-zinc-900/60 border-b border-zinc-850 text-zinc-500 font-bold uppercase text-[10px]">
                        <th className="p-4">Name</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Farm Role</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900">
                      {staff && staff.map((member) => (
                        <tr key={member.userId} className="hover:bg-zinc-900/20 transition-colors">
                          <td className="p-4 font-bold text-white">{member.firstName} {member.lastName}</td>
                          <td className="p-4 text-zinc-400">{member.email}</td>
                          <td className="p-4">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-semibold bg-zinc-800 text-emerald-400 uppercase tracking-wider">
                              {member.role.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => {
                                if (confirm('Are you sure you want to revoke this user\'s access to the farm?')) {
                                  unassignUser(member.userId);
                                }
                              }}
                              className="text-zinc-500 hover:text-red-400 cursor-pointer p-1 transition-colors"
                              title="Revoke Farm Access"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
          
        </div>
      )}

    </div>
  );
}

// Subcomponent: Shed Enclosure Layout Card
interface ShedCardProps {
  shed: any;
  onDeleteShed: (id: string) => void;
  onAddPen: (shedId: string) => void;
  onDeletePen: (id: string) => void;
  penState: { name: string; capacity: number };
  onPenStateChange: (field: 'name' | 'capacity', val: any) => void;
}

function ShedCard({ shed, onDeleteShed, onAddPen, onDeletePen, penState, onPenStateChange }: ShedCardProps) {
  const { usePensQuery } = useFarms();
  const { data: pens, isLoading: isLoadingPens } = usePensQuery(shed.id);

  return (
    <div className="glass-panel rounded-2xl border border-zinc-850 overflow-hidden shadow-lg">
      {/* Header */}
      <div className="bg-zinc-950/80 px-6 py-4 border-b border-zinc-850 flex items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-white">{shed.name}</h4>
          <p className="text-[10px] text-zinc-500">Code: {shed.code}</p>
        </div>
        <button
          onClick={() => {
            if (confirm('Deletings a shed will delete all pens inside it. Continue?')) {
              onDeleteShed(shed.id);
            }
          }}
          className="text-zinc-500 hover:text-red-400 cursor-pointer p-1.5 transition-colors"
          title="Delete Shed"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Content: List Pens + Create Pen Form */}
      <div className="p-6 space-y-6">
        
        {/* Pens Grid */}
        <div className="space-y-3">
          <h5 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Pens in Enclosure</h5>
          
          {isLoadingPens ? (
            <div className="h-10 flex items-center justify-center"><div className="w-4 h-4 border-2 border-t-emerald-500 border-zinc-800 rounded-full animate-spin" /></div>
          ) : pens && pens.length === 0 ? (
            <p className="text-xs text-zinc-600 italic">No pens inside this shed. Create one below.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {pens && pens.map((pen) => (
                <div key={pen.id} className="p-3 bg-zinc-900/60 border border-zinc-800/80 rounded-xl flex items-center justify-between hover:border-zinc-700 transition-colors">
                  <div>
                    <h6 className="text-xs font-bold text-white">{pen.name}</h6>
                    <p className="text-[10px] text-zinc-500">Capacity: <span className="text-emerald-400 font-bold">{pen.capacity}</span> head</p>
                  </div>
                  <button
                    onClick={() => onDeletePen(pen.id)}
                    className="text-zinc-650 hover:text-red-400 cursor-pointer p-1 transition-colors"
                    title="Remove Pen"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Pen form inside this Shed */}
        <div className="border-t border-zinc-900 pt-4 space-y-3">
          <h5 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Add Pen Partition</h5>
          
          <div className="grid sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-7">
              <label className="block text-[9px] font-bold text-zinc-600 mb-1">Pen Name</label>
              <input
                type="text"
                value={penState.name}
                onChange={(e) => onPenStateChange('name', e.target.value)}
                placeholder="Pen 1 - Pregnant Ewes"
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2.5 py-1.5 text-white text-xs outline-none transition-all"
              />
            </div>
            
            <div className="sm:col-span-3">
              <label className="block text-[9px] font-bold text-zinc-600 mb-1">Max Capacity</label>
              <input
                type="number"
                min={1}
                value={penState.capacity}
                onChange={(e) => onPenStateChange('capacity', e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg px-2.5 py-1.5 text-white text-xs outline-none transition-all"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={() => onAddPen(shed.id)}
                className="w-full bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-emerald-500/40 text-emerald-400 hover:text-emerald-300 font-bold text-xs rounded-lg py-1.5 flex items-center justify-center cursor-pointer transition-colors"
              >
                Add
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
