import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';
import { client as supabase } from '../lib/supabase';
import { Message, Thread } from '../types';
import { getConversationPartner } from '../lib/utils';
import axios from 'axios';

const mlApiUrl = import.meta.env.VITE_ML_API_URL;

export const useMessages = () => {
  const { user } = useAuthStore();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeThread, setActiveThread] = useState<Thread | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchThreads = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    const { data, error } = await supabase.rpc('get_user_threads', { p_user_id: user.id });

    if (error) {
      console.error('Error fetching threads:', error);
      setError(error.message);
    } else {
      setThreads(data || []);
    }
    setIsLoading(false);
  }, [user]);

  const fetchMessages = useCallback(async (threadId: string) => {
    if (!threadId) {
      setMessages([]);
      return;
    }
    const { data, error } = await supabase
      .from('messages')
      .select('*, sender:sender_id(*)')
      .eq('thread_id', threadId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error(`Error fetching messages for thread ${threadId}:`, error);
    } else {
      setMessages(data as any);
    }
  }, []);

  const sendMessage = async (body: string) => {
    if (!user || !activeThread) return;

    let priority_label: 'urgent' | 'important' | 'normal' = 'normal';
    let priority_score = 0.5;

    // --- ML Integration Point ---
    try {
      if (mlApiUrl && mlApiUrl !== 'API_KEY_ADDED' && mlApiUrl !== 'YOUR_API_KEY') {
        const keywordList = ["urgent", "asap", "important", "help", "emergency", "pickup", "immediately", "critical", "deadline"];
        
        const foundKeywords = keywordList.filter(keyword => 
          new RegExp(`\\b${keyword}\\b`, 'i').test(body)
        );

        const mlPayload = {
          text: body,
          sender_role: user.role,
          has_attachment: false, // This can be updated when file attachments are added to the send flow
          type: 'text',
          hour_of_day: new Date().getHours(),
          keywords: foundKeywords,
        };

        const response = await axios.post(mlApiUrl, mlPayload);
        
        if (response.data && response.data.priority_label) {
          priority_label = response.data.priority_label;
          priority_score = response.data.priority_score;
        } else {
          console.warn('ML service response was empty or malformed.');
        }
      } else {
        console.warn('VITE_ML_API_URL is not set or is a placeholder. Using default message priority.');
      }
    } catch (mlError) {
      console.error('Error calling ML service, using default priority:', mlError);
    }
    // --- End ML Integration ---

    const { error } = await supabase.from('messages').insert({
      thread_id: activeThread.id,
      sender_id: user.id,
      body,
      type: 'text',
      audience: 'individual', // Assuming DMs for now
      priority_label,
      priority_score,
    });
    if (error) {
      console.error('Error sending message:', error);
      setError(error.message);
    }
  };

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  useEffect(() => {
    if (activeThread) {
      fetchMessages(activeThread.id);

      const channel = supabase
        .channel(`messages:${activeThread.id}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `thread_id=eq.${activeThread.id}` },
          async (payload) => {
            const { data: senderProfile } = await supabase.from('profiles').select('*').eq('user_id', payload.new.sender_id).single();
            const newMessage = { ...payload.new, sender: senderProfile } as Message;
            setMessages(currentMessages => [...currentMessages, newMessage]);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [activeThread, fetchMessages]);

  return {
    threads,
    messages,
    activeThread,
    setActiveThread,
    isLoading,
    error,
    sendMessage,
    getConversationPartner,
  };
};
