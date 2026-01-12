import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Globe, Clock, Activity, X, CheckCircle2, ListTodo, CalendarClock } from 'lucide-react';
import { useScorpio } from './hooks/useScorpio';

interface TranscriptItem {
  id: string;
  text: string;
  source: 'user' | 'model';
  timestamp: Date;
}

interface Task {
  id: string;
  text: string;
  time?: string;
  completed: boolean;
}

export default function App() {
  const [transcripts, setTranscripts] = useState<TranscriptItem[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load initial tasks
    try {
      const saved = localStorage.getItem('gemini_assistant_tasks');
      if (saved) setTasks(JSON.parse(saved));
    } catch (e) {
      console.error("Failed to load tasks", e);
    }
  }, []);

  const handleTranscript = (text: string, source: 'user' | 'model') => {
    setTranscripts(prev => [...prev, {
      id: Math.random().toString(36).substring(7),
      text,
      source,
      timestamp: new Date()
    }]);
  };

  const handleTasksUpdate = (updatedTasks: Task[]) => {
    setTasks(updatedTasks);
  };

  const { connect, disconnect, isConnected, isTalking, error } = useScorpio({
    onTranscript: handleTranscript,
    onTasksUpdate: handleTasksUpdate
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcripts]);

  const toggleConnection = () => {
    if (isConnected) {
      disconnect();
    } else {
      connect();
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center p-4">
      {/* Header */}
      <header className="w-full max-w-4xl flex items-center justify-between p-4 border-b border-slate-700/50 mb-4">
        <div className="flex items-center gap-2">
          <div className="bg-pink-600 p-2 rounded-lg">
            <Activity size={20} className="text-white" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-purple-300">
            Scorpio
          </h1>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
          <span className={`flex items-center gap-1.5 ${isConnected ? 'text-green-400' : 'text-slate-500'}`}>
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-slate-600'}`} />
            {isConnected ? 'ONLINE' : 'OFFLINE'}
          </span>
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="flex-1 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 pb-8">
        
        {/* Left Column: Voice Interface */}
        <div className="flex flex-col items-center gap-8">
          {/* Error Display */}
          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-2 rounded-lg text-sm flex items-center gap-2">
              <X size={16} />
              {error}
            </div>
          )}

          {/* Visualizer Orb */}
          <div className="orb-container mt-8">
            <div className="absolute w-full h-full flex items-center justify-center">
               <div className={`orb-ring ${isTalking ? 'rippling' : ''}`} style={{ animationDelay: '0s' }}></div>
               <div className={`orb-ring ${isTalking ? 'rippling' : ''}`} style={{ animationDelay: '0.6s' }}></div>
               <div className={`orb-ring ${isTalking ? 'rippling' : ''}`} style={{ animationDelay: '1.2s' }}></div>
            </div>
            <div 
              className={`orb flex items-center justify-center cursor-pointer transition-all duration-300 ${isTalking ? 'scale-110 active shadow-[0_0_50px_rgba(219,39,119,0.6)]' : 'scale-100'}`}
              onClick={toggleConnection}
            >
              {isConnected ? (
                <Mic size={48} className="text-white drop-shadow-lg" />
              ) : (
                <MicOff size={48} className="text-slate-300 opacity-50" />
              )}
            </div>
          </div>

          <div className="text-center space-y-2">
            <p className="text-slate-400 text-sm font-light tracking-wide">
              {isConnected 
                ? isTalking 
                  ? "Scorpio is speaking..." 
                  : "Listening..." 
                : "Tap the orb to start"}
            </p>
          </div>

          {/* Feature Badges */}
          <div className="grid grid-cols-3 gap-2 w-full px-4 text-[10px] text-slate-400">
            <div className="flex flex-col items-center gap-1 bg-slate-800/30 p-2 rounded-lg">
               <Globe size={16} className="text-pink-400" />
               <span>Websites</span>
            </div>
            <div className="flex flex-col items-center gap-1 bg-slate-800/30 p-2 rounded-lg">
               <Clock size={16} className="text-purple-400" />
               <span>Time</span>
            </div>
            <div className="flex flex-col items-center gap-1 bg-slate-800/30 p-2 rounded-lg">
               <ListTodo size={16} className="text-fuchsia-400" />
               <span>Tasks</span>
            </div>
          </div>
        </div>

        {/* Right Column: Information & Chat */}
        <div className="flex flex-col gap-4 h-full min-h-[400px]">
          
          {/* Task List Component */}
          <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-4 flex flex-col gap-3 max-h-[250px] overflow-hidden">
            <div className="flex items-center gap-2 text-slate-200 text-sm font-semibold border-b border-slate-700/50 pb-2">
              <ListTodo size={18} className="text-pink-400" />
              <h2>My Tasks</h2>
              <span className="ml-auto text-xs bg-slate-700 px-2 py-0.5 rounded-full text-slate-300">{tasks.length}</span>
            </div>
            
            <div className="overflow-y-auto pr-1 flex-1 space-y-2">
              {tasks.length === 0 ? (
                <div className="text-center text-xs text-slate-500 py-4 italic">
                  No tasks yet. Say "Add a task to..."
                </div>
              ) : (
                tasks.map((task) => (
                  <div key={task.id} className="flex items-start gap-3 bg-slate-900/50 p-2 rounded-lg group">
                     <CheckCircle2 size={16} className="text-slate-600 mt-0.5 group-hover:text-pink-500 transition-colors" />
                     <div className="flex-1">
                       <p className="text-sm text-slate-200 leading-tight">{task.text}</p>
                       {task.time && (
                         <div className="flex items-center gap-1 mt-1 text-[10px] text-pink-400/80">
                           <CalendarClock size={10} />
                           <span>{task.time}</span>
                         </div>
                       )}
                     </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Chat Log */}
          <div className="flex-1 bg-slate-950/50 rounded-xl border border-slate-800 p-4 overflow-y-auto relative min-h-[200px]" ref={scrollRef}>
             {transcripts.length === 0 && (
               <div className="absolute inset-0 flex items-center justify-center text-slate-600 text-sm italic">
                 <span>Conversation history...</span>
               </div>
             )}
             <div className="space-y-4">
               {transcripts.map((item) => (
                 <div key={item.id} className={`flex ${item.source === 'user' ? 'justify-end' : 'justify-start'}`}>
                   <div className={`max-w-[90%] rounded-2xl px-4 py-2 text-sm ${
                     item.source === 'user' 
                       ? 'bg-pink-600 text-white rounded-tr-sm' 
                       : 'bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700'
                   }`}>
                     <p>{item.text}</p>
                     <span className="text-[10px] opacity-50 mt-1 block">
                       {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                     </span>
                   </div>
                 </div>
               ))}
             </div>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="w-full text-center py-4 text-xs text-slate-600 border-t border-slate-800/50">
        <p>Developed by Riya Katiyar</p>
      </footer>
    </div>
  );
}