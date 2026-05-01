import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot, getDocs } from 'firebase/firestore';
import { motion } from 'motion/react';
import { 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  ArrowUpRight,
  Plus,
  FileText,
  Calendar as CalendarIcon
} from 'lucide-react';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Task, UserProfile, AcademicEvent } from '../types';
import { cn, formatAcademicDate, getStatusColor } from '../lib/utils';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
  <div className="academic-card p-6 flex items-start justify-between">
    <div>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">{title}</p>
      <h3 className="text-3xl font-display font-bold text-slate-900">{value}</h3>
      {trend && (
        <div className="mt-2 flex items-center gap-1 text-[11px] font-bold text-green-600">
          <ArrowUpRight size={12} />
          <span>{trend}</span>
        </div>
      )}
    </div>
    <div className={cn("p-3 rounded-xl", color)}>
      <Icon size={24} className="text-white" />
    </div>
  </div>
);

const Dashboard = () => {
  const { profile } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [events, setEvents] = useState<AcademicEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    let tasksQuery;
    if (profile.role === 'Doyen') {
      tasksQuery = query(collection(db, 'tasks'), orderBy('createdAt', 'desc'), limit(5));
      const unsubscribeUsers = onSnapshot(collection(db, 'users'), (snap) => {
        setUsers(snap.docs.map(doc => doc.data() as UserProfile));
      });
      return () => unsubscribeUsers();
    } else {
      tasksQuery = query(
        collection(db, 'tasks'), 
        where('assignedTo', '==', profile.uid),
        orderBy('createdAt', 'desc'), 
        limit(5)
      );
    }

    const unsubscribeTasks = onSnapshot(tasksQuery, (snap) => {
      setTasks(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
      setLoading(false);
    });

    const unsubscribeEvents = onSnapshot(query(collection(db, 'events'), orderBy('start', 'asc'), limit(3)), (snap) => {
      setEvents(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as AcademicEvent)));
    });

    return () => {
      unsubscribeTasks();
      unsubscribeEvents();
    };
  }, [profile]);

  const stats = profile?.role === 'Doyen' ? [
    { title: 'Corps Professoral', value: users.length, icon: Users, color: 'bg-university-primary', trend: '+2 nouveaux ce mois' },
    { title: 'Tâches Actives', value: tasks.length * 3, icon: Clock, color: 'bg-yellow-500' },
    { title: 'Progression', value: '84%', icon: CheckCircle2, color: 'bg-green-500' },
    { title: 'Urgences', value: '2', icon: AlertTriangle, color: 'bg-university-secondary' },
  ] : [
    { title: 'Mes Tâches Assignées', value: tasks.length, icon: CheckCircle2, color: 'bg-university-primary' },
    { title: 'Délais en Attente', value: '3', icon: Clock, color: 'bg-yellow-500' },
    { title: 'Tâches Terminées', value: '12', icon: CheckCircle2, color: 'bg-green-500' },
    { title: 'Docs Récents', value: '5', icon: FileText, color: 'bg-slate-400' },
  ];

  if (loading) return <div>Chargement du résumé exécutif...</div>;

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-display font-bold text-slate-900 mb-2">Vue d'ensemble</h1>
          <p className="text-slate-500 font-medium whitespace-nowrap">
            Bienvenue, {profile?.role === 'Doyen' ? 'Monsieur le Doyen' : 'Monsieur le Chef de Département'} {profile?.name}.
          </p>
        </div>
        {profile?.role === 'Doyen' && (
          <Link 
            to="/tasks"
            className="flex items-center gap-2 bg-university-primary text-white px-6 py-3 rounded-xl font-bold text-sm hover:shadow-lg hover:shadow-university-primary/20 transition-all active:scale-95"
          >
            <Plus size={18} />
            <span>Nouvelle Directive Académique</span>
          </Link>
        )}
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Tasks */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <CheckCircle2 size={20} className="text-university-primary" />
              Directives Récentes
            </h2>
            <Link to="/tasks" className="text-xs font-bold text-university-primary hover:underline uppercase tracking-wider">Tout Voir</Link>
          </div>
          
          <div className="academic-card">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Titre de la Directive</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Échéance</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {tasks.map(task => (
                  <tr key={task.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer group">
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-800 group-hover:text-university-primary transition-colors">{task.title}</p>
                      <p className="text-xs text-slate-400 truncate max-w-[200px]">{task.description}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <Clock size={14} className="text-slate-400" />
                        {formatAcademicDate(task.deadline)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                        getStatusColor(task.status)
                      )}>
                        {task.status === 'delayed' ? 'En retard' : task.status === 'in_progress' ? 'En cours' : 'Terminé'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {tasks.length === 0 && (
              <div className="p-10 text-center text-slate-400 italic">Aucune directive trouvée dans le cycle actuel.</div>
            )}
          </div>
        </section>

        {/* Calendar / Events Sidebar */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <CalendarIcon size={20} className="text-university-secondary" />
              Calendrier
            </h2>
            <Link to="/calendar" className="text-xs font-bold text-university-primary hover:underline uppercase tracking-wider">Vue complète</Link>
          </div>
          
          <div className="academic-card p-6 space-y-6">
            {events.length > 0 ? events.map(event => (
              <div key={event.id} className="flex gap-4 group">
                <div className="flex flex-col items-center justify-center min-w-[50px] h-[50px] bg-slate-50 rounded-xl border border-slate-100 group-hover:border-university-primary/30 transition-all">
                  <span className="text-[10px] font-bold text-slate-400 uppercase leading-none">{new Date(event.start).toLocaleString('fr-FR', { month: 'short' })}</span>
                  <span className="text-lg font-display font-bold text-slate-900 leading-tight">{new Date(event.start).getDate()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-slate-800 truncate">{event.title}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{new Date(event.start).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} • {event.type}</p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-slate-400 italic text-center py-4">Pas d'événements à venir.</p>
            )}
            
            <div className="pt-4 mt-2 border-t border-slate-100">
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Rappel Exécutif</p>
               <p className="text-xs text-slate-500 text-center mt-2 leading-relaxed px-4 italic">
                  "L'excellence n'est pas un acte, mais une habitude. L'intégrité académique est notre fondation."
               </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
