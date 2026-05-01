import React, { useState, useEffect, useRef } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp, or } from 'firebase/firestore';
import { 
  Send, 
  Search, 
  Users, 
  User as UserIcon, 
  MessageSquare,
  ShieldAlert,
  Paperclip,
  Check,
  CheckCheck,
  Hash,
  Loader2
} from 'lucide-react';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Message, UserProfile } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const Messaging = () => {
  const { profile, user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [contacts, setContacts] = useState<UserProfile[]>([]);
  const [selectedContact, setSelectedContact] = useState<UserProfile | 'executive_group' | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profile) return;

    // Fetch contacts (all except self)
    const unsubscribeContacts = onSnapshot(collection(db, 'users'), (snap) => {
      setContacts(snap.docs
        .map(d => d.data() as UserProfile)
        .filter(u => u.uid !== profile.uid)
      );
    });

    return () => unsubscribeContacts();
  }, [profile]);

  useEffect(() => {
    if (!profile || !selectedContact) return;

    let q;
    if (selectedContact === 'executive_group') {
      q = query(
        collection(db, 'messages'),
        where('context', '==', 'executive_group'),
        orderBy('createdAt', 'asc')
      );
    } else {
      q = query(
        collection(db, 'messages'),
        or(
          where('senderId', '==', profile.uid),
          where('receiverId', '==', profile.uid)
        ),
        orderBy('createdAt', 'asc')
      );
    }

    const unsubscribe = onSnapshot(q, (snap) => {
      let filtered = snap.docs.map(d => ({ id: d.id, ...d.data() } as Message));
      if (selectedContact !== 'executive_group') {
        filtered = filtered.filter(m => 
          (m.senderId === profile.uid && m.receiverId === selectedContact.uid) ||
          (m.senderId === selectedContact.uid && m.receiverId === profile.uid)
        );
      }
      setMessages(filtered);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile, selectedContact]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !profile || !selectedContact) return;

    const msgData: any = {
      text: newMessage,
      senderId: profile.uid,
      createdAt: new Date().toISOString(),
      context: selectedContact === 'executive_group' ? 'executive_group' : 'private'
    };

    if (selectedContact !== 'executive_group') {
      msgData.receiverId = selectedContact.uid;
    }

    setNewMessage('');
    try {
      await addDoc(collection(db, 'messages'), msgData);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Sidebar Contacts */}
      <div className="w-80 border-r border-slate-100 flex flex-col bg-slate-50/30">
        <div className="p-6 border-b border-slate-100">
           <h2 className="text-sm font-bold text-slate-800 mb-4 px-1 uppercase tracking-widest">Communications Internes</h2>
           <div className="relative">
             <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
             <input 
               type="text" 
               placeholder="Rechercher un collègue..." 
               className="w-full bg-white border border-slate-200 rounded-full py-2 pl-9 pr-4 text-xs focus:ring-2 focus:ring-university-primary/10 outline-none transition-all"
             />
           </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <button 
            onClick={() => { setSelectedContact('executive_group'); setLoading(true); }}
            className={cn(
               "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left group",
               selectedContact === 'executive_group' ? "bg-university-primary text-white shadow-lg shadow-university-primary/20" : "hover:bg-white text-slate-600"
            )}
          >
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center border",
              selectedContact === 'executive_group' ? "bg-white/20 border-white/20" : "bg-slate-100 border-slate-200 group-hover:bg-white"
            )}>
              <ShieldAlert size={18} className={selectedContact === 'executive_group' ? "text-white" : "text-university-primary"} />
            </div>
            <div>
              <p className="text-xs font-bold truncate">Conseil de Direction Exécutif</p>
              <p className={cn("text-[10px] truncate", selectedContact === 'executive_group' ? "text-white/70" : "text-slate-400 font-medium")}>Doyen, Chefs 1 & 2</p>
            </div>
          </button>

          <div className="my-4 px-4">
             <div className="h-px bg-slate-100" />
          </div>

          {contacts.map((contact) => (
             <button 
              key={contact.uid}
              onClick={() => { setSelectedContact(contact); setLoading(true); }}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left group",
                selectedContact !== 'executive_group' && selectedContact?.uid === contact.uid ? "bg-university-primary text-white shadow-lg shadow-university-primary/20" : "hover:bg-white text-slate-600"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center border",
                selectedContact !== 'executive_group' && selectedContact?.uid === contact.uid ? "bg-white/20 border-white/20" : "bg-slate-100 border-slate-200 group-hover:bg-white"
              )}>
                <UserIcon size={18} className={selectedContact !== 'executive_group' && selectedContact?.uid === contact.uid ? "text-white" : "text-slate-400"} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold truncate">{contact.name}</p>
                <p className={cn("text-[10px] truncate uppercase tracking-widest", selectedContact !== 'executive_group' && selectedContact?.uid === contact.uid ? "text-white/70" : "text-slate-400 font-semibold")}>{contact.role} • {contact.departmentId || 'Faculty'}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {selectedContact ? (
          <>
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-university-primary">
                  {selectedContact === 'executive_group' ? <ShieldAlert size={16} /> : <UserIcon size={16} />}
                </div>
                <div>
                   <h3 className="text-sm font-bold text-slate-900">{selectedContact === 'executive_group' ? 'Conseil Exécutif' : selectedContact.name}</h3>
                   <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Session Interne Active</p>
                   </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                 <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
                    <Hash size={18} />
                 </button>
                 <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
                    <Users size={18} />
                 </button>
              </div>
            </div>

            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/20"
            >
              {loading ? (
                <div className="h-full flex items-center justify-center">
                   <Loader2 className="animate-spin text-slate-300" />
                </div>
              ) : messages.map((msg, idx) => {
                const isMine = msg.senderId === profile?.uid;
                const sender = contacts.find(c => c.uid === msg.senderId) || (msg.senderId === profile?.uid ? profile : null);
                
                return (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={msg.id} 
                    className={cn(
                      "flex gap-3 max-w-[80%]",
                      isMine ? "ml-auto flex-row-reverse" : "mr-auto"
                    )}
                  >
                    {!isMine && (
                      <div className="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-slate-500 uppercase">
                        {sender?.name.split(' ').map(n => n[0]).join('')}
                      </div>
                    )}
                    <div>
                       {!isMine && selectedContact === 'executive_group' && (
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">{sender?.name}</p>
                       )}
                       <div className={cn(
                         "p-4 rounded-2xl text-sm font-medium leading-relaxed shadow-sm border",
                         isMine ? "bg-university-primary text-white border-university-primary" : "bg-white border-slate-100 text-slate-800"
                       )}>
                         {msg.text}
                       </div>
                       <div className={cn(
                         "mt-1.5 flex items-center gap-2",
                         isMine ? "justify-end" : "justify-start"
                       )}>
                          <span className="text-[9px] font-bold text-slate-400 uppercase">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {isMine && <CheckCheck size={12} className="text-university-primary opacity-50" />}
                       </div>
                    </div>
                  </motion.div>
                );
              })}
              {messages.length === 0 && !loading && (
                <div className="h-full flex flex-col items-center justify-center text-center p-12">
                   <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4 border border-slate-100">
                      <MessageSquare className="text-slate-200" size={32} />
                   </div>
                   <h4 className="text-slate-800 font-bold font-display uppercase tracking-widest text-xs">Canal Sécurisé Initialisé</h4>
                   <p className="text-slate-400 text-xs mt-2 italic max-w-xs">Tous les messages sont chiffrés et archivés pour les registres institutionnels.</p>
                </div>
              )}
            </div>

            <form onSubmit={handleSend} className="p-6 bg-white border-t border-slate-100 flex items-center gap-4">
               <button type="button" className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all">
                  <Paperclip size={20} />
               </button>
               <input 
                 type="text" 
                 value={newMessage}
                 onChange={(e) => setNewMessage(e.target.value)}
                 placeholder="Rédigez votre message officiel..." 
                 className="flex-1 bg-slate-100/50 border-none rounded-xl py-3.5 px-5 text-sm font-medium focus:ring-4 focus:ring-university-primary/5 transition-all outline-none"
               />
               <button 
                 type="submit"
                 disabled={!newMessage.trim()}
                 className="p-3.5 bg-university-primary text-white rounded-xl shadow-lg shadow-university-primary/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
               >
                  <Send size={20} />
               </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-slate-50/10">
             <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mb-8 shadow-xl shadow-slate-100 border border-slate-100">
                <ShieldAlert className="text-university-primary opacity-20" size={48} />
             </div>
             <h2 className="text-2xl font-display font-bold text-slate-900 mb-2">Communication de Haut Niveau</h2>
             <p className="text-slate-400 text-sm font-medium max-w-sm px-4">
                Sélectionnez un chef de département ou le conseil exécutif pour entamer un dialogue académique sécurisé.
             </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messaging;
