import { create } from 'zustand';
import { Message } from '../types';

interface MessageState {
  messages: Message[];
  unreadCount: number;
  selectedConversation: string | null;
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  markAsRead: (messageId: string) => void;
  setSelectedConversation: (userId: string | null) => void;
  updateUnreadCount: () => void;
}

export const useMessageStore = create<MessageState>((set, get) => ({
  messages: [],
  unreadCount: 0,
  selectedConversation: null,
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message],
  })),
  setMessages: (messages) => set({ messages }),
  markAsRead: (messageId) => set((state) => ({
    messages: state.messages.map(msg =>
      msg.id === messageId ? { ...msg, read_at: new Date().toISOString() } : msg
    ),
  })),
  setSelectedConversation: (userId) => set({ selectedConversation: userId }),
  updateUnreadCount: () => {
    const { messages } = get();
    const unreadCount = messages.filter(msg => !msg.read_at).length;
    set({ unreadCount });
  },
}));
