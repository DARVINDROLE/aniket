'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { useNotifications } from '@/lib/notifications';
import { registerUser, sendChatMessage, joinChatRoom, sendTypingIndicator, onIncomingVideoCall, removeIncomingVideoCallListener } from '@/lib/socket';
import { 
  MessageSquare,
  Search,
  Send,
  Check,
  CheckCheck,
  Phone,
  Video,
  PhoneOff,
} from 'lucide-react';
import { ProfessionalVideoCall } from '@/app/components/ProfessionalVideoCall';
import { useWebRTCSocket } from '@/lib/webrtc-socket';

interface CallRequest {
  id: string;
  caller_id: string;
  callee_id: string;
  status: string;
  call_type: string;
  created_at: string;
}
interface ChatRoom {
  id: string;
  user_id: string;
  owner_id: string;
  is_active: boolean;
  last_message_at: string;
  created_at: string;
  is_online?: boolean;
  profiles?: {
    name: string;
    email: string;
    avatar_url: string;
    is_online?: boolean;
  };
  chat_messages?: {
    message: string;
    sender_id: string;
    created_at: string;
    is_read: boolean;
  }[];
  unread_count?: number;
}

interface Profile {
  name: string;
  email: string;
  avatar_url: string;
  is_online?: boolean;
  phone?: string;
}

interface ProfileMap {
  [key: string]: Profile;
}

