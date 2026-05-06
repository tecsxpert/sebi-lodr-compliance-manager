import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ClipboardList, 
  BarChart3, 
  ShieldCheck,
  Settings,
  HelpCircle,
  X,
  Shield
} from 'lucide-react';
import { useLayout } from '../services/LayoutContext';

const Sidebar = () => {
  const { isSidebarOpen, isMobile, toggleSidebar } = useLayout();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Compliance List', icon: ClipboardList, path: '/compliance' },
    { name: 'Analytics', icon: BarChart3, path: '/analytics' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  const sidebarClasses = `
    fixed left-0 top-0 h-screen bg-navy text-white flex flex-col z-50 transition-all duration-500 shadow-2xl
    ${isSidebarOpen ? 'w-72' : 'w-24'}
    ${isMobile && !isSidebarOpen ? '-translate-x-full' : 'translate-x-0'}
  `;

  return (
    <aside className={sidebarClasses}>
      <div className="h-20 flex items-center justify-between px-8 border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gold rounded-xl flex items-center justify-center shadow-lg shadow-gold/20 shrink-0">
            <Shield className="text-white" size={24} />
          </div>
          {isSidebarOpen && <span className="font-bold text-lg font-serif tracking-tight whitespace-nowrap">SEBI LODR</span>}
        </div>
        {isMobile && isSidebarOpen && (
          <button onClick={toggleSidebar} className="text-white/40 hover:text-white interactive">
            <X size={24} />
          </button>
        )}
      </div>

      <nav className="flex-1 px-4 py-10 space-y-2 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex items-center gap-4 px-6 py-4 rounded-2xl text-[11px] font-bold uppercase tracking-[0.2em] transition-all duration-300 group
              ${isActive 
                ? 'bg-gold text-navy shadow-xl shadow-gold/10 scale-[1.02]' 
                : 'text-white/40 hover:bg-white/5 hover:text-white'}
              ${!isSidebarOpen && 'justify-center px-0'}
            `}
            title={!isSidebarOpen ? item.name : ''}
          >
            <item.icon size={22} className={`shrink-0 ${!isSidebarOpen ? 'mx-auto' : ''}`} />
            {isSidebarOpen && <span className="whitespace-nowrap">{item.name}</span>}
            {isSidebarOpen && (
              <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/0 group-hover:bg-gold interactive"></div>
            )}
          </NavLink>
        ))}
      </nav>

      {isSidebarOpen && (
        <div className="p-8 border-t border-white/5">
          <div className="bg-white/5 rounded-3xl p-6 border border-white/5 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 interactive">
              <ShieldCheck size={80} />
            </div>
            <p className="text-[10px] font-bold text-gold uppercase tracking-widest mb-2">Platform Integrity</p>
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse shadow-lg shadow-emerald-400/50"></div>
              <span className="text-[11px] font-bold text-white/90 uppercase tracking-widest">v2.0 Stable</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
