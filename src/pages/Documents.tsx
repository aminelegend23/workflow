import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, getDocs } from 'firebase/firestore';
import { 
  Folder, 
  File, 
  Upload, 
  MoreVertical, 
  Search, 
  Grid, 
  List as ListIcon,
  ChevronRight,
  Download,
  Info,
  Clock,
  User as UserIcon,
  ShieldCheck
} from 'lucide-react';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Document } from '../types';
import { cn, formatAcademicDate } from '../lib/utils';
import { motion } from 'motion/react';

const Documents = () => {
  const { profile, user } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeFolder, setActiveFolder] = useState<'Faculty' | 'Department'>('Faculty');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    let q;
    if (activeFolder === 'Faculty') {
      q = query(collection(db, 'documents'), where('departmentId', '==', null), orderBy('createdAt', 'desc'));
    } else {
      q = query(
        collection(db, 'documents'), 
        where('departmentId', '==', profile.departmentId), 
        orderBy('createdAt', 'desc')
      );
    }

    const unsubscribe = onSnapshot(q, (snap) => {
      setDocuments(snap.docs.map(d => ({ id: d.id, ...d.data() } as Document)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile, activeFolder]);

  const handleUploadPlaceholder = async () => {
    if (!profile || !user) return;
    const name = prompt('Entrez le nom du document :');
    if (!name) return;

    try {
      await addDoc(collection(db, 'documents'), {
        name,
        url: 'https://example.com/doc.pdf',
        departmentId: activeFolder === 'Faculty' ? null : profile.departmentId,
        uploadedBy: user.uid,
        version: 1,
        createdAt: new Date().toISOString()
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 mb-1">Référentiel Académique</h1>
          <p className="text-slate-500 font-medium tracking-tight">Accédez aux documents sécurisés de la faculté et aux archives départementales.</p>
        </div>
        
        <button 
          onClick={handleUploadPlaceholder}
          className="flex items-center gap-2 bg-university-primary text-white px-6 py-3 rounded-xl font-bold text-sm hover:shadow-lg transition-all active:scale-95"
        >
          <Upload size={18} />
          <span>Téléverser un document</span>
        </button>
      </header>

      {/* Nav Breadcrumb Style */}
      <div className="flex items-center gap-4 border-b border-slate-100 pb-2">
        <button 
          onClick={() => setActiveFolder('Faculty')}
          className={cn(
            "pb-3 px-1 text-sm font-bold uppercase tracking-widest transition-all relative",
            activeFolder === 'Faculty' ? "text-university-primary" : "text-slate-400 hover:text-slate-600"
          )}
        >
          Archive Faculté
          {activeFolder === 'Faculty' && <motion.div layoutId="doc-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-university-primary" />}
        </button>
        <button 
          onClick={() => setActiveFolder('Department')}
          className={cn(
            "pb-3 px-1 text-sm font-bold uppercase tracking-widest transition-all relative",
            activeFolder === 'Department' ? "text-university-primary" : "text-slate-400 hover:text-slate-600"
          )}
        >
          {profile?.role === 'Doyen' ? 'Dossiers Départementaux' : 'Mon Département'}
          {activeFolder === 'Department' && <motion.div layoutId="doc-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-university-primary" />}
        </button>
      </div>

      {/* Stats / Folders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="academic-card p-5 flex items-center gap-4 bg-slate-50/50">
          <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
            <Folder size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Fichiers</p>
            <p className="text-xl font-display font-bold text-slate-800">{documents.length}</p>
          </div>
        </div>
        <div className="academic-card p-5 flex items-center gap-4 bg-slate-50/50">
           <div className="p-3 bg-green-100 rounded-xl text-green-600">
            <ShieldCheck size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Niveau d'Accès</p>
            <p className="text-xl font-display font-bold text-slate-800">{profile?.role}</p>
          </div>
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
          <div className="col-span-full py-20 text-center text-slate-400 italic">Accès aux archives en cours...</div>
        ) : documents.map((doc) => (
          <motion.div 
            whileHover={{ y: -4 }}
            key={doc.id}
            className="academic-card group"
          >
            <div className="p-8 flex flex-col items-center text-center border-b border-slate-50">
               <div className="w-16 h-20 bg-slate-50 rounded-lg flex items-center justify-center relative mb-4 shadow-sm border border-slate-100 group-hover:border-university-primary/20 transition-all">
                  <File className="text-slate-300 group-hover:text-university-primary/40 transition-colors" size={32} />
                  <span className="absolute bottom-2 right-2 bg-university-primary text-white text-[8px] font-bold px-1 rounded uppercase tracking-tighter">PDF</span>
               </div>
               <h3 className="font-bold text-slate-800 text-sm mb-1 truncate w-full px-4">{doc.name}</h3>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">v{doc.version}.0 Officiel</p>
            </div>
            
            <div className="p-4 bg-slate-50/30 flex items-center justify-between">
               <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                  <Clock size={12} />
                  <span>{formatAcademicDate(doc.createdAt)}</span>
               </div>
               <div className="flex items-center gap-1">
                  <button className="p-2 text-slate-400 hover:text-university-primary hover:bg-slate-100 rounded-lg transition-all">
                    <Download size={16} />
                  </button>
                  <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
                    <MoreVertical size={16} />
                  </button>
               </div>
            </div>
          </motion.div>
        ))}

        {documents.length === 0 && !loading && (
          <div className="col-span-full py-24 text-center border-2 border-dashed border-slate-100 rounded-3xl">
             <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Folder size={40} className="text-slate-200" />
             </div>
             <p className="text-slate-400 font-medium font-display uppercase tracking-widest text-sm">Référentiel actuellement vide</p>
             <p className="text-slate-300 text-xs mt-2 italic px-8 max-w-sm mx-auto">Le cycle d'archives sélectionné ne contient aucun téléversement officiel pour votre niveau d'accès.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Documents;
