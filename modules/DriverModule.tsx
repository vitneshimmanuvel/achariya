
import React, { useState } from 'react';
import { Vehicle, Student } from '../types';
import MapView from '../components/MapView';

interface DriverModuleProps {
  bus: Vehicle;
  students: Student[];
  onUpdateStatus: (id: string, status: Student['status']) => void;
}

const DriverModule: React.FC<DriverModuleProps> = ({ bus, students, onUpdateStatus }) => {
  const [isTripStarted, setIsTripStarted] = useState(false);
  const [activeView, setActiveView] = useState<'LIST' | 'MAP'>('LIST');
  const [filter, setFilter] = useState<Student['status'] | 'ALL'>('ALL');

  const filteredStudents = students.filter(s => filter === 'ALL' || s.status === filter);

  const stats = {
    pending: students.filter(s => s.status === 'PENDING').length,
    picked: students.filter(s => s.status === 'PICKED').length,
    dropped: students.filter(s => s.status === 'DROPPED').length,
    absent: students.filter(s => s.status === 'ABSENT').length,
  };

  return (
    <div className="flex flex-col h-full bg-slate-100">
      {/* Header Info */}
      <div className="bg-blue-700 text-white p-6 shadow-lg z-20">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-black leading-none mb-1">Morning Route</h2>
            <p className="text-blue-200 text-xs font-bold uppercase tracking-widest">{bus.busNumber} • Route {bus.routeId}</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setActiveView(prev => prev === 'LIST' ? 'MAP' : 'LIST')}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${activeView === 'MAP' ? 'bg-white text-blue-700 shadow-xl' : 'bg-blue-600 text-blue-100'}`}
            >
              <i className={`fas ${activeView === 'LIST' ? 'fa-map-marked-alt' : 'fa-list-ul'}`}></i>
            </button>
          </div>
        </div>

        {!isTripStarted ? (
          <button 
            onClick={() => setIsTripStarted(true)}
            className="w-full bg-white text-blue-700 py-5 rounded-3xl font-black text-lg shadow-2xl hover:bg-blue-50 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
          >
            <i className="fas fa-play-circle"></i> START TRIP
          </button>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: 'Pending', val: stats.pending, color: 'bg-orange-400' },
              { label: 'Picked', val: stats.picked, color: 'bg-green-400' },
              { label: 'Dropped', val: stats.dropped, color: 'bg-blue-400' },
              { label: 'Absent', val: stats.absent, color: 'bg-red-400' },
            ].map(s => (
              <div key={s.label} className="bg-white/10 backdrop-blur-md p-2 rounded-xl text-center border border-white/10">
                <p className="text-[8px] font-bold uppercase text-blue-100 mb-1">{s.label}</p>
                <p className="text-lg font-black">{s.val}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-hidden relative">
        {activeView === 'LIST' ? (
          <div className="h-full overflow-y-auto p-4 flex flex-col gap-4">
            {isTripStarted && (
              <>
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {(['ALL', 'PENDING', 'PICKED', 'DROPPED', 'ABSENT'] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`px-4 py-2 rounded-full text-[10px] font-bold whitespace-nowrap transition-all border ${
                        filter === f ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-white text-slate-400 border-slate-200'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-4">
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map(student => (
                      <div key={student.id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 animate-fade-in relative overflow-hidden group">
                        <div className={`absolute top-0 left-0 w-1.5 h-full ${
                          student.status === 'PICKED' ? 'bg-green-500' :
                          student.status === 'DROPPED' ? 'bg-blue-500' :
                          student.status === 'ABSENT' ? 'bg-red-500' :
                          'bg-orange-500'
                        }`}></div>
                        
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-slate-100 overflow-hidden border border-slate-50">
                              <img src={`https://picsum.photos/seed/${student.id}/120/120`} alt="Student" />
                            </div>
                            <div>
                              <h4 className="font-black text-slate-800">{student.name}</h4>
                              <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                <i className="fas fa-map-marker-alt text-red-500"></i>
                                {student.stopName}
                              </p>
                            </div>
                          </div>
                          <a href={`tel:${student.phone}`} className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-100">
                            <i className="fas fa-phone-alt text-sm"></i>
                          </a>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <button 
                            onClick={() => onUpdateStatus(student.id, 'PICKED')}
                            className={`py-3 rounded-2xl text-[10px] font-black transition-all border ${
                              student.status === 'PICKED' ? 'bg-green-600 text-white border-green-600' : 'bg-slate-50 text-slate-400 border-slate-100'
                            }`}
                          >
                            PICKUP
                          </button>
                          <button 
                            onClick={() => onUpdateStatus(student.id, 'DROPPED')}
                            className={`py-3 rounded-2xl text-[10px] font-black transition-all border ${
                              student.status === 'DROPPED' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-400 border-slate-100'
                            }`}
                          >
                            DROP
                          </button>
                          <button 
                            onClick={() => onUpdateStatus(student.id, 'ABSENT')}
                            className={`py-3 rounded-2xl text-[10px] font-black transition-all border ${
                              student.status === 'ABSENT' ? 'bg-red-600 text-white border-red-600' : 'bg-slate-50 text-slate-400 border-slate-100'
                            }`}
                          >
                            ABSENT
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 opacity-40">
                      <i className="fas fa-search text-4xl mb-3"></i>
                      <p className="text-sm font-bold">No students found</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="h-full w-full animate-fade-in relative">
             <MapView 
               vehicles={[bus]} 
               students={students} 
               center={[bus.lat, bus.lng]} 
               zoom={15} 
               showStudentLabels={true}
             />
             {/* Floating Legend */}
             <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-slate-200 z-[1001] text-[9px] font-black uppercase tracking-widest space-y-2">
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-orange-500"></div> Pending</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"></div> Picked</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Dropped</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500"></div> Absent</div>
             </div>
          </div>
        )}
      </div>

      {isTripStarted && (
        <div className="p-4 bg-white border-t border-slate-200 grid grid-cols-2 gap-3 z-30">
          <button className="bg-red-600 text-white py-4 rounded-2xl font-black text-xs shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2">
            <i className="fas fa-radiation"></i> SOS ALERT
          </button>
          <button 
            onClick={() => {
              if (confirm("Are you sure you want to end this trip? Summary will be sent to admin.")) {
                setIsTripStarted(false);
              }
            }}
            className="bg-slate-900 text-white py-4 rounded-2xl font-black text-xs shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <i className="fas fa-flag-checkered"></i> END TRIP
          </button>
        </div>
      )}
    </div>
  );
};

export default DriverModule;
