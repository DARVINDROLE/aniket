'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { useVideoCall } from '@/components/providers/VideoCallProvider';
import { initiateCallSignal } from '@/lib/socket';
import { useRouter } from 'next/navigation';
import { 
  Video, 
  Send, 
  MoreVertical, 
  Paperclip,
  Loader2,
  RefreshCcw,
  Crown,
  Image as ImageIcon,
  Check,
  CheckCheck
} from 'lucide-react';

interface Message {
  readonly id: string;
  readonly room_id: string;
  readonly sender_id: string;
  readonly sender_role?: string;
  readonly message: string;
  readonly is_read: boolean;
  readonly created_at: string;
}

interface ChatUser {
  readonly id: string;
  readonly name: string;
  readonly avatar_url?: string;
  readonly role?: string;
  readonly is_online?: boolean;
}

export default function PremiumChatPage() {
  const router = useRouter();
  const [isCalling, setIsCalling] = useState(false);
  const { user, isPremium } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const registrationDone = useRef<string | null>(null);
  
  const videoCall = useVideoCall();

  const [chatRoomId, setChatRoomId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [currentUserProfile, setCurrentUserProfile] = useState<ChatUser | null>(null);
  const [ownerProfile, setOwnerProfile] = useState<ChatUser | null>(null);

  const currentUser = useMemo<ChatUser | null>(() => {
    if (!user) return null;
    return {
      id: user.id,
      name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
      avatar_url: user.user_metadata?.avatar_url,
    };
  }, [user]);

  const fetchMessages = useCallback(async (roomId: string) => {
    try {
      const { data } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true });
      if (data) setMessages(data as Message[]);
    } catch (err) {
      console.error('Fetch messages error:', err);
    }
  }, []);

  const fetchProfiles = useCallback(async () => {
    try {
      if (!user?.id) return;
      
      const { data: ownerData } = await supabase
        .from('profiles')
        .select('id, name, email, avatar_url, role')
        .eq('role', 'owner')
        .limit(1)
        .single();

      if (ownerData) {
        setOwnerProfile({
          id: ownerData.id,
          name: ownerData.name || 'Tipash Luxuries',
          avatar_url: ownerData.avatar_url,
          role: ownerData.role,
          is_online: true
        });
      }

      const { data: userProfile } = await supabase
        .from('profiles')
        .select('id, name, email, avatar_url')
        .eq('id', user.id)
        .single();

      if (userProfile) {
        setCurrentUserProfile({
          id: userProfile.id,
          name: userProfile.name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          avatar_url: userProfile.avatar_url
        });
      } else {
        setCurrentUserProfile({
          id: user.id,
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          avatar_url: user.user_metadata?.avatar_url
        });
      }
    } catch (err) {
      console.error('Error fetching profiles:', err);
    }
  }, [user]);

  const premiumBenefits = useMemo(() => [
    'Priority customer support 24/7',
    'One-on-one video consultations',
    'Exclusive jewelry collection access',
    'VIP previews of new arrivals',
    'Personal jewelry consultant',
    'Free priority shipping & cleaning'
  ], []);

  const initChat = useCallback(async (userId: string) => {
    console.log('[CHAT] Initializing for user:', userId);
    setInitError(null);
    try {
      await fetchProfiles();

      const { data: rooms, error } = await supabase
        .from('chat_rooms')
        .select('*')
        .eq('user_id', userId)
        .limit(1);

      if (error) throw error;

      if (rooms && rooms.length > 0) {
        setChatRoomId(rooms[0].id);
        await fetchMessages(rooms[0].id);
      } else {
        console.log('[CHAT] No chat room found for user.');
      }
    } catch (err) {
      console.error('[CHAT] Initialization failed:', err);
      setInitError('Connection timed out. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [fetchMessages, fetchProfiles]);

  const startVideoCall = async () => {
    if (!chatRoomId || !currentUser || isCalling) return;
    
    if (!isPremium) {
      router.push('/pricing');
      return;
    }

    setIsCalling(true);
    try {
      const roomId = `call-${chatRoomId}`;
      videoCall.setCallerName('Luxury Support');
      
      initiateCallSignal({
         callerId: currentUser.id,
         callerName: currentUser.name,
         roomId: roomId
      });


      await videoCall.startCall(roomId);
    } catch (err) {
      console.error('Call initialization failed:', err);
    } finally {
      setIsCalling(false);
    }
  };

  useEffect(() => {
    if (user && registrationDone.current !== user.id) {
       registrationDone.current = user.id;
       initChat(user.id);
    }
  }, [user, initChat]);

  // Real-time Chat Subscription
  useEffect(() => {
    if (!chatRoomId) return;

    const channel = supabase.channel(`room-${chatRoomId}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'chat_messages', 
        filter: `room_id=eq.${chatRoomId}` 
      }, (payload: { new: Message }) => {
        console.log('[CHAT] New message received:', payload.new);
        setMessages(prev => [...prev, payload.new]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chatRoomId]);

  const handleSendMessage = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatRoomId || !currentUser) return;

    const msg = newMessage.trim();
    setNewMessage('');

    try {
      await supabase.from('chat_messages').insert({
        room_id: chatRoomId,
        sender_id: currentUser.id,
        message: msg,
      });
      fetchMessages(chatRoomId);
    } catch (err) {
      console.error('Send message error:', err);
    }
  };
  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);


  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen font-light bg-slate-50 gap-4">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Initializing Secure Tunnel...</p>
      </div>
    );
  }

  if (initError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen font-light bg-slate-50 gap-4 p-8 text-center">
        <p className="text-red-500 font-bold uppercase tracking-widest text-xs">{initError}</p>
        <button 
          onClick={() => user && initChat(user.id)}
          className="flex items-center gap-2 px-6 py-3 bg-amber-600 text-white rounded-2xl font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-amber-600/20 hover:scale-105 active:scale-95 transition-all"
        >
          <RefreshCcw size={14} /> Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f0e8] flex flex-col font-sans overflow-x-hidden pt-8">
      <Navbar />
      
      <main className="flex-1 flex flex-col items-center pt-12 pb-8 px-4">
        {/* Chat Card — matches the reference screenshot */}
        <div className="w-full max-w-[780px] h-[520px] bg-white rounded-xl shadow-lg border border-slate-200/60 flex overflow-hidden mt-12">
          
          {/* Left Sidebar */}
          <div className="w-[280px] border-r border-slate-100 flex flex-col bg-white">
            {/* User Profile */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#f28500] flex items-center justify-center text-white font-bold text-lg relative flex-shrink-0">
                {(currentUserProfile?.name || currentUser?.name || 'U').charAt(0).toUpperCase()}
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-slate-800 text-sm leading-tight truncate">
                  {currentUserProfile?.name || currentUser?.name || 'User'}
                </h3>
                <div className="flex items-center gap-1 mt-0.5">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-[11px] text-green-600 font-medium">Online</span>
                </div>
              </div>
            </div>

            <div className="px-4 py-3 flex-1 overflow-y-auto space-y-5">
              {/* Quick Actions */}
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">Quick Actions</p>
                <button 
                  onClick={startVideoCall}
                  disabled={isCalling}
                  className="w-full flex items-center gap-3 p-3 bg-[#fff8e6] hover:bg-[#fff2cc] rounded-xl transition-colors border border-amber-100"
                >
                  {isCalling ? <Loader2 size={16} className="text-amber-600 animate-spin" /> : <Video size={16} className="text-amber-600" />}
                  <span className="font-semibold text-amber-700 text-[13px]">Request Video Call</span>
                </button>
                <button className="w-full flex items-center gap-3 p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors border border-slate-100">
                  <ImageIcon size={16} className="text-slate-500" />
                  <span className="font-semibold text-slate-600 text-[13px]">Share Images</span>
                </button>
              </div>

              {/* Premium Benefits */}
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">Premium Benefits</p>
                <div className="space-y-2">
                  {premiumBenefits.slice(0, 5).map((benefit) => (
                    <div key={benefit} className="flex items-start gap-2">
                      <Check size={13} className="text-green-500 stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <span className="text-[12px] text-slate-600 leading-tight">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Action */}
            <div className="px-4 py-3 border-t border-slate-100">
              <button 
                onClick={() => router.push('/premium')}
                className="w-full py-3 bg-[#f28500] hover:bg-[#d97700] text-white rounded-xl font-bold text-[13px] transition-colors flex items-center justify-center gap-2"
              >
                <Crown size={13} />
                View Plans
              </button>
            </div>
          </div>

          {/* Right Chat Area */}
          <div className="flex-1 flex flex-col">
            {/* Chat Header */}
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#7c3aed] flex items-center justify-center text-white font-bold text-base relative flex-shrink-0">
                  {(ownerProfile?.name || 'R').charAt(0).toUpperCase()}
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900 text-[14px] leading-tight flex items-center gap-1.5">
                    {ownerProfile?.name || 'Raghav pawar'}
                    <Crown size={12} className="text-amber-500" />
                  </h2>
                  <p className="text-[11px] text-green-600 font-medium">
                    Premium Support <span className="text-slate-300 mx-1">•</span> Online
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={startVideoCall}
                  disabled={isCalling}
                  className="p-2 text-[#7c3aed] hover:bg-purple-50 rounded-lg transition-colors"
                >
                  <Video size={18} strokeWidth={2} />
                </button>
                <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors">
                  <MoreVertical size={18} />
                </button>
              </div>
            </div>

            {/* Chat Content */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-[#fafafa]" ref={messagesContainerRef}>
              {messages.length > 0 && (
                <div className="flex justify-center mb-2">
                  <span className="px-3 py-1 bg-white border border-slate-100 rounded-full text-[10px] font-medium text-slate-400 shadow-sm">
                    {new Date(messages[0]?.created_at).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </span>
                </div>
              )}

              {messages.map((msg, index) => {
                const isMe = msg.sender_id === currentUser?.id;
                const prevMsg = messages[index - 1];
                const isContinuation = prevMsg?.sender_id === msg.sender_id;
                
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} ${isContinuation ? 'mt-1' : 'mt-3'}`}>
                    <div className="max-w-[70%]">
                      <div className={`px-4 py-2.5 ${
                        isMe 
                          ? 'bg-[#f28500] text-white rounded-2xl rounded-tr-sm' 
                          : 'bg-white border border-slate-200 text-slate-700 rounded-2xl rounded-tl-sm'
                      }`}>
                        <p className="text-[13px] leading-snug">{msg.message}</p>
                        <div className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                          <span className={`text-[10px] ${isMe ? 'text-white/70' : 'text-slate-400'}`}>
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isMe && (
                            msg.is_read
                              ? <CheckCheck size={11} className="text-white/80" />
                              : <Check size={11} className="text-white/60" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                  <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center">
                    <Crown size={26} className="text-amber-400" />
                  </div>
                  <div>
                    <p className="text-slate-600 font-semibold text-sm">Start a conversation</p>
                    <p className="text-slate-400 text-xs mt-1">Our premium support team is here to help</p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Input Bar */}
            <div className="px-4 py-3 bg-white border-t border-slate-100">
              <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <button type="button" className="p-2 text-slate-400 hover:text-amber-500 transition-colors">
                    <Paperclip size={20} />
                  </button>
                  <button type="button" className="p-2 text-slate-400 hover:text-amber-500 transition-colors">
                    <ImageIcon size={20} />
                  </button>
                </div>
                <input 
                  type="text" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 bg-slate-100 rounded-full py-2.5 px-5 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30 transition-all"
                />
                <button type="button" className="p-2 text-slate-400 hover:text-amber-500 transition-colors">
                  {/* emoji placeholder */}
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
                <button 
                  type="submit" 
                  disabled={!newMessage.trim()}
                  className="w-9 h-9 bg-[#f28500] text-white rounded-full flex items-center justify-center hover:bg-[#d97700] transition-colors shadow-sm disabled:opacity-30 disabled:shadow-none active:scale-95"
                >
                  <Send size={15} className="ml-0.5" />
                </button>
              </form>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
