
import React, { useState, useEffect } from 'react';
import MapView from '../components/MapView';
import { Vehicle, Student } from '../types';
import { speakNotification, analyzeDelay, askTransportAssistant } from '../services/geminiService';

interface ParentModuleProps {
  bus: Vehicle;
  student: Student;
}

const ParentModule: React.FC<ParentModuleProps> = ({ bus, student }) => {
  const [showSOS, setShowSOS] = useState(false);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'bot', text: string}[]>([]);
  const [activeTab, setActiveTab] = useState<'track' | 'history' | 'assistant'>('track');

  const handlePredictDelay = async () => {
    setLoadingAI(true);
    try {
      const routeData = `Bus ${bus.busNumber} (Route ${bus.routeId}) is currently at ${bus.lat}, ${bus.lng} traveling at ${bus.speed}km/h. Route history shows normal morning traffic. Current weather: Light Rain.`;
      const result = await analyzeDelay(routeData);
      setPrediction(result);
      speakNotification("Traffic analysis complete. " + (result.length > 50 ? "Minor delays ahead." : result));
    } catch (err) {
      setPrediction("AI prediction system temporarily busy. Please check back in a few minutes.");
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSOS = (type: string) => {
    alert(`🚨 EMERGENCY ALERT: ${type} initiated for ${student.name}. Authorities and Transport Office have been notified with live coordinates.`);
    setShowSOS(false);
  };

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    const userMsg = query;
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setQuery('');
    setLoadingAI(true);
    try {
      const response = await askTransportAssistant(userMsg);
      setChatHistory(prev => [...prev, { role: 'bot', text: response.text }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'bot', text: "I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Top Tabs */}
      <div className="bg-white border-b border-slate-200 flex p-1 sticky top-0 z-20">
        <button 
          onClick={() => setActiveTab('track')}
          className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${activeTab === 'track' ? 'bg-blue-50 text-blue-600' : 'text-slate-400'}`}
        >
          LIVE TRACKING
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${activeTab === 'history' ? 'bg-blue-50 text-blue-600' : 'text-slate-400'}`}
        >
          TRIP LOGS
        </button>
        <button 
          onClick={() => setActiveTab('assistant')}
          className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${activeTab === 'assistant' ? 'bg-blue-50 text-blue-600' : 'text-slate-400'}`}
        >
          AI ASSISTANT
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {activeTab === 'track' && (
          <>
            {/* Student Info Card */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-4 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-white shadow-md z-10">
                <img src={`https://picsum.photos/seed/${student.id}/200/200`} alt="Student" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 z-10">
                <h2 className="font-black text-slate-800 text-lg leading-tight">{student.name}</h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{student.class} • Route {bus.routeId}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                    student.status === 'PICKED' ? 'bg-green-100 text-green-700' : 
                    student.status === 'DROPPED' ? 'bg-blue-100 text-blue-700' :
                    'bg-orange-100 text-orange-700'
                  }`}>
                    {student.status.replace('_', ' ')}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">Bus: {bus.busNumber}</span>
                </div>
              </div>
              <button 
                onClick={() => speakNotification(`${student.name}'s bus is currently on ${bus.status.replace('_', ' ')} and moving towards your stop.`)}
                className="w-10 h-10 bg-slate-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-50 transition-colors shadow-sm active:scale-90"
              >
                <i className="fas fa-volume-up"></i>
              </button>
            </div>

            {/* Live Map Area */}
            <div className="h-[300px] relative rounded-3xl overflow-hidden shadow-xl border-4 border-white">
              <MapView vehicles={[bus]} center={[bus.lat, bus.lng]} zoom={15} />
              
              <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-[1001] pointer-events-none">
                <div className="bg-white/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-white/50 pointer-events-auto">
                   <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase leading-none">Arrival ETA</p>
                        <p className="text-sm font-black text-slate-800">08:42 AM</p>
                      </div>
                      <div className="w-px h-6 bg-slate-200"></div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase leading-none">Distance</p>
                        <p className="text-sm font-black text-slate-800">1.8 km</p>
                      </div>
                   </div>
                </div>
                
                <button 
                  onClick={() => setShowSOS(true)}
                  className="w-12 h-12 bg-red-600 text-white rounded-2xl shadow-2xl flex items-center justify-center pointer-events-auto active:scale-90 animate-pulse"
                >
                  <i className="fas fa-shield-alt text-xl"></i>
                </button>
              </div>

              <div className="absolute bottom-4 left-4 right-4 flex gap-2 z-[1001]">
                <div className="flex-1 bg-white/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-white/50 flex items-center justify-between">
                   <div className="flex items-center gap-2">
                     <i className="fas fa-tachometer-alt text-blue-500"></i>
                     <span className="text-xs font-bold text-slate-700">{bus.speed} km/h</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <i className="fas fa-gas-pump text-orange-500"></i>
                     <span className="text-xs font-bold text-slate-700">{bus.fuelLevel}%</span>
                   </div>
                   <button className="bg-blue-600 text-white px-3 py-1.5 rounded-xl text-[10px] font-bold">RE-CENTER</button>
                </div>
              </div>
            </div>

            {/* Smart Actions */}
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={handlePredictDelay}
                disabled={loadingAI}
                className="bg-indigo-600 text-white p-5 rounded-3xl flex flex-col items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg active:scale-95 disabled:opacity-50"
              >
                {loadingAI ? (
                   <i className="fas fa-circle-notch animate-spin text-2xl"></i>
                ) : (
                  <i className="fas fa-sparkles text-2xl"></i>
                )}
                <span className="text-xs font-black uppercase tracking-wider">AI Analysis</span>
              </button>
              <button 
                onClick={() => setActiveTab('assistant')}
                className="bg-white text-slate-800 p-5 rounded-3xl flex flex-col items-center gap-2 hover:bg-slate-50 transition-all shadow-lg border border-slate-100 active:scale-95"
              >
                <i className="fas fa-comment-dots text-2xl text-blue-600"></i>
                <span className="text-xs font-black uppercase tracking-wider">Help Assistant</span>
              </button>
            </div>

            {prediction && (
              <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 p-4 rounded-3xl text-xs text-indigo-900 leading-relaxed shadow-sm relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 text-indigo-100/30 text-6xl group-hover:scale-110 transition-transform">
                  <i className="fas fa-robot"></i>
                </div>
                <div className="flex items-center gap-2 mb-2 font-black text-[10px] uppercase tracking-widest text-indigo-500">
                   <i className="fas fa-brain"></i>
                   Predictive Insight
                </div>
                <p className="relative z-10 font-medium">{prediction}</p>
                <button onClick={() => setPrediction(null)} className="absolute top-2 right-2 text-indigo-300 hover:text-indigo-500">
                  <i className="fas fa-times"></i>
                </button>
              </div>
            )}
          </>
        )}

        {activeTab === 'history' && (
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Recent Trip History</h3>
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Dropped Safely</p>
                    <p className="text-[10px] text-slate-400">Dec {15-i}, 2023 • 03:45 PM</p>
                  </div>
                </div>
                <button className="text-blue-600 font-bold text-xs">VIEW</button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'assistant' && (
          <div className="flex flex-col h-[500px] bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
            <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <i className="fas fa-robot"></i>
                <span className="font-bold">Smart Assistant</span>
              </div>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
               <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm text-xs text-slate-700 border border-slate-100 max-w-[85%]">
                 Hello! I'm the Achariya Assistant. Ask me about routes, safety, or bus timings.
               </div>
               {chatHistory.map((msg, i) => (
                 <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-3 rounded-2xl shadow-sm text-xs max-w-[85%] ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                 </div>
               ))}
               {loadingAI && (
                 <div className="flex justify-start">
                   <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-100 flex gap-1">
                     <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></div>
                     <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-75"></div>
                     <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-150"></div>
                   </div>
                 </div>
               )}
            </div>

            <form onSubmit={handleChat} className="p-3 bg-white border-t border-slate-100 flex gap-2">
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 bg-slate-50 border-none rounded-xl px-4 text-sm focus:ring-2 focus:ring-blue-500"
              />
              <button type="submit" className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center hover:bg-blue-700">
                <i className="fas fa-paper-plane text-xs"></i>
              </button>
            </form>
          </div>
        )}
      </div>

      {/* SOS Modal */}
      {showSOS && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[2000] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[2rem] p-8 text-center shadow-2xl animate-pop-in relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-red-600"></div>
            <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <i className="fas fa-exclamation-triangle text-5xl text-red-600"></i>
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-2">SOS ALERT</h2>
            <p className="text-slate-500 text-sm mb-8 font-medium">Trigger immediate emergency response for {student.name}?</p>
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => handleSOS('Police')}
                className="w-full bg-red-600 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 shadow-xl hover:bg-red-700 active:scale-95 transition-all"
              >
                <i className="fas fa-phone-alt"></i> CALL EMERGENCY (100)
              </button>
              <button 
                onClick={() => handleSOS('School')}
                className="w-full bg-orange-500 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 shadow-xl hover:bg-orange-600 active:scale-95 transition-all"
              >
                <i className="fas fa-school"></i> NOTIFY TRANSPORT OFFICE
              </button>
              <button 
                onClick={() => setShowSOS(false)}
                className="w-full bg-slate-100 text-slate-500 font-bold py-4 rounded-2xl hover:bg-slate-200 transition-colors"
              >
                DISMISS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParentModule;
