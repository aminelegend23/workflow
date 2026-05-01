import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc } from 'firebase/firestore';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Loader2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { AcademicEvent, Task } from '../types';
import { cn, formatAcademicDate } from '../lib/utils';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameDay, isToday, addMonths, subMonths } from 'date-fns';

const Calendar = () => {
  const { profile } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [events, setEvents] = useState<AcademicEvent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New Event Form
  const [newTitle, setNewTitle] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [newType, setNewType] = useState<'academic' | 'deadline'>('academic');

  useEffect(() => {
    const unsubscribeEvents = onSnapshot(query(collection(db, 'events'), orderBy('start', 'asc')), (snap) => {
      setEvents(snap.docs.map(d => ({ id: d.id, ...d.data() } as AcademicEvent)));
    });

    const unsubscribeTasks = onSnapshot(collection(db, 'tasks'), (snap) => {
      setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Task)));
      setLoading(false);
    });

    return () => {
      unsubscribeEvents();
      unsubscribeTasks();
    };
  }, []);

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profile?.role !== 'Doyen') return;
    
    try {
      await addDoc(collection(db, 'events'), {
        title: newTitle,
        start: new Date(newStart).toISOString(),
        end: new Date(newEnd).toISOString(),
        type: newType,
        createdAt: new Date().toISOString()
      });
      setIsModalOpen(false);
      setNewTitle('');
      setNewStart('');
      setNewEnd('');
    } catch (err) {
      console.error(err);
    }
  };

  const getEventsForDay = (day: Date) => {
    const dayEvents = events.filter(e => isSameDay(new Date(e.start), day));
    const dayTasks = tasks.filter(t => isSameDay(new Date(t.deadline), day));
    return { events: dayEvents, tasks: dayTasks };
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 mb-1">Calendrier Académique</h1>
          <p className="text-slate-500 font-medium tracking-tight">Coordination structurée des échéances et jalons stratégiques de l'université.</p>
        </div>
        
        {profile?.role === 'Doyen' && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-university-primary text-white px-6 py-3 rounded-xl font-bold text-sm hover:shadow-lg transition-all active:scale-95"
          >
            <Plus size={18} />
            <span>Créer un Événement</span>
          </button>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Calendar Grid */}
        <div className="lg:col-span-3 academic-card p-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-display font-bold text-slate-900">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-900 transition-all"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                 onClick={() => setCurrentMonth(new Date())}
                 className="px-4 py-2 text-xs font-bold text-university-primary uppercase tracking-widest hover:bg-university-primary/5 rounded-lg transition-all"
              >
                Aujourd'hui
              </button>
              <button 
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-900 transition-all"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-px bg-slate-100 border border-slate-100 rounded-xl overflow-hidden">
             {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map(day => (
               <div key={day} className="bg-slate-50 p-3 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                 {day}
               </div>
             ))}
             
             {/* Offset logic if needed, but startOfMonth works for standard interval */}
             {days.map((day, idx) => {
               const { events: dayEvents, tasks: dayTasks } = getEventsForDay(day);
               const isCurrentDay = isToday(day);
               
               return (
                 <div 
                   key={idx} 
                   className={cn(
                     "bg-white min-h-[120px] p-2 transition-colors hover:bg-slate-50/50 cursor-pointer",
                     isCurrentDay && "bg-university-primary/5"
                   )}
                 >
                   <div className="flex justify-between items-center mb-2">
                     <span className={cn(
                       "text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full transition-all",
                       isCurrentDay ? "bg-university-primary text-white" : "text-slate-400"
                     )}>
                       {format(day, 'd')}
                     </span>
                   </div>
                   
                   <div className="space-y-1">
                     {dayEvents.map(e => (
                       <div key={e.id} className="text-[9px] font-bold p-1 rounded bg-blue-50 text-blue-700 border border-blue-100 truncate">
                         {e.title}
                       </div>
                     ))}
                     {dayTasks.map(t => (
                        <div key={t.id} className="text-[9px] font-bold p-1 rounded bg-university-secondary/10 text-university-secondary border border-university-secondary/20 truncate">
                          DEADLINE: {t.title}
                        </div>
                     ))}
                   </div>
                 </div>
               );
             })}
          </div>
        </div>

        {/* Upcoming List */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 px-1">
            <Clock size={20} className="text-university-primary" />
            <h2 className="text-lg font-bold text-slate-800">Prochains Jalons</h2>
          </div>

          <div className="space-y-4">
             {loading ? (
               <div className="p-8 text-center"><Loader2 className="animate-spin inline text-slate-200" /></div>
             ) : events.length > 0 ? events.filter(e => new Date(e.start) >= new Date()).slice(0, 5).map(event => (
               <div key={event.id} className="academic-card p-4 transition-all hover:bg-slate-50">
                  <div className="flex items-center gap-1.5 mb-1">
                     <div className={cn(
                       "w-2 h-2 rounded-full",
                       event.type === 'academic' ? "bg-blue-500" : "bg-red-500"
                     )} />
                     <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{event.type === 'academic' ? 'ACADÉMIQUE' : 'ÉCHÉANCE'}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 leading-tight mb-2">{event.title}</h4>
                  <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-500">
                     <span className="flex items-center gap-1"><CalendarIcon size={12} /> {format(new Date(event.start), 'MMM d')}</span>
                     <span className="flex items-center gap-1"><Clock size={12} /> {format(new Date(event.start), 'HH:mm')}</span>
                  </div>
               </div>
             )) : (
               <p className="text-sm text-slate-400 italic px-2">Aucun événement futur programmé.</p>
             )}
          </div>

          <div className="academic-card p-6 border-l-4 border-l-university-primary bg-slate-50/50">
             <h4 className="text-xs font-bold text-university-primary uppercase tracking-widest mb-2 flex items-center gap-1.5">
               <MapPin size={12} />
               Conseil de Faculté
             </h4>
             <p className="text-xs text-slate-600 leading-relaxed italic">
               "La ponctualité dans la planification académique est la marque silencieuse de l'excellence administrative."
             </p>
          </div>
        </div>
      </div>

      {/* Create Event Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-xl font-display font-bold text-slate-900">Ajouter Événement Académique</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleAddEvent} className="p-8 space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">Titre de l'Événement</label>
                  <input 
                    type="text" 
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="ex: Conseil de Faculté"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-university-primary/5 transition-all text-sm font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">Heure de Début</label>
                    <input 
                      type="datetime-local" 
                      required
                      value={newStart}
                      onChange={(e) => setNewStart(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-university-primary/5 transition-all text-sm font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">Heure de Fin</label>
                    <input 
                      type="datetime-local" 
                      required
                      value={newEnd}
                      onChange={(e) => setNewEnd(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-university-primary/5 transition-all text-sm font-medium"
                    />
                  </div>
                </div>

                <div>
                   <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">Catégorie</label>
                   <div className="flex gap-4">
                      {['academic', 'deadline'].map(type => (
                         <button 
                           key={type}
                           type="button"
                           onClick={() => setNewType(type as any)}
                           className={cn(
                             "flex-1 py-3 rounded-xl border-2 text-xs font-bold uppercase tracking-widest transition-all",
                             newType === type ? "bg-university-primary/5 border-university-primary text-university-primary" : "bg-white border-slate-100 text-slate-400 hover:border-slate-200"
                           )}
                         >
                           {type === 'academic' ? 'Académique' : 'Échéance'}
                         </button>
                      ))}
                   </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-university-primary text-white py-4 rounded-xl font-bold text-sm tracking-wide shadow-lg shadow-university-primary/20 hover:bg-opacity-90 active:scale-[0.98] transition-all"
                >
                  Confirmer l'Ajout
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Calendar;
