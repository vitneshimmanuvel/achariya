
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import ParentModule from './modules/ParentModule';
import DriverModule from './modules/DriverModule';
import AdminModule from './modules/AdminModule';
import MapView from './components/MapView';
import { UserRole, Vehicle, Student } from './types';
import { MOCK_BUSES, MOCK_STUDENTS } from './constants';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole | null>(null);
  const [buses, setBuses] = useState<Vehicle[]>(MOCK_BUSES);
  const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [activeTab, setActiveTab] = useState('home');
  
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [notifPrefs, setNotifPrefs] = useState({
    busArrival: true,
    pickupDrop: true,
    delays: true,
    sos: true
  });
  const [showChangePin, setShowChangePin] = useState(false);
  const [newPin, setNewPin] = useState('');

  // Simulation of live movement
  useEffect(() => {
    if (!isLoggedIn) return;
    const interval = setInterval(() => {
      setBuses(prev => prev.map(bus => ({
        ...bus,
        lat: bus.lat + (Math.random() - 0.5) * 0.0005,
        lng: bus.lng + (Math.random() - 0.5) * 0.0005,
        speed: Math.floor(Math.random() * 15) + 35
      })));
    }, 4000);
    return () => clearInterval(interval);
  }, [isLoggedIn]);

  const handleUpdateStudent = (id: string, status: Student['status']) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, status } : s));
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentId.trim()) {
      setIsLoggedIn(true);
      if (!role) setRole('PARENT');
      setActiveTab('home');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setRole(null);
    setStudentId('');
    setActiveTab('home');
  };

  const handleToggleNotif = (key: keyof typeof notifPrefs) => {
    setNotifPrefs(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    alert("PIN Updated Successfully!");
    setShowChangePin(false);
    setNewPin('');
  };

  // Immersive Tracking View (Fullscreen Map)
  const renderTrackingView = () => (
    <div className={`h-full w-full relative animate-fade-in ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'}`}>
      <div className="absolute inset-0 z-0">
        <MapView vehicles={role === 'ADMIN' ? buses : [buses[0]]} />
      </div>

      {/* Floating Header Overlay */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-10 pointer-events-none">
        <div className={`backdrop-blur-md p-3 px-5 rounded-3xl shadow-2xl border pointer-events-auto transition-all ${theme === 'dark' ? 'bg-slate-800/90 border-slate-700' : 'bg-white/95 border-white/50'}`}>
          <h2 className={`text-sm font-black tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
            {role === 'ADMIN' ? 'Fleet Radar' : 'Live Tracking'}
          </h2>
          <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest leading-none mt-1">
            {role === 'ADMIN' ? `${buses.length} Vehicles Active` : 'Bus TN-01-AB-1234'}
          </p>
        </div>
        <button className={`w-12 h-12 backdrop-blur-md rounded-2xl shadow-xl flex items-center justify-center pointer-events-auto active:scale-90 transition-all border ${theme === 'dark' ? 'bg-slate-800/90 border-slate-700 text-white' : 'bg-white/95 border-white/50 text-slate-800'}`}>
          <i className="fas fa-layer-group"></i>
        </button>
      </div>

      {/* Floating Info Overlay */}
      <div className="absolute bottom-6 left-4 right-4 z-10 pointer-events-none">
        {role === 'PARENT' && (
          <div className={`backdrop-blur-md p-6 rounded-[2.5rem] shadow-2xl border pointer-events-auto transform transition-all animate-pop-in ${theme === 'dark' ? 'bg-slate-800/95 border-slate-700' : 'bg-white/95 border-white/50'}`}>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 shadow-inner">
                  <i className="fas fa-location-arrow"></i>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">ETA to Stop</p>
                  <p className={`text-lg font-black ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>08:42 AM</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Status</p>
                <p className="text-sm font-black text-green-500">In Transit</p>
              </div>
            </div>
            <div className="flex justify-between items-center text-xs font-bold text-slate-400">
               <span className="flex items-center gap-1"><i className="fas fa-tachometer-alt text-blue-500"></i> {buses[0].speed} km/h</span>
               <span className="flex items-center gap-1"><i className="fas fa-gas-pump text-orange-500"></i> {buses[0].fuelLevel}% Fuel</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Alerts View with Detailed Trip Logs
  const renderAlertsView = () => (
    <div className={`h-full flex flex-col animate-fade-in ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <div className={`p-6 flex justify-between items-end sticky top-0 z-20 backdrop-blur-md ${theme === 'dark' ? 'bg-slate-900/90' : 'bg-slate-50/90'}`}>
        <div>
          <h2 className={`text-2xl font-black tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Activity Log</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Recent Updates & Logs</p>
        </div>
        <button className="text-blue-500 text-[10px] font-black uppercase tracking-widest bg-blue-500/10 px-4 py-2 rounded-2xl">Clear</button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-8 space-y-6">
        <section>
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 ml-1">Live Notifications</h3>
          <div className="space-y-3">
            {[
              { title: 'Bus Arriving', desc: 'Your child\'s bus is 5 mins away.', time: '08:40 AM', icon: 'fa-bus', color: 'blue' },
              { title: 'Boarded', desc: 'Student marked as PICKED.', time: '08:15 AM', icon: 'fa-user-check', color: 'green' }
            ].map((alert, i) => (
              <div key={i} className={`rounded-[2rem] p-5 border flex gap-4 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'}`}>
                <div className={`w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center ${theme === 'dark' ? `bg-blue-900/30 text-blue-400` : `bg-blue-50 text-blue-600`}`}>
                  <i className={`fas ${alert.icon} text-lg`}></i>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <h4 className={`font-black text-sm ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{alert.title}</h4>
                    <span className="text-[9px] font-bold text-slate-400">{alert.time}</span>
                  </div>
                  <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{alert.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 ml-1">Trip Logs (Past 3 Days)</h3>
          <div className="space-y-3">
            {[
              { status: 'Arrived at School', time: '08:55 AM', date: 'Today', loc: 'Main Campus' },
              { status: 'Dropped at Home', time: '04:15 PM', date: 'Yesterday', loc: 'Mission St' },
              { status: 'Arrived at School', time: '09:02 AM', date: 'Yesterday', loc: 'Main Campus' }
            ].map((log, i) => (
              <div key={i} className={`p-4 px-6 rounded-2xl border flex justify-between items-center ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center text-[10px]">
                    <i className="fas fa-check"></i>
                  </div>
                  <div>
                    <p className={`text-sm font-bold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>{log.status}</p>
                    <p className="text-[10px] text-slate-400">{log.date} • {log.loc}</p>
                  </div>
                </div>
                <div className="text-right text-[10px] font-black text-slate-400">{log.time}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );

  const renderProfileView = () => (
    <div className={`h-full flex flex-col animate-fade-in ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <div className="flex-1 overflow-y-auto px-8 py-10">
        <div className="flex flex-col items-center gap-6 text-center mb-10">
          <div className="relative">
            <div className={`w-32 h-32 rounded-[2.5rem] bg-gradient-to-br p-1 shadow-2xl rotate-3 ${theme === 'dark' ? 'from-blue-600 to-indigo-800' : 'from-blue-500 to-indigo-600'}`}>
              <div className={`w-full h-full rounded-[2.2rem] overflow-hidden p-1 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
                <img src={`https://picsum.photos/seed/${studentId || 'user'}/300/300`} className="w-full h-full object-cover rounded-[2rem]" alt="Profile" />
              </div>
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-green-500 text-white rounded-2xl border-4 border-white flex items-center justify-center shadow-lg">
              <i className="fas fa-check"></i>
            </div>
          </div>
          <div>
            <h2 className={`text-3xl font-black tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              {role === 'PARENT' ? 'Mohan Kumar' : role === 'DRIVER' ? 'Kumar S.' : 'Admin Officer'}
            </h2>
            <p className="text-sm font-bold text-blue-500 uppercase tracking-widest mt-1">
              {role} • ID: {studentId || 'EMP-1029'}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className={`text-[10px] font-black uppercase tracking-[0.2em] mb-3 ml-1 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Appearance</h3>
            <div className={`rounded-[2rem] p-6 border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-100 shadow-sm'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${theme === 'dark' ? 'bg-slate-700 text-blue-400' : 'bg-blue-50 text-blue-600'}`}>
                    <i className="fas fa-moon"></i>
                  </div>
                  <span className={`text-sm font-bold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>Dark Mode</span>
                </div>
                <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className={`w-12 h-6 rounded-full relative transition-colors ${theme === 'dark' ? 'bg-blue-600' : 'bg-slate-300'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${theme === 'dark' ? 'left-7' : 'left-1'}`}></div>
                </button>
              </div>
            </div>
          </div>

          <div>
            <h3 className={`text-[10px] font-black uppercase tracking-[0.2em] mb-3 ml-1 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Security</h3>
            <button onClick={() => setShowChangePin(true)} className={`w-full p-5 rounded-[2rem] border flex items-center justify-between transition-all ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700 hover:bg-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800 hover:bg-slate-50 shadow-sm'}`}>
              <div className="flex items-center gap-4">
                <i className="fas fa-key text-blue-500"></i>
                <span className="text-sm font-black uppercase tracking-widest">Update PIN</span>
              </div>
              <i className="fas fa-chevron-right text-xs opacity-30"></i>
            </button>
          </div>

          <button onClick={handleLogout} className="w-full bg-red-600 text-white py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-red-200 hover:bg-red-700 active:scale-95 transition-all flex items-center justify-center gap-3">
            <i className="fas fa-power-off"></i> Logout
          </button>
        </div>
      </div>

      {showChangePin && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[3000] flex items-center justify-center p-6">
          <div className={`w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-pop-in border ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-white'}`}>
            <h3 className={`text-xl font-black mb-2 ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Update PIN</h3>
            <p className="text-slate-400 text-xs mb-6">Enter a new 4-digit PIN for security.</p>
            <form onSubmit={handleChangePin} className="space-y-4">
              <input type="password" maxLength={4} value={newPin} onChange={(e) => setNewPin(e.target.value)} placeholder="0000" className={`w-full py-4 px-6 rounded-2xl text-center text-lg font-black tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-600 ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'}`} required />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowChangePin(false)} className={`flex-1 py-4 rounded-2xl font-black text-[10px] uppercase ${theme === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500'}`}>Cancel</button>
                <button type="submit" className="flex-1 py-4 rounded-2xl bg-blue-600 text-white font-black text-[10px] uppercase">Confirm</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  const renderContent = () => {
    if (activeTab === 'tracking') return renderTrackingView();
    if (activeTab === 'alerts') return renderAlertsView();
    if (activeTab === 'profile') return renderProfileView();
    
    return (
      <div className="animate-fade-in h-full">
        {role === 'PARENT' && <ParentModule bus={buses[0]} student={students[0]} />}
        {role === 'DRIVER' && <DriverModule bus={buses[0]} students={students} onUpdateStatus={handleUpdateStudent} />}
        {role === 'ADMIN' && <AdminModule buses={buses} students={students} />}
      </div>
    );
  };

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-white shadow-2xl items-center justify-center p-8 bg-gradient-to-br from-blue-600 to-indigo-800 text-white">
        <div className="bg-white/10 backdrop-blur-md p-10 rounded-[4rem] border border-white/20 w-full shadow-2xl relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
          <div className="flex flex-col items-center mb-10 relative z-10">
            <div className="bg-white p-6 rounded-[2.5rem] shadow-2xl mb-6 transform -rotate-12">
              <i className="fas fa-bus text-blue-600 text-6xl"></i>
            </div>
            <h1 className="text-5xl font-black tracking-tighter mb-1">Achariya</h1>
            <p className="text-blue-100 font-bold opacity-60 uppercase tracking-[0.3em] text-[10px]">Smart Transport</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6 relative z-10">
            <div className="flex bg-blue-900/40 p-1.5 rounded-[2rem]">
              {(['PARENT', 'DRIVER', 'ADMIN'] as UserRole[]).map(r => (
                <button key={r} type="button" onClick={() => setRole(r)} className={`flex-1 py-3 rounded-[1.5rem] text-[10px] font-black tracking-widest transition-all ${role === r ? 'bg-white text-blue-700 shadow-xl' : 'text-blue-100'}`}>{r}</button>
              ))}
            </div>
            <input type="text" value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder={role === 'PARENT' ? 'Student ID' : 'Employee ID'} className="w-full bg-white/20 border border-white/30 rounded-3xl px-8 py-5 focus:outline-none placeholder:text-blue-200 text-white font-bold" required />
            <input type="password" placeholder="Access PIN" className="w-full bg-white/20 border border-white/30 rounded-3xl px-8 py-5 focus:outline-none placeholder:text-blue-200 text-white font-bold" required />
            <button type="submit" className="w-full bg-white text-blue-700 font-black py-6 rounded-[2.5rem] shadow-2xl hover:bg-blue-50 active:scale-[0.98] transition-all text-sm tracking-widest uppercase">Enter Platform</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <Layout 
      activeRole={role!} 
      setRole={setRole} 
      activeTab={activeTab} 
      onTabChange={setActiveTab}
      theme={theme}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
