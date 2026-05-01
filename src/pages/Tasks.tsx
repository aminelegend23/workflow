import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, doc, serverTimestamp, getDocs } from 'firebase/firestore';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Paperclip,
  MessageSquare,
  User as UserIcon,
  X,
  Loader2,
  CheckSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Task, UserProfile, TaskStatus } from '../types';
import { cn, formatAcademicDate, getStatusColor } from '../lib/utils';

const Tasks = () => {
  const { profile, user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [chefs, setChefs] = useState<UserProfile[]>([]);
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [deadline, setDeadline] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!profile) return;

    let q;
    if (profile.role === 'Doyen') {
      q = query(collection(db, 'tasks'), orderBy('createdAt', 'desc'));
      
      // Fetch chefs for assignment
      const fetchChefs = async () => {
        const snap = await getDocs(query(collection(db, 'users'), where('role', 'in', ['Chef1', 'Chef2'])));
        setChefs(snap.docs.map(d => d.data() as UserProfile));
      };
      fetchChefs();
    } else {
      q = query(collection(db, 'tasks'), where('assignedTo', '==', profile.uid), orderBy('createdAt', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snap) => {
      setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Task)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || profile?.role !== 'Doyen') return;
    setSubmitting(true);
    
    try {
      const assignedChef = chefs.find(c => c.uid === assignedTo);
      await addDoc(collection(db, 'tasks'), {
        title,
        description,
        assignedTo,
        deadline,
        status: 'in_progress',
        createdBy: user.uid,
        departmentId: assignedChef?.departmentId || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      
      // Create notification
      await addDoc(collection(db, 'notifications'), {
        userId: assignedTo,
        title: 'Nouvelle Directive Assignée',
        message: `Monsieur le Doyen vous a assigné une nouvelle tâche : ${title}`,
        link: '/tasks',
        read: false,
        createdAt: new Date().toISOString()
      });

      setIsModalOpen(false);
      resetForm();
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la création de la tâche');
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (taskId: string, newStatus: TaskStatus) => {
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setAssignedTo('');
    setDeadline('');
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 mb-1">Directives Académiques</h1>
          <p className="text-slate-500 font-medium tracking-tight">Gestion structurée des tâches et projets de la faculté.</p>
        </div>
        
        {profile?.role === 'Doyen' && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-university-primary text-white px-6 py-3 rounded-xl font-bold text-sm hover:shadow-lg transition-all active:scale-95"
          >
            <Plus size={18} />
            <span>Créer une Directive</span>
          </button>
        )}
      </header>

      {/* Filters/Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Rechercher des directives..." 
            className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-sm focus:ring-4 focus:ring-university-primary/5 transition-all outline-none"
          />
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">
          <Filter size={18} />
          <span>Statut</span>
        </button>
        <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">
          <UserIcon size={18} />
          <span>Assigné à</span>
        </button>
      </div>

      {/* Tasks List */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="py-20 text-center flex flex-col items-center gap-3">
            <Loader2 className="animate-spin text-university-primary" />
            <p className="text-sm font-medium text-slate-500">Récupération des dossiers académiques...</p>
          </div>
        ) : tasks.map((task) => (
          <motion.div 
            layout
            key={task.id}
            className="academic-card p-6 flex flex-col md:flex-row md:items-center gap-6 group"
          >
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-3">
                <h3 className="font-display font-bold text-slate-800 text-lg group-hover:text-university-primary transition-colors">
                  {task.title}
                </h3>
                <span className={cn(
                  "px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest border",
                  getStatusColor(task.status)
                )}>
                   {task.status === 'delayed' ? 'En retard' : task.status === 'in_progress' ? 'En cours' : 'Terminé'}
                </span>
              </div>
              <p className="text-sm text-slate-500 line-clamp-2 max-w-2xl">{task.description}</p>
              
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Clock size={14} />
                  <span>Échéance : {formatAcademicDate(task.deadline)}</span>
                </div>
                {profile?.role === 'Doyen' && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                    <UserIcon size={14} />
                    <span>Assigné à : {chefs.find(c => c.uid === task.assignedTo)?.name || 'Chargement...'}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <MessageSquare size={14} />
                  <span>3 Commentaires</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {profile?.uid === task.assignedTo && task.status !== 'completed' && (
                <button 
                  onClick={() => updateStatus(task.id, 'completed')}
                  className="bg-green-600 text-white px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-green-700 transition-all flex items-center gap-2"
                >
                  <CheckCircle2 size={16} />
                  <span>Marquer comme Terminé</span>
                </button>
              )}
              {profile?.uid === task.assignedTo && task.status === 'delayed' && (
                 <button className="text-yellow-600 font-bold text-xs flex items-center gap-1.5">
                   <AlertCircle size={14} />
                   Demander un délai
                 </button>
              )}
              <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors">
                <MoreVertical size={20} />
              </button>
            </div>
          </motion.div>
        ))}
        {!loading && tasks.length === 0 && (
          <div className="py-20 text-center border-2 border-dashed border-slate-200 rounded-2xl">
             <CheckSquare className="mx-auto text-slate-300 mb-4" size={48} />
             <p className="text-slate-500 font-medium">Aucune directive assignée pour ce cycle.</p>
          </div>
        )}
      </div>

      {/* Create Task Modal */}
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
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-xl font-display font-bold text-slate-900">Nouvelle Directive Académique</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="p-8 space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Titre de la Directive</label>
                  <input 
                    type="text" 
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="ex: Rapport de recherche annuel 2026"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-university-primary/5 transition-all text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Description & Objectifs</label>
                  <textarea 
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Instructions détaillées pour le département..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-university-primary/5 transition-all text-sm font-medium resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Assigner à</label>
                    <select 
                      required
                      value={assignedTo}
                      onChange={(e) => setAssignedTo(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-university-primary/5 transition-all text-sm font-medium appearance-none"
                    >
                      <option value="">Sélectionner Responsable</option>
                      {chefs.map(chef => (
                        <option key={chef.uid} value={chef.uid}>{chef.name} ({chef.departmentId})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Date limite</label>
                    <input 
                      type="date" 
                      required
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-university-primary/5 transition-all text-sm font-medium"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={submitting}
                  className="w-full bg-university-primary text-white py-4 rounded-xl font-bold text-sm tracking-wide shadow-lg shadow-university-primary/20 hover:bg-opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? <Loader2 className="animate-spin" size={20} /> : 'Émettre la Directive Officielle'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Tasks;
