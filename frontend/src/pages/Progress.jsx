import React, { useState, useEffect } from 'react';
import { progressAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Activity, ArrowLeft, Calendar, Terminal, Clock } from 'lucide-react';

const Progress = () => {
  const navigate = useNavigate();
  const [progressLogs, setProgressLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const response = await progressAPI.getHistory();
      setProgressLogs(response.data);
    } catch (error) {
      console.error('Error fetching progress:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400">
        <div className="w-8 h-8 border-4 border-slate-700 border-t-violet-500 rounded-full animate-spin mb-4" />
        <p className="font-semibold tracking-wide animate-pulse">Loading Timeline...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Header */}
      <header className="bg-slate-900/90 backdrop-blur border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition font-semibold text-sm bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <h1 className="text-xl font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent flex items-center gap-2">
            <Activity className="w-5 h-5 text-violet-400" /> Progress Timeline
          </h1>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 md:p-10 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-500/5 rounded-full blur-3xl -z-10 -translate-x-1/2 translate-y-1/2"></div>
          
          {progressLogs.length > 0 ? (
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-[15px] md:left-8 top-3 bottom-0 w-0.5 bg-gradient-to-b from-violet-500 via-slate-800 to-slate-900"></div>
              
              <div className="space-y-8">
                {progressLogs.map((log, idx) => (
                  <div key={log.id} className="relative pl-10 md:pl-20 group">
                    {/* Timeline Dot */}
                    <div className="absolute left-[9px] md:left-[26px] top-4 w-3.5 h-3.5 bg-slate-900 rounded-full border-2 border-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.6)] group-hover:scale-125 group-hover:bg-violet-400 transition-all duration-300"></div>
                    
                    {/* Content Card */}
                    <div className="bg-slate-950/50 backdrop-blur-sm border border-slate-800 group-hover:border-violet-500/30 rounded-xl p-5 transition-all duration-300 shadow-lg group-hover:shadow-violet-900/10 hover:-translate-y-1">
                      
                      {/* Date & Time Header */}
                      <div className="flex flex-wrap items-center gap-3 mb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        <span className="flex items-center gap-1.5 bg-slate-800 px-2 py-1 rounded text-slate-300 border border-slate-700">
                          <Calendar className="w-3.5 h-3.5 text-violet-400" />
                          {new Date(log.logged_at).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1.5 bg-slate-800 px-2 py-1 rounded text-slate-400 border border-slate-700">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(log.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      {/* Note Content */}
                      <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                        {log.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-20 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mb-6 border border-slate-700/50">
                <Terminal className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-300 mb-2">No progress recorded yet</h3>
              <p className="text-slate-500 max-w-md mx-auto mb-8">
                Start submitting code to track your journey and watch your skills grow over time!
              </p>
              <button
                onClick={() => navigate('/submit')}
                className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-2.5 rounded-lg font-semibold transition shadow-lg shadow-violet-900/20"
              >
                Go to Practice Studio
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Progress;
