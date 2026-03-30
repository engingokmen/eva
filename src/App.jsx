import React, { useState } from 'react';
import Detector from './components/Detector';
import AssessmentInterface from './components/AssessmentInterface';
import { ShieldAlert } from 'lucide-react';

function App() {
  const [warnings, setWarnings] = useState(0);
  const [reasons, setReasons] = useState([]);

  const handleInfraction = (reason) => {
    setWarnings(prev => prev + 1);
    setReasons(prev => [reason, ...prev].slice(0, 5)); // Keep last 5 reasons
  };

  return (
    <div className="min-h-screen p-8 text-slate-100 relative">
      <header className="flex justify-between items-center mb-8 glass px-6 py-4 rounded-2xl">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
          Eva Assessment Portal
        </h1>
        <div className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-colors duration-300 ${warnings > 0 ? 'bg-red-500/20 text-red-300 border border-red-500/50' : 'bg-green-500/10 text-green-400 border border-green-500/30'}`}>
          <ShieldAlert className={warnings > 0 ? 'animate-pulse' : ''} size={20} />
          <span className="font-semibold tracking-wide">
            Warnings: {warnings}
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto flex gap-6 mt-8">
        <div className="flex-1">
           <AssessmentInterface />
        </div>
        <div className="w-80">
          <Detector onInfraction={handleInfraction} warningsCount={warnings} />
          
          {warnings > 0 && (
            <div className="glass mt-6 p-5 rounded-2xl border-red-500/30">
              <h3 className="text-red-400 font-semibold mb-3 flex items-center gap-2">
                <ShieldAlert size={16} /> Recent Infractions
              </h3>
              <ul className="space-y-2 text-sm text-slate-300">
                {reasons.map((r, i) => (
                  <li key={i} className="bg-white/5 px-3 py-2 rounded border border-white/5 animate-fade-in">
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
