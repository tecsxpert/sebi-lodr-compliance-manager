import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import { useLayout } from '../services/LayoutContext';
import { 
  Bell, 
  Search, 
  LogOut, 
  User,
  Menu,
  Shield,
  ChevronDown
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { toggleSidebar } = useLayout();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Compliance Registry', path: '/compliance' },
    { name: 'Analytics', path: '/analytics' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 h-20 bg-navy z-50 flex items-center justify-between px-8 shadow-2xl shadow-navy/20">
      <div className="flex items-center gap-12">
        <div className="flex items-center gap-4 group cursor-pointer" onClick={() => navigate('/dashboard')}>
          <div className="w-10 h-10 bg-gold rounded-xl flex items-center justify-center shadow-lg shadow-gold/20 interactive group-hover:scale-105">
            <Shield className="text-white" size={24} />
          </div>
          <span className="font-bold text-xl text-white font-serif tracking-tight">SEBI LODR</span>
        </div>
        
        <nav className="hidden lg:flex items-center gap-2">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`px-6 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300
                ${location.pathname === item.path 
                  ? 'bg-gold/10 text-gold shadow-inner' 
                  : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            >
              {item.name}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center bg-white/5 border border-white/10 rounded-xl px-4 py-2 focus-within:border-gold/50 interactive">
          <Search className="text-white/20" size={18} />
          <input 
            type="text" 
            placeholder="Search Registry..." 
            className="bg-transparent border-none outline-none text-white text-xs font-medium ml-3 w-48 placeholder:text-white/20"
          />
        </div>

        <button className="relative p-2.5 bg-white/5 text-white/40 rounded-xl hover:text-gold hover:bg-gold/10 interactive">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-gold rounded-full border-2 border-navy"></span>
        </button>

        <div className="h-8 w-px bg-white/10 mx-2"></div>

        <div className="group relative">
          <button className="flex items-center gap-3 p-1 pr-3 bg-white/5 rounded-2xl hover:bg-white/10 interactive border border-white/5">
            <div className="w-10 h-10 rounded-xl bg-gold flex items-center justify-center text-navy font-bold text-sm shadow-lg shadow-gold/10">
              {getInitials(user?.username)}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-[11px] font-bold text-white uppercase tracking-wider">{user?.username || 'User'}</p>
              <p className="text-[9px] text-gold font-bold uppercase tracking-widest opacity-60">{user?.role || 'Officer'}</p>
            </div>
            <ChevronDown size={14} className="text-white/20 group-hover:text-gold interactive" />
          </button>
          
          <div className="absolute right-0 top-[calc(100%+12px)] w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible translate-y-2 group-hover:translate-y-0 transition-all duration-300 z-50 overflow-hidden">
            <div className="p-3 space-y-1">
              <button className="flex items-center gap-3 w-full px-4 py-3 text-xs font-bold text-navy hover:bg-gray-50 rounded-xl transition-colors uppercase tracking-widest">
                <User size={16} className="text-gold" />
                Profile Settings
              </button>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors uppercase tracking-widest"
              >
                <LogOut size={16} />
                Terminate Session
              </button>
            </div>
          </div>
        </div>

        <button 
          onClick={toggleSidebar}
          className="lg:hidden p-3 bg-white/5 text-white/40 rounded-xl hover:text-gold interactive"
        >
          <Menu size={24} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
