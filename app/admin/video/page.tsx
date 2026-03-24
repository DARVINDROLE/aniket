'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { User } from 'lucide-react';

interface Profile {
  id: string;
  name: string;
  avatar_url: string;
}

interface VideoSession {
  id: string;
  user_id: string;
  owner_id: string;
  status: string;
  started_at: string;
  ended_at: string;
  duration: number;
  profiles?: {
    name: string;
    email: string;
    avatar_url: string;
  };
}

export default function VideoCallsPage() {
  const [sessions, setSessions] = useState<VideoSession[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true);
      // Step 1: Fetch sessions
      const { data: rawSessions, error: sessionError } = await supabase
        .from('video_sessions')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (sessionError) throw sessionError;
      if (!rawSessions || rawSessions.length === 0) {
        setSessions([]);
        return;
      }

      // Step 2: Fetch corresponding profiles manually to ensure it works across all instances
      const userIds = rawSessions.map((s: any) => s.user_id).filter(Boolean);
      const { data: rawProfiles } = await supabase
        .from('profiles')
        .select('id, name, avatar_url')
        .in('id', userIds);

      // Create map for easy lookup
      const profileMap = (rawProfiles || []).reduce((acc: any, p: any) => ({ ...acc, [p.id]: p }), {});

      // Merge data
      const mergedSessions = rawSessions.map((s: any) => ({
        ...s,
        profiles: profileMap[s.user_id] || null
      }));

      setSessions(mergedSessions as unknown as VideoSession[]);
    } catch (err) {
      console.error('Error in VideoCalls Dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initAdmin = async () => {
      await fetchSessions();
    };
    initAdmin();
  }, [fetchSessions]);

  if (loading) return <div className="p-12 text-center text-stone-500 font-medium">Initializing Dashboard...</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10 pt-24">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Support Dashboard</h1>
            <p className="text-slate-500 mt-1">Real-time video call management</p>
          </div>
          <div className="flex gap-4">
             <div className="bg-white px-5 py-2.5 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-2.5">
               <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
               <span className="text-sm font-bold text-slate-700 uppercase tracking-widest">Active</span>
             </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
           {/* Sessions List */}
           <div className="lg:col-span-12">
             <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
               <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h2 className="font-bold text-slate-800 flex items-center gap-2">
                    <User className="w-5 h-5 text-indigo-500" />
                    Recent Activity
                  </h2>
               </div>
               
               <div className="overflow-x-auto">
                 <table className="w-full text-left">
                   <thead className="bg-slate-50/80 border-b border-slate-100">
                     <tr>
                       <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Client</th>
                       <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                       <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Date</th>
                       <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Duration</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                     {sessions.length === 0 ? (
                       <tr>
                          <td colSpan={4} className="px-8 py-20 text-center text-slate-400 font-medium italic">
                            No sessions found in the history.
                          </td>
                       </tr>
                     ) : sessions.map((s) => (
                       <tr key={s.id} className="hover:bg-slate-50/80 transition-all">
                         <td className="px-8 py-5 flex items-center gap-4">
                            <div className="w-11 h-11 rounded-full bg-slate-100 overflow-hidden border border-slate-100 flex items-center justify-center">
                               {s.profiles?.avatar_url ? (
                                 <img src={s.profiles.avatar_url} alt="" className="w-full h-full object-cover" />
                               ) : (
                                 <User className="w-6 h-6 text-slate-300" />
                               )}
                            </div>
                            <div>
                               <div className="font-bold text-slate-900 leading-none">{s.profiles?.name || 'Anonymous Client'}</div>
                               <div className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter mt-1">Premium Client</div>
                            </div>
                         </td>
                         <td className="px-8 py-5">
                           <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                             s.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'
                           }`}>
                             {s.status}
                           </span>
                         </td>
                         <td className="px-8 py-5 text-sm text-slate-500 font-medium">
                           {new Date(s.started_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                         </td>
                         <td className="px-8 py-5 text-sm font-mono text-slate-600 font-semibold">
                           {Math.floor((s.duration || 0) / 60)}m {(s.duration || 0) % 60}s
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
