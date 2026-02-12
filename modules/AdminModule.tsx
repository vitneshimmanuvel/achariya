
import React, { useState } from 'react';
import MapView from '../components/MapView';
import { Vehicle, Student } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { generateDriverPerformanceReport } from '../services/geminiService';

interface AdminModuleProps {
  buses: Vehicle[];
  students: Student[];
}

const AdminModule: React.FC<AdminModuleProps> = ({ buses, students }) => {
  const [selectedBus, setSelectedBus] = useState<Vehicle | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [view, setView] = useState<'fleet' | 'students' | 'analytics'>('fleet');

  const statusData = [
    { name: 'On Time', count: buses.filter(b => b.status === 'ON_TIME').length, color: '#16a34a' },
    { name: 'Delayed', count: buses.filter(b => b.status === 'DELAYED').length, color: '#eab308' },
    { name: 'Alert', count: buses.filter(b => b.status === 'MAJOR_DELAY').length, color: '#dc2626' },
  ];

  const attendanceData = [
    { name: 'Present', value: students.filter(s => s.status !== 'ABSENT' && s.status !== 'PENDING').length, fill: '#2563eb' },
    { name: 'Absent', value: students.filter(s => s.status === 'ABSENT').length, fill: '#dc2626' },
    { name: 'Pending', value: students.filter(s => s.status === 'PENDING').length, fill: '#94a3b8' },
  ];

  const handleGenReport = async () => {
    if (!selectedBus) return;
    setLoadingReport(true);
    try {
      const driverStats = `
        Driver: ${selectedBus.driverName}
        Vehicle: ${selectedBus.busNumber}
        Current Status: ${selectedBus.status}
        Fuel Level: ${selectedBus.fuelLevel}%
        Last Maintenance: ${selectedBus.lastMaintenance}
        Students Picked/Dropped: ${selectedBus.studentsPicked}/${selectedBus.studentsDropped}
        Avg Speed: ${selectedBus.speed} km/h
      `;
      const res = await generateDriverPerformanceReport(driverStats);
      setReport(res);
    } catch (err) {
      setReport("Failed to generate AI report. Check API connection.");
    } finally {
      setLoadingReport(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Navigation Header */}
      <div className="bg-white border-b border-slate-200 flex p-1 sticky top-0 z-20">
        <button 
          onClick={() => setView('fleet')}
          className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${view === 'fleet' ? 'bg-blue-50 text-blue-600' : 'text-slate-400'}`}
        >
          FLEET
        </button>
        <button 
          onClick={() => setView('students')}
          className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${view === 'students' ? 'bg-blue-50 text-blue-600' : 'text-slate-400'}`}
        >
          STUDENTS
        </button>
        <button 
          onClick={() => setView('analytics')}
          className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${view === 'analytics' ? 'bg-blue-50 text-blue-600' : 'text-slate-400'}`}
        >
          ANALYTICS
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {view === 'fleet' && (
          <>
            {/* KPI Summary */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center justify-center">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-2">
                  <i className="fas fa-bus text-lg"></i>
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Fleet</p>
                <p className="text-2xl font-black text-slate-800">{buses.length}</p>
              </div>
              <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center justify-center">
                <div className="w-10 h-10 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mb-2">
                  <i className="fas fa-route text-lg"></i>
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Routes Live</p>
                <p className="text-2xl font-black text-slate-800">12</p>
              </div>
            </div>

            {/* Global Map View */}
            <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-slate-100 flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  Live Fleet Radar
                </h3>
                <button className="text-blue-600 text-[10px] font-bold">FULLSCREEN</button>
              </div>
              <div className="h-60 rounded-3xl overflow-hidden shadow-inner border border-slate-100">
                <MapView vehicles={buses} />
              </div>
            </div>

            {/* Vehicle List */}
            <div className="flex flex-col gap-3">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Fleet Operations</h3>
              {buses.map(bus => (
                <div 
                  key={bus.id} 
                  onClick={() => { setSelectedBus(bus); setReport(null); }}
                  className={`bg-white rounded-3xl p-5 shadow-sm border transition-all cursor-pointer group hover:shadow-md ${
                    selectedBus?.id === bus.id ? 'border-blue-500 ring-2 ring-blue-500/10' : 'border-slate-100'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${
                        bus.status === 'ON_TIME' ? 'bg-green-50 text-green-600' : 
                        bus.status === 'DELAYED' ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'
                      }`}>
                        <i className="fas fa-bus text-xl"></i>
                      </div>
                      <div>
                        <h4 className="font-black text-slate-800 text-base">{bus.busNumber}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{bus.driverName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-[10px] font-black px-3 py-1 rounded-full inline-block ${
                        bus.status === 'ON_TIME' ? 'bg-green-100 text-green-700' : 
                        bus.status === 'DELAYED' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {bus.status.replace('_', ' ')}
                      </p>
                      <div className="flex items-center justify-end gap-2 mt-2">
                         <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                           <i className="fas fa-user-friends"></i> {bus.studentsPicked}/{bus.capacity}
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {view === 'students' && (
          <div className="flex flex-col gap-4">
             <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
                <h3 className="text-sm font-black text-slate-800 mb-6 uppercase">Attendance Overview</h3>
                <div className="h-48 flex justify-center items-center">
                   <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                         <Pie data={attendanceData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                            {attendanceData.map((entry, index) => (
                               <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                         </Pie>
                         <Tooltip />
                      </PieChart>
                   </ResponsiveContainer>
                   <div className="absolute flex flex-col items-center">
                      <span className="text-2xl font-black text-slate-800">82%</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">On Board</span>
                   </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-4">
                   {attendanceData.map(d => (
                     <div key={d.name} className="text-center">
                        <div className="text-[10px] font-black text-slate-400 mb-1">{d.name}</div>
                        <div className="text-sm font-black" style={{color: d.fill}}>{d.value}</div>
                     </div>
                   ))}
                </div>
             </div>
             
             <div className="flex flex-col gap-3">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Live Manifest</h3>
                {students.map(s => (
                  <div key={s.id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <img src={`https://picsum.photos/seed/${s.id}/80/80`} className="w-10 h-10 rounded-xl" alt="" />
                        <div>
                           <p className="font-bold text-slate-800 text-sm">{s.name}</p>
                           <p className="text-[10px] text-slate-400 font-bold uppercase">{s.stopName}</p>
                        </div>
                     </div>
                     <span className={`text-[10px] font-black px-2 py-1 rounded-lg ${
                       s.status === 'PICKED' ? 'bg-green-100 text-green-700' : 
                       s.status === 'DROPPED' ? 'bg-blue-100 text-blue-700' :
                       s.status === 'ABSENT' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'
                     }`}>
                       {s.status}
                     </span>
                  </div>
                ))}
             </div>
          </div>
        )}

        {view === 'analytics' && (
          <div className="flex flex-col gap-4">
             <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
                <h3 className="text-sm font-black text-slate-800 mb-6 uppercase">Weekly Performance</h3>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statusData}>
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                      <Tooltip cursor={{fill: '#f1f5f9'}} />
                      <Bar dataKey="count" radius={[10, 10, 0, 0]}>
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
             </div>

             <div className="bg-slate-900 text-white rounded-[2rem] p-8 shadow-2xl">
                <div className="flex items-center gap-4 mb-8">
                   <div className="w-14 h-14 bg-blue-600 rounded-3xl flex items-center justify-center shadow-xl border-2 border-blue-400/30">
                      <i className="fas fa-rocket text-xl"></i>
                   </div>
                   <div>
                      <h3 className="text-xl font-black">AI Control Panel</h3>
                      <p className="text-xs text-slate-400 font-medium tracking-wide">Optimization & Reports</p>
                   </div>
                </div>

                <div className="space-y-4">
                   <button className="w-full bg-white/10 hover:bg-white/20 text-white p-5 rounded-3xl flex items-center justify-between transition-all border border-white/10 group">
                      <div className="flex items-center gap-4 text-left">
                        <i className="fas fa-map-marked-alt text-xl text-blue-400"></i>
                        <div>
                          <p className="text-xs font-black uppercase tracking-widest">Route Optimizer</p>
                          <p className="text-[10px] text-slate-400">AI suggestion for 15% fuel saving</p>
                        </div>
                      </div>
                      <i className="fas fa-chevron-right text-xs group-hover:translate-x-1 transition-transform"></i>
                   </button>

                   <button className="w-full bg-white/10 hover:bg-white/20 text-white p-5 rounded-3xl flex items-center justify-between transition-all border border-white/10 group">
                      <div className="flex items-center gap-4 text-left">
                        <i className="fas fa-user-shield text-xl text-green-400"></i>
                        <div>
                          <p className="text-xs font-black uppercase tracking-widest">Safety Auditor</p>
                          <p className="text-[10px] text-slate-400">Review harsh braking events (3)</p>
                        </div>
                      </div>
                      <i className="fas fa-chevron-right text-xs group-hover:translate-x-1 transition-transform"></i>
                   </button>
                </div>
             </div>
          </div>
        )}

        {/* AI Performance Report Section (Overlay when selected) */}
        {selectedBus && (
          <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-xl z-[3000] p-6 flex flex-col overflow-hidden animate-fade-in">
             <div className="flex justify-between items-center mb-8">
                <button onClick={() => setSelectedBus(null)} className="w-12 h-12 rounded-2xl bg-white/10 text-white flex items-center justify-center active:scale-90 transition-all">
                  <i className="fas fa-chevron-left"></i>
                </button>
                <div className="text-center">
                  <h3 className="text-white font-black text-xl tracking-tight">{selectedBus.busNumber}</h3>
                  <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest">In-Depth Analysis</p>
                </div>
                <div className="w-12 h-12"></div>
             </div>

             <div className="flex-1 overflow-y-auto space-y-6">
                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-white/5 border border-white/10 p-5 rounded-3xl text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Fuel Status</p>
                      <p className="text-2xl font-black text-white">{selectedBus.fuelLevel}%</p>
                   </div>
                   <div className="bg-white/5 border border-white/10 p-5 rounded-3xl text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Speed Index</p>
                      <p className="text-2xl font-black text-white">{selectedBus.speed}</p>
                   </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                   <div className="flex justify-between items-center mb-6">
                      <h4 className="text-white font-black text-sm uppercase tracking-widest">Driver Performance</h4>
                      <button 
                        onClick={handleGenReport}
                        disabled={loadingReport}
                        className="bg-blue-600 text-white px-5 py-2.5 rounded-2xl text-[10px] font-black shadow-xl hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                      >
                        {loadingReport ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-sparkles"></i>}
                        AI REPORT
                      </button>
                   </div>

                   {report ? (
                     <div className="bg-white/10 p-5 rounded-2xl text-xs text-blue-100 leading-relaxed font-medium animate-pop-in border border-white/5">
                        {report}
                     </div>
                   ) : (
                     <div className="flex flex-col gap-6 py-4">
                        <div className="space-y-2">
                           <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase">
                              <span>Punctuality</span>
                              <span className="text-green-400">94%</span>
                           </div>
                           <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                              <div className="h-full bg-green-500 w-[94%]"></div>
                           </div>
                        </div>
                        <div className="space-y-2">
                           <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase">
                              <span>Fuel Efficiency</span>
                              <span className="text-blue-400">88%</span>
                           </div>
                           <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500 w-[88%]"></div>
                           </div>
                        </div>
                        <div className="space-y-2">
                           <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase">
                              <span>Safety Score</span>
                              <span className="text-orange-400">76%</span>
                           </div>
                           <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                              <div className="h-full bg-orange-500 w-[76%]"></div>
                           </div>
                        </div>
                     </div>
                   )}
                </div>

                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 text-center">
                   <p className="text-slate-400 text-xs font-medium mb-4">Last Service: {selectedBus.lastMaintenance}</p>
                   <button className="w-full bg-white text-slate-900 py-4 rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all">
                      Schedule Next Maintenance
                   </button>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminModule;
