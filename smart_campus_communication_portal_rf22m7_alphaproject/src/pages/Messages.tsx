import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Send, Paperclip, Mic, MoreVertical, AlertTriangle, Star, Clock, MessageSquare as MessageSquareIcon } from 'lucide-react';
import { useMessages } from '../hooks/useMessages';
import { useAuthStore } from '../store/authStore';
import { formatDistanceToNow } from 'date-fns';
import { Thread } from '../types';

const Messages: React.FC = () => {
  const { user } = useAuthStore();
  const { threads, messages, activeThread, setActiveThread, isLoading, sendMessage, getConversationPartner } = useMessages();
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageText.trim()) {
      sendMessage(messageText.trim());
      setMessageText('');
    }
  };

  const getPriorityInfo = (priority?: 'urgent' | 'important' | 'normal') => {
    switch (priority) {
      case 'urgent': return { icon: AlertTriangle, color: 'text-red-400', borderColor: 'border-l-red-400' };
      case 'important': return { icon: Star, color: 'text-yellow-400', borderColor: 'border-l-yellow-400' };
      default: return { icon: Clock, color: 'text-muted-foreground', borderColor: 'border-l-border' };
    }
  };

  const partner = activeThread ? getConversationPartner(activeThread, user!.id) : null;

  return (
    <div className="bg-card/80 backdrop-blur-sm border border-border rounded-2xl h-[calc(100vh-10rem)] flex overflow-hidden">
      {/* Contacts List */}
      <div className="w-1/3 border-r border-border flex flex-col">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4">Conversations</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <input type="text" placeholder="Search..." className="w-full pl-10 pr-4 py-2 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading && <p className="p-4 text-muted-foreground">Loading threads...</p>}
          {threads.map((thread: Thread) => {
            const conversationPartner = getConversationPartner(thread, user!.id);
            const priority = getPriorityInfo(thread.lastMessage?.priority_label);
            return (
              <motion.div
                key={thread.id}
                whileHover={{ backgroundColor: 'hsla(217, 33%, 17%, 0.5)' }}
                onClick={() => setActiveThread(thread)}
                className={`p-4 border-l-4 cursor-pointer transition-colors ${priority.borderColor} ${activeThread?.id === thread.id ? 'bg-muted/50' : ''}`}
              >
                <div className="flex items-start space-x-3">
                  <div className="relative">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-lg font-bold">
                        {conversationPartner?.full_name.charAt(0) || 'C'}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-foreground truncate">{conversationPartner?.full_name || thread.title || 'Group Chat'}</h3>
                      <div className="flex items-center space-x-1">
                        <priority.icon className={`w-4 h-4 ${priority.color}`} />
                        <span className="text-xs text-muted-foreground">
                            {thread.lastMessage ? formatDistanceToNow(new Date(thread.lastMessage.created_at), { addSuffix: true }) : ''}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground capitalize mb-1">{conversationPartner?.role}</p>
                    <p className="text-sm text-muted-foreground truncate">{thread.lastMessage?.body || 'No messages yet'}</p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        <AnimatePresence>
          {activeThread && partner ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-lg font-bold">
                    {partner.full_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{partner.full_name}</h3>
                    <p className="text-sm text-muted-foreground capitalize">{partner.role}</p>
                  </div>
                </div>
                <button className="p-2 hover:bg-muted rounded-full text-muted-foreground"><MoreVertical className="w-5 h-5" /></button>
              </div>
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                {messages.map((message) => (
                  <div key={message.id} className={`flex ${message.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md p-3 rounded-2xl ${message.sender_id === user?.id ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none'}`}>
                      <p className="text-sm">{message.body}</p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="p-4 border-t border-border">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-3 bg-input rounded-lg border border-border px-3">
                  <button type="button" className="p-2 text-muted-foreground hover:text-foreground"><Paperclip className="w-5 h-5" /></button>
                  <input type="text" value={messageText} onChange={(e) => setMessageText(e.target.value)} placeholder="Type your message..." className="flex-1 bg-transparent outline-none py-3" />
                  <button type="button" className="p-2 text-muted-foreground hover:text-foreground"><Mic className="w-5 h-5" /></button>
                  <motion.button type="submit" whileTap={{ scale: 0.95 }} disabled={!messageText.trim()} className="bg-primary text-white p-2 rounded-lg hover:bg-primary/90 disabled:opacity-50">
                    <Send className="w-5 h-5" />
                  </motion.button>
                </form>
              </div>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquareIcon className="w-16 h-16 text-muted mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">Select a conversation</h3>
                <p className="text-muted-foreground">Choose a contact to start messaging</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Messages;
