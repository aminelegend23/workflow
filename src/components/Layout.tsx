import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Files, 
  MessageSquare, 
  Calendar as CalendarIcon, 
  Settings, 
  LogOut, 
  Bell, 
  Search,
  ChevronRight,
  Menu,
  X,
  User as UserIcon,
  PieChart
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { auth } from '../lib/firebase';
import { cn } from '../lib/utils';

const Sidebar = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const { profile } = useAuth();
  const location = useLocation();
  
  const menuItems = [
    { name: 'Tableau de bord', path: '/', icon: LayoutDashboard },
    { name: 'Tâches', path: '/tasks', icon: CheckSquare },
    { name: 'Documents', path: '/documents', icon: Files },
    { name: 'Communication', path: '/messaging', icon: MessageSquare },
    { name: 'Calendrier', path: '/calendar', icon: CalendarIcon },
  ];

  if (profile?.role === 'Doyen') {
    menuItems.push({ name: 'Administration', path: '/admin', icon: Settings });
  }

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside 
        initial={false}
        animate={{ x: isOpen ? 0 : -300 }}
        className={cn(
          "fixed top-0 left-0 bottom-0 w-72 bg-white border-r border-slate-200 z-50 lg:translate-x-0 lg:static transition-none flex flex-col",
          !isOpen && "lg:block"
        )}
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-university-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-display font-bold text-xl">U</span>
          </div>
          <div>
            <h1 className="font-display font-bold text-slate-900 leading-tight">Académique</h1>
            <p className="text-xs text-slate-500 font-medium">UBMA — Annaba</p>
          </div>
          <button onClick={onClose} className="ml-auto lg:hidden p-1 text-slate-400">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link 
                key={item.path}
                to={item.path}
                onClick={() => onClose()}
                className={cn(
                  "sidebar-item",
                  isActive && "active"
                )}
              >
                <Icon size={18} />
                <span>{item.name}</span>
                {isActive && (
                  <motion.div 
                    layoutId="active-indicator"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-university-primary"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Statistiques rapides dans la barre latérale pour le Doyen */}
        {profile?.role === 'Doyen' && (
          <div className="p-6 border-t border-slate-100 bg-slate-50/50">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <PieChart size={12} />
              Analyse Rapide
            </h3>
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                  <span>Chef Dept Informatique</span>
                  <span>75%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-university-primary w-3/4 rounded-full" />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                  <span>Chef Dept Mathématiques</span>
                  <span>42%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-university-secondary w-[42%] rounded-full" />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="p-6 border-t border-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 text-slate-500">
              <UserIcon size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">{profile?.name}</p>
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-tight">{profile?.role}</p>
            </div>
          </div>
          <button 
            onClick={() => auth.signOut()}
            className="flex items-center gap-2 w-full px-4 py-2 text-sm font-semibold text-slate-500 hover:text-red-600 transition-colors"
          >
            <LogOut size={18} />
            <span>Déconnexion</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
};

const Header = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const { profile } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 60) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  return (
    <motion.header 
      animate={{ y: isVisible ? 0 : -80 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="sticky top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 z-30 flex items-center px-6"
    >
      <div className="flex-1 flex items-center gap-4">
        <div className="relative group max-w-md w-full">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-university-primary" />
          <input 
            type="text" 
            placeholder="Rechercher dans les archives académiques..." 
            className="w-full bg-slate-100/50 border-none rounded-full py-2 pl-9 pr-4 text-sm focus:ring-2 focus:ring-university-primary/20 transition-all outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full relative">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>
        <div className="h-6 w-px bg-slate-200 mx-2" />
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-900 leading-none mb-1">Espace Exécutif</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest leading-none">{new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</p>
          </div>
          <div className="w-8 h-8 rounded-full border border-slate-200 shadow-sm flex items-center justify-center bg-slate-50">
             <UserIcon size={16} className="text-slate-400" />
          </div>
        </div>
      </div>
    </motion.header>
  );
};

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[#FDFDFD]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto overflow-x-hidden">
        <Header />
        <main className="flex-1 p-6 lg:p-10">
          {/* Mobile breadcrumb / menu toggle */}
          <div className="lg:hidden flex items-center gap-3 mb-6">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600"
            >
              <Menu size={20} />
            </button>
            <h1 className="font-display font-bold text-slate-900">UBMA Académique</h1>
          </div>
          
          <Outlet />
        </main>

        <footer className="px-6 py-4 border-t border-slate-100 text-center">
          <p className="text-[11px] font-medium text-slate-400 uppercase tracking-widest">
            Université Badji Mokhtar Annaba — Plateforme de Gestion Exécutive
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Layout;