interface Message {
  id: string;
  room_id: string;
  sender_id: string;
  sender_role?: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function ChatPage() {
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Note: chatRoomsChannelRef is used for Supabase realtime subscription lifecycle
  const chatRoomsChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  
  // Profile cache to reduce API calls
  const profileCacheRef = useRef<ProfileMap>({});
  
  // Call notification state
  const [incomingCall, setIncomingCall] = useState<{caller_name: string, call_type: string, caller_id?: string, call_id?: string} | null>(null);
  const [showCallModal, setShowCallModal] = useState(false);
  const [callStatus, setCallStatus] = useState<'idle' | 'ringing' | 'calling' | 'connected' | 'ended'>('idle');
  const [typingUser] = useState<string | null>(null);
  
  // Video call state
  const [showVideoCallModal, setShowVideoCallModal] = useState(false);
  const [videoCallStatus, setVideoCallStatus] = useState<'idle' | 'calling' | 'connected' | 'ended'>('idle');
  const [socketRoomId, setSocketRoomId] = useState('');
  const [callDuration, setCallDuration] = useState(0);
  
  // Notification hook
  const { playCallRingtone, stopCallRingtone, playMessageSound } = useNotifications();
  
  // Socket.io based WebRTC hook for video calls
  const socketWebRTC = useWebRTCSocket({
    roomId: socketRoomId,
    userId: currentUser?.id || '',
    userName: 'Admin',
    isAdmin: true,
    onRemoteStream: () => {},
    onCallAccepted: () => {
      setVideoCallStatus('connected');
      setCallDuration(0);
      // Update call_requests to 'accepted' when video connects
      const callId = socketRoomId?.replace('call-', '');
      if (callId) {
        supabase
          .from('call_requests')
          .update({ status: 'accepted', answered_at: new Date().toISOString() })
          .eq('id', callId)
          .then((result: { error: unknown }) => { if (result.error) console.error('Error updating call status:', result.error); });
      }
    },
    onCallRejected: (reason: string) => {
      alert('Call rejected: ' + reason);
      setVideoCallStatus('idle');
      setShowVideoCallModal(false);
    },
    onCallEnded: () => {
      setVideoCallStatus('ended');
      setShowVideoCallModal(false);
      setCallDuration(0);
    },
  });

  // Ref for socketWebRTC to avoid dependency issues
  const socketWebRTCRef = useRef(socketWebRTC);
  socketWebRTCRef.current = socketWebRTC;

  useEffect(() => {
    fetchCurrentUser();
    fetchChatRooms();
    subscribeToCalls();

    // Register admin with socket for incoming video call notifications
    const initAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) {
        registerUser(user.id, true);
      }
    };
    initAdmin();

    // Listen for incoming video calls from users (socket.io - instant notification)
    onIncomingVideoCall((data) => {
      console.log('[Admin] Received incoming video call:', data);
      setSocketRoomId(data.roomId);
      setShowVideoCallModal(true);
      setVideoCallStatus('calling');
      // Pass roomId directly - React state may not have updated yet
      socketWebRTCRef.current.joinRoomOnly?.(data.roomId);
    });

    return () => {
      removeIncomingVideoCallListener();
    };
  }, []);

  // Subscribe to new chat rooms
  const subscribeToChatRooms = useCallback(() => {
    // Remove existing channel if any
    if (chatRoomsChannelRef.current) {
      supabase.removeChannel(chatRoomsChannelRef.current);
    }
    
    // Note: We don't need real-time updates for chat rooms list itself
    // The chat rooms are updated when new messages arrive via subscribeToNewMessages
    // This prevents excessive API calls
  }, []);

  // Subscribe to new messages for real-time unread updates
  const subscribeToNewMessages = () => {
    const channel = supabase
      .channel('admin-new-messages')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
      }, (payload: { new: { id: string; room_id: string } }) => {
        console.log('New message detected:', payload.new.id, 'in room:', payload.new.room_id);
        // Play notification sound for incoming message
        // Chat rooms list will be refreshed on next poll (every 5s)
        playMessageSound();
      })
      .subscribe((status: string) => {
        if (status === 'SUBSCRIBED') {
          console.log('Admin new messages subscription connected');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  };

  // Subscribe to incoming calls
  const subscribeToCalls = () => {
    const channel = supabase
      .channel('admin-calls')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'call_requests',
      }, (payload: { new: CallRequest }) => {
        const call = payload.new as CallRequest;
        // Show notification for any ringing call (admin wants to see all incoming calls)
        if (call.status === 'ringing') {
          // Get caller info
          supabase
            .from('profiles')
            .select('name')
            .eq('id', call.caller_id)
            .single()
            .then(({ data }: { data: { name: string } | null }) => {
              setIncomingCall({ 
                caller_name: data?.name || 'User', 
                call_type: call.call_type,
                call_id: call.id
              });
              setShowCallModal(true);
              // Play ringtone for incoming call
              playCallRingtone();
              // Auto-answer after 10 seconds for demo
              setTimeout(() => {
                setCallStatus('connected');
                // For video calls, join room and wait for user's offer
                if (call.call_type === 'video') {
                  const roomId = 'call-' + call.id;
                  setSocketRoomId(roomId);
                  setShowCallModal(false);
                  setShowVideoCallModal(true);
                  setVideoCallStatus('calling');
                  socketWebRTC.joinRoomOnly?.(roomId).then(() => {
                    setVideoCallStatus('connected');
                  }).catch(err => {
                    console.error('Auto-answer video call failed:', err);
                    setShowVideoCallModal(false);
                    setVideoCallStatus('idle');
                  });
                }
                // Stop ringtone when call is auto-accepted
                stopCallRingtone();
              }, 10000);
            });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  // Call duration timer when connected
  useEffect(() => {
    if (videoCallStatus !== 'connected') return;
    const interval = setInterval(() => setCallDuration((d) => d + 1), 1000);
    return () => clearInterval(interval);
  }, [videoCallStatus]);

  // End video call
  const endVideoCall = async () => {
    if (socketRoomId) {
      socketWebRTC.endCall();
      // Update call_requests in DB (socketRoomId is 'call-' + callId)
      const callId = socketRoomId.replace('call-', '');
      if (callId) {
        try {
          await supabase
            .from('call_requests')
            .update({ status: 'ended', ended_at: new Date().toISOString() })
            .eq('id', callId);
        } catch (err) {
          console.error('Error updating call status:', err);
        }
      }
      setSocketRoomId('');
    }
    setShowVideoCallModal(false);
    setVideoCallStatus('idle');
    setCallDuration(0);
    setIncomingCall(null);
  };

  useEffect(() => {
    subscribeToChatRooms();
    subscribeToNewMessages();
  }, []);

  useEffect(() => {
    // Only scroll when a new message is added (not on initial load)
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
    }
  }, [messages]);

  // Fetch messages and subscribe when a room is selected
  useEffect(() => {
    if (!selectedRoom) {
      setMessages([]);
      return;
    }

    // Fetch existing messages for the selected room
    fetchMessages(selectedRoom.id);

    // Subscribe to new messages in this room
    const channel = supabase
      .channel(`admin-room:${selectedRoom.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `room_id=eq.${selectedRoom.id}`,
      }, (payload: { new: Message }) => {
        // Check if message already exists to avoid duplicates
        setMessages(prev => {
          const exists = prev.some(m => m.id === payload.new.id);
          if (exists) return prev;
          return [...prev, payload.new];
        });
        // Play notification sound for incoming message
        playMessageSound();
      })
      .subscribe((status: string) => {
        if (status === 'SUBSCRIBED') {
          console.log('Admin real-time connected for room:', selectedRoom.id);
        }
      });

    // Note: We removed polling to improve input performance.
    // Real-time subscriptions handle message updates.
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedRoom]);

  // Supabase real-time chat messages (replaces Socket.io)
  useEffect(() => {
    if (!selectedRoom) return;
    
    // Subscribe to new messages in this room
    const channel = supabase
      .channel(`admin-chat-${selectedRoom.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `room_id=eq.${selectedRoom.id}`,
        },
        (payload: { new: Message }) => {
          const newMessage = payload.new as Message;
          if (newMessage && newMessage.id && newMessage.room_id === selectedRoom.id) {
            setMessages(prev => {
              const exists = prev.some(m => m.id === newMessage.id);
              if (exists) return prev;
              return [...prev, newMessage];
            });
          }
        }
      )
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedRoom]);

  const fetchCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUser(user);
  };

  const fetchChatRooms = useCallback(async () => {
    try {
      // First get all chat rooms
      const { data: rooms, error } = await supabase
        .from('chat_rooms')
        .select('*')
        .order('last_message_at', { ascending: false });

      if (error) {
        console.error('Error fetching chat rooms:', error);
        setChatRooms(rooms || []);
        return;
      }

      if (!rooms || rooms.length === 0) {
        setChatRooms([]);
        return;
      }

      // Get unique user IDs to avoid duplicate profile fetches
      const userIds = [...new Set(rooms.map((room: ChatRoom) => room.user_id).filter(Boolean))] as string[];

      // Start with cached profiles
      const profileMap: ProfileMap = { ...profileCacheRef.current };
      
      // Find which user IDs we don't have cached profiles for
      const uncachedUserIds = userIds.filter((id: string) => !profileCacheRef.current[id]);
      
      // Only fetch uncached profiles if there are any and we're not already fetching
      try {
        if (uncachedUserIds.length > 0) {
          const response = await fetch(`/api/get-profile?userIds=${uncachedUserIds.join(',')}`);
          const data = await response.json();
          if (data.profiles && Array.isArray(data.profiles)) {
            data.profiles.forEach((profile: Profile & { id: string }) => {
              profileMap[profile.id] = profile;
              // Update cache
              profileCacheRef.current[profile.id] = profile;
            });
          }
        }
      } catch (err) {
        console.error('Error fetching profiles via bulk API:', err);
      }

      // Then fetch user details and unread count for each room
      const roomsWithProfiles = await Promise.all((rooms || []).map(async (room: ChatRoom) => {
        // Get user data from the bulk profile fetch
        const profileData = profileMap[room.user_id] || null;
        
        // Count unread messages (messages not from owner that are not read)
        let unreadCount = 0;
        try {
          // Use original two-query approach to avoid 400 errors when owner_id is undefined
          const { count } = await supabase
            .from('chat_messages')
            .select('*', { count: 'exact', head: true })
            .eq('room_id', room.id)
            .eq('is_read', false);
          
          if (room.owner_id) {
            const { count: ownerCount } = await supabase
              .from('chat_messages')
              .select('*', { count: 'exact', head: true })
              .eq('room_id', room.id)
              .eq('sender_id', room.owner_id)
              .eq('is_read', false);
            
            unreadCount = (count || 0) - (ownerCount || 0);
          } else {
            unreadCount = count || 0;
          }
        } catch (err) {
          console.error('Error counting unread messages:', err);
        }
        
        // Use profile data for display name (no longer calling auth.admin.getUserById)
        const displayName = 
          profileData?.name ||
          profileData?.email || 
          room.user_id?.substring(0, 8) || 
          'User';
        
        return {
          ...room,
          profiles: {
            name: displayName,
            email: profileData?.email,
            phone: profileData?.phone,
            avatar_url: profileData?.avatar_url
          },
          unread_count: unreadCount || 0
        };
      }));

      // Group by user_id to remove duplicates
      const groupedRooms: Record<string, ChatRoom> = {};
      roomsWithProfiles.forEach((room) => {
        const key = room.user_id || 'unknown';
        if (!groupedRooms[key]) {
          groupedRooms[key] = room;
        } else {
          // Keep the one with more unread messages or newer last_message_at
          if ((room.unread_count || 0) > (groupedRooms[key].unread_count || 0)) {
            groupedRooms[key].unread_count = room.unread_count;
          }
          if (new Date(room.last_message_at) > new Date(groupedRooms[key].last_message_at)) {
            groupedRooms[key].last_message_at = room.last_message_at;
          }
        }
      });

      const uniqueRooms = Object.values(groupedRooms).sort((a, b) => 
        new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()
      );

      setChatRooms(uniqueRooms);
    } catch (error) {
      console.error('Error fetching chat rooms:', error);
      setChatRooms([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMessages = async (roomId: string) => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);

      // Mark all messages in this room as read (from user side)
      await supabase
        .from('chat_messages')
        .update({ is_read: true })
        .eq('room_id', roomId)
        .eq('is_read', false);

      // Refresh chat rooms to update unread counts
      fetchChatRooms();
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const subscribeToMessages = (roomId: string) => {
    const channel = supabase
      .channel(`chat:${roomId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `room_id=eq.${roomId}`,
      }, (payload: { new: CallRequest }) => {
        setMessages(prev => [...prev, payload.new as unknown as Message]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedRoom || !currentUser) return;

    const messageText = newMessage.trim();
    const tempId = 'temp-' + Date.now();
    
    // Optimistically add message to UI
    const newMsg = {
      id: tempId,
      room_id: selectedRoom.id,
      sender_id: currentUser.id,
      message: messageText,
      is_read: true,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, newMsg]);
    setNewMessage('');
    
    // Send via Socket.io for instant delivery
    sendChatMessage(selectedRoom.id, {
      id: tempId,
      text: messageText,
      senderId: currentUser.id,
      senderName: 'Admin',
      timestamp: new Date().toISOString(),
      type: 'text',
    });

    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          room_id: selectedRoom.id,
          sender_id: currentUser.id,
          message: messageText,
        })
        .select()
        .single();

      if (error) throw error;

      // Replace temp message with real one
      if (data) {
        setMessages(prev => prev.map(m => m.id === tempId ? data : m));
        
        // Send push notification to user (async, don't await)
        fetch('/api/send-notification', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: 'New message from Tipash Luxuries',
            body: messageText.substring(0, 100),
            type: 'chat',
            targetUserId: selectedRoom.user_id,
            data: { roomId: selectedRoom.id }
          })
        }).catch(notifyError => {
          console.log('Error sending notification:', notifyError);
        });
      }

      // Update last_message_at (async, don't await)
      supabase
        .from('chat_rooms')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', selectedRoom.id)
        .then(() => {});

      setNewMessage('');
      // Keep input focused after sending
      if (inputRef.current) {
        inputRef.current.focus();
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Remove temp message on error
      setMessages(prev => prev.filter(m => m.id !== tempId));
    }
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) return 'Today';
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Chat</h1>
          <p className="text-gray-500 mt-1">Communicate with customers</p>
        </div>
      </div>

      {/* Chat Interface */}
      <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden h-[calc(100vh-240px)] md:h-[calc(100vh-220px)]">
        <div className="flex h-full relative">
          {/* Chat List */}
          <div className={`w-full md:w-80 border-r border-gray-200 flex flex-col bg-white absolute md:relative inset-0 md:inset-auto z-10 md:z-0 transition-transform duration-300 ${selectedRoom ? '-translate-x-full md:translate-x-0 md:flex' : 'translate-x-0 flex'} ${selectedRoom ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-4 border-b border-gray-200">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {chatRooms.length > 0 ? (
                chatRooms.map((room) => (
                  <button
                    key={room.id}
                    onClick={() => {
                      setSelectedRoom(room);
                      if (currentUser) {
                        joinChatRoom(room.id, currentUser.id, 'Admin');
                      }
                    }}
                    className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left ${
                      selectedRoom?.id === room.id ? 'bg-amber-50 border-l-4 border-amber-500' : ''
                    }`}
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center text-white font-black relative shadow-sm">
                      {room.profiles?.name?.charAt(0) || 'U'}
                      {(room.unread_count ?? 0) > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white"></span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900 truncate">
                          {room.profiles?.name || room.user_id?.substring(0, 8) || 'Unknown User'}
                        </p>
                        <span className="text-xs text-gray-500">
                          {formatDate(room.last_message_at)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 truncate">
                        {room.profiles?.email}
                      </p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No conversations yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Chat Messages */}
          <div className={`flex-1 flex flex-col absolute md:relative inset-0 md:inset-auto bg-white transition-transform duration-300 ${selectedRoom ? 'translate-x-0' : 'translate-x-full md:translate-x-0'} ${selectedRoom ? 'flex' : 'hidden md:flex'}`}>
            {selectedRoom ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                  {/* Back button for mobile */}
                  <button 
                    onClick={() => setSelectedRoom(null)}
                    className="md:hidden p-2 -ml-2 hover:bg-gray-100 rounded-lg text-gray-600"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <div className={`flex items-center gap-3 ${selectedRoom ? '' : 'ml-0'}`}>
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center text-white font-black shadow-md shadow-amber-500/10">
                      {selectedRoom.profiles?.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {selectedRoom.profiles?.name || selectedRoom.user_id?.substring(0, 8) || 'Unknown User'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {selectedRoom.profiles?.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
                      <Phone className="w-5 h-5" />
                    </button>
                    <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
                      <Video className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((message) => {
                    // In admin chat: user messages on LEFT, admin messages on RIGHT
                    const isFromUser = message.sender_id !== currentUser?.id;
                    return (
                      <div
                        key={message.id}
                        className={`flex ${!isFromUser ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-5 py-3 rounded-2xl shadow-sm ${
                            !isFromUser
                              ? 'bg-amber-600 text-white rounded-tr-none'
                              : 'bg-slate-100 text-slate-900 rounded-tl-none border border-slate-200/50'
                          }`}
                        >
                          <p>{message.message}</p>
                          <div className={`flex items-center gap-1 mt-1 text-xs ${
                            !isFromUser ? 'text-amber-100' : 'text-gray-500'
                          }`}>
                            <span>{formatTime(message.created_at)}</span>
                            {!isFromUser && (
                              message.is_read ? (
                                <CheckCheck className="w-3 h-3 text-blue-500" />
                              ) : selectedRoom?.is_online ? (
                                <CheckCheck className="w-3 h-3" />
                              ) : (
                                <Check className="w-3 h-3" />
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {typingUser && (
                    <div className="flex items-center gap-2 px-4 py-2 text-sm text-gray-500">
                      <span className="flex gap-1">
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </span>
                      <span>{typingUser} is typing...</span>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="p-2 md:p-4 border-t border-gray-200">
                  <div className="flex items-center gap-2 md:gap-3">
                    <input
                      ref={inputRef}
                      type="text"
                      value={newMessage}
                      onChange={(e) => {
                        setNewMessage(e.target.value);
                        // Send typing indicator
                        if (selectedRoom?.id && currentUser) {
                          sendTypingIndicator(selectedRoom.id, currentUser.id, 'Admin', true);
                          setTimeout(() => {
                            sendTypingIndicator(selectedRoom.id, currentUser.id, 'Admin', false);
                          }, 2000);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          sendMessage();
                        }
                      }}
                      placeholder="Type a message..."
                      className="flex-1 px-5 py-3 text-sm md:text-base border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all bg-slate-50 font-medium"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!newMessage.trim()}
                      className="p-3 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md active:scale-95"
                    >
                      <Send className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg">Select a conversation</p>
                  <p className="text-sm">Choose from the list on the left</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Incoming Call Modal */}
      {showCallModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full mx-4 text-center">
            {callStatus === 'ringing' && (
              <>
                <div className="w-24 h-24 rounded-full bg-green-100 mx-auto mb-6 flex items-center justify-center animate-pulse">
                  {incomingCall?.call_type === 'video' ? (
                    <Video className="w-12 h-12 text-green-600" />
                  ) : (
                    <Phone className="w-12 h-12 text-green-600" />
                  )}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Incoming {incomingCall?.call_type === 'video' ? 'Video' : 'Voice'} Call</h3>
                <p className="text-gray-500 mb-6">from {incomingCall?.caller_name || 'User'}</p>
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={() => {
                      setShowCallModal(false);
                      setCallStatus('idle');
                      stopCallRingtone();
                    }}
                    className="p-4 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                  >
                    <PhoneOff className="w-6 h-6" />
                  </button>
                  <button
                    onClick={async () => {
                      if (incomingCall?.call_type === 'video') {
                        const roomId = incomingCall?.call_id ? 'call-' + incomingCall.call_id : 'call-' + Date.now();
                        setSocketRoomId(roomId);
                        setShowCallModal(false);
                        setShowVideoCallModal(true);
                        setVideoCallStatus('calling');
                        stopCallRingtone();
                        
                        try {
                          await socketWebRTC.joinRoomOnly?.(roomId);
                          setVideoCallStatus('connected');
                        } catch (error) {
                          console.error('Failed to join room:', error);
                          setShowVideoCallModal(false);
                          setVideoCallStatus('idle');
                          alert('Failed to join video call');
                        }
                      } else {
                        setCallStatus('connected');
                        stopCallRingtone();
                      }
                    }}
                    className="p-4 bg-green-500 text-white rounded-full hover:bg-green-600 transition"
                  >
                    <Phone className="w-6 h-6" />
                  </button>
                </div>
              </>
            )}
            {callStatus === 'connected' && (
              <>
                {incomingCall?.call_type === 'video' ? (
                  // For video calls, show the full VideoCallUI
                  <ProfessionalVideoCall
                    localStream={socketWebRTC.localStream}
                    remoteStream={socketWebRTC.remoteStream}
                    isConnected={videoCallStatus === 'connected'}
                    callStatus={videoCallStatus === 'connected' ? 'connected' : videoCallStatus === 'calling' ? 'calling' : 'idle'}
                    callDuration={0}
                    isAudioOn={true}
                    isVideoOn={true}
                    callerName={incomingCall?.caller_name || 'User'}
                    isIncoming={true}
                    error={null}
                    onToggleVideo={() => socketWebRTC.toggleVideo()}
                    onToggleAudio={() => socketWebRTC.toggleAudio()}
                    onAnswerCall={() => {}}
                    onEndCall={endVideoCall}
                    onMinimize={() => setShowVideoCallModal(false)}
                    remoteVideoRef={socketWebRTC.remoteVideoRef}
                  />
                ) : (
                  // For voice calls, show simple modal
                  <>
                    <div className="w-24 h-24 rounded-full bg-green-500 mx-auto mb-6 flex items-center justify-center">
                      <Phone className="w-12 h-12 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Call Connected</h3>
                    <p className="text-gray-500 mb-6">Connected with {incomingCall?.caller_name || 'User'}</p>
                    <button
                      onClick={() => {
                        setShowCallModal(false);
                        setCallStatus('idle');
                        stopCallRingtone();
                      }}
                      className="px-6 py-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                    >
                      End Call
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Video Call UI - Using Socket-based WebRTC */}
      {showVideoCallModal && (
        <ProfessionalVideoCall
          localStream={socketWebRTC.localStream}
          remoteStream={socketWebRTC.remoteStream}
          isConnected={videoCallStatus === 'connected'}
          callStatus={videoCallStatus === 'connected' ? 'connected' : videoCallStatus === 'calling' ? 'calling' : 'idle'}
          callDuration={callDuration}
          isAudioOn={true}
          isVideoOn={true}
          callerName={incomingCall?.caller_name || 'User'}
          isIncoming={true}
          error={null}
          onToggleVideo={() => socketWebRTC.toggleVideo()}
          onToggleAudio={() => socketWebRTC.toggleAudio()}
          onAnswerCall={() => {}}
          onEndCall={endVideoCall}
          onMinimize={() => setShowVideoCallModal(false)}
          remoteVideoRef={socketWebRTC.remoteVideoRef}
        />
      )}
    </div>
  );
}
