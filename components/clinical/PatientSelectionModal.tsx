
import React, { useState } from 'react';
import { User as UserIcon, Activity, ArrowRight, ShieldAlert, Scale, Baby, AlertTriangle } from 'lucide-react';
import { useSimulation } from '../../features/vendor-hub/context/SimulationContext';

interface HabitusData {
  id: string;
  label: string;
  desc: string;
  thicknessCm: number;
  mu: number;
  icon: React.ElementType;
}

const HABITUS_OPTIONS: HabitusData[] = [
  { id: 'slender', label: 'Slender / Child', desc: 'Pediatric or Asthenic', thicknessCm: 16, mu: 0.18, icon: Baby },
  { id: 'average', label: 'Average Adult', desc: 'Sthenic Body Type', thicknessCm: 24, mu: 0.21, icon: UserIcon },
  { id: 'hypersthenic', label: 'Large / Obese', desc: 'Hypersthenic (>30 BMI)', thicknessCm: 32, mu: 0.25, icon: Scale }
];

export const PatientSelectionModal: React.FC = () => {
  const { startSession } = useSimulation();
  
  const [patientName, setPatientName] = useState('');
  const [patientId] = useState(`PT-${Math.floor(Math.random() * 100000)}`);
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [selectedHabitusId, setSelectedHabitusId] = useState('average');
  const [lmpChecked, setLmpChecked] = useState(false);

  const isFemale = gender === 'Female';
  const ageNum = parseInt(age) || 0;
  const isChildBearing = ageNum >= 12 && ageNum <= 55;
  const showLMP = isFemale && isChildBearing;
  
  const canStart = patientName.trim().length >= 2 && age.length > 0 && (!showLMP || lmpChecked);

  const handleStart = () => {
    if (!canStart) return;
    const habitus = HABITUS_OPTIONS.find(h => h.id === selectedHabitusId) || HABITUS_OPTIONS[1];
    startSession({
      id: patientId,
      name: patientName,
      habitus: habitus.label,
      thicknessCm: habitus.thicknessCm,
      attenuationCoefficient: habitus.mu
    });
  };

  return (
    <div className="fixed inset-0 bg-[#050a14]/95 backdrop-blur-xl flex items-center justify-center z-[100] p-4">
      <div className="bg-[#161B22] border border-[#30363D] rounded-[2rem] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-[#30363D] bg-[#0D1117] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#00D9FF]/10 flex items-center justify-center text-[#00D9FF] border border-[#00D9FF]/20">
            <Activity size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Patient Entry Gateway</h2>
            <p className="text-xs text-[#8B949E] uppercase tracking-widest font-bold">Physics Initialization Layer</p>
          </div>
        </div>

        <div className="p-8 overflow-y-auto space-y-8 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <label className="text-[10px] font-bold text-[#8B949E] uppercase tracking-wider">Demographic Identity</label>
              <div className="space-y-4">
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B949E]" />
                  <input 
                    type="text" 
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="w-full bg-[#0D1117] border border-[#30363D] rounded-xl py-4 pl-12 pr-4 text-sm text-white focus:border-[#00D9FF] outline-none transition-all placeholder:text-[#8B949E]/30"
                    placeholder="Full Patient Name"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#0D1117] border border-[#30363D] rounded-xl px-4 py-3">
                    <span className="text-[8px] text-[#8B949E] uppercase font-bold block mb-1">MRN</span>
                    <span className="font-mono text-xs text-[#00D9FF]">{patientId}</span>
                  </div>
                  <input 
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="bg-[#0D1117] border border-[#30363D] rounded-xl px-4 py-3 text-sm text-white focus:border-[#00D9FF] outline-none"
                    placeholder="Age"
                  />
                </div>
                <div className="flex bg-[#0D1117] p-1.5 rounded-xl border border-[#30363D]">
                  {['Male', 'Female'].map((g) => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${gender === g ? 'bg-[#1E3A5F] text-[#00D9FF]' : 'text-[#8B949E]'}`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <label className="text-[10px] font-bold text-[#8B949E] uppercase tracking-wider">Body Habitus</label>
              <div className="grid grid-cols-1 gap-3">
                {HABITUS_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setSelectedHabitusId(option.id)}
                    className={`relative flex items-center gap-4 p-4 rounded-xl border transition-all ${selectedHabitusId === option.id ? 'bg-[#00D9FF]/10 border-[#00D9FF]' : 'bg-[#0D1117] border-[#30363D]'}`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${selectedHabitusId === option.id ? 'bg-[#00D9FF] text-[#0A1628]' : 'bg-[#161B22]'}`}>
                      {(() => {
                        const Icon = option.icon as any;
                        return <Icon size={24} />;
                      })()}
                    </div>
                    <div>
                      <div className="text-sm font-bold">{option.label}</div>
                      <div className="text-[10px] opacity-60">{option.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {showLMP && (
            <div className="bg-[#DA3633]/5 border border-[#DA3633]/20 rounded-2xl p-5 flex gap-5">
              <ShieldAlert size={24} className="text-[#DA3633] shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-[#DA3633]">Safety Lock</h4>
                <p className="text-xs text-gray-400 mb-3">Verify pregnancy status (LMP) for radiation safety.</p>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={lmpChecked} onChange={(e) => setLmpChecked(e.target.checked)} className="w-5 h-5 accent-[#DA3633]" />
                  <span className="text-xs font-bold">LMP Verified</span>
                </label>
              </div>
            </div>
          )}
        </div>

        <div className="p-8 border-t border-[#30363D] bg-[#0D1117]">
          <button 
            onClick={handleStart}
            disabled={!canStart}
            className={`w-full py-5 rounded-2xl font-bold uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${canStart ? 'bg-[#00D9FF] text-[#0A1628] hover:scale-[1.02]' : 'opacity-30 cursor-not-allowed'}`}
          >
            Launch Workstation <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
