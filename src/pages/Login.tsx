import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Library, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { auth, db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/');
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('ERREUR DE CONFIGURATION : La connexion par e-mail/mot de passe n\'est PAS ACTIVÉE. Allez dans la console Firebase -> Authentication -> Sign-in Method et activez "Email/Password".');
      } else if (err.code === 'auth/invalid-credential') {
        setError('Échec de la connexion : Vérifiez votre e-mail/mot de passe. IMPORTANT : S\'il s\'agit de votre première fois, vous DEVEZ cliquer sur "Initialiser les comptes académiques" en bas.');
      } else {
        setError('Erreur : ' + err.message);
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const seedAccounts = async () => {
    setSeeding(true);
    setError('');
    try {
      const accounts = [
        { email: 'doyen@faculte.dz', password: '123456', name: 'Dr. Badji Mokhtar', role: 'Doyen', dept: null },
        { email: 'informatique@faculte.dz', password: '123456', name: 'Chef Dept Informatique', role: 'Chef1', dept: 'Informatique' },
        { email: 'math@faculte.dz', password: '123456', name: 'Chef Dept Mathématiques', role: 'Chef2', dept: 'Maths' },
      ];

      for (const acc of accounts) {
        try {
          const res = await createUserWithEmailAndPassword(auth, acc.email, acc.password);
          await setDoc(doc(db, 'users', res.user.uid), {
            uid: res.user.uid,
            email: acc.email,
            name: acc.name,
            role: acc.role,
            departmentId: acc.dept,
            createdAt: new Date().toISOString()
          });
        } catch (e: any) {
          if (e.code === 'auth/email-already-in-use') {
             // Skip
          } else {
            throw e;
          }
        }
      }
      alert('Comptes académiques créés avec succès. Utilisez 123456 comme mot de passe.');
    } catch (err: any) {
      setError('Erreur lors de la création : ' + err.message);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FA] p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-university-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-university-primary/20">
            <Library className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">UBMA Faculté</h1>
          <p className="text-slate-500 font-medium tracking-tight">Espace de Travail Exécutif Académique</p>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">Email Institutionnel</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doyen@faculte.dz"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-university-primary/10 focus:border-university-primary outline-none transition-all text-slate-900 font-medium"
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">Code d'accès académique</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-university-primary/10 focus:border-university-primary outline-none transition-all text-slate-900 font-medium"
              />
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="flex items-center gap-3 p-3 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm font-medium"
              >
                <AlertCircle size={18} />
                <span>{error}</span>
              </motion.div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-university-primary text-white py-4 rounded-xl font-bold text-sm tracking-wide shadow-lg shadow-university-primary/20 hover:bg-opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'Accéder au Panel Exécutif'}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-100 flex flex-col gap-4">
            <button 
              onClick={seedAccounts}
              disabled={seeding}
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-university-primary rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors border border-slate-200"
            >
              {seeding ? (
                <>
                  <Loader2 className="animate-spin" size={14} />
                  Initialisation...
                </>
              ) : (
                'Initialiser les comptes académiques'
              )}
            </button>
            <p className="text-[10px] text-slate-400 text-center uppercase tracking-widest leading-loose">
              Accès restreint aux membres du corps professoral autorisés<br />
              Université Badji Mokhtar — Annaba
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
