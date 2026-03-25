import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, ClipboardCheck, LogOut } from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('afsar_user');
    navigate('/login');
  };

  const navItems = [
    { path: '/', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/projects', name: 'Dossiers', icon: FolderKanban },
    { path: '/evaluations', name: 'Évaluations', icon: ClipboardCheck },
  ];

  return (
    <div className="w-72 bg-white border-r border-slate-100 flex flex-col h-screen fixed left-0 top-0 p-6 z-50">
      <div className="mb-12 mt-4 px-4">
        <h1 className="text-4xl font-black text-blue-600 tracking-tighter">AFSAR<span className="text-slate-900">.</span></h1>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Plateforme de gestion</p>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link key={item.path} to={item.path} 
              className={`flex items-center gap-4 px-4 py-4 rounded-2xl font-bold transition-all ${
                isActive ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}>
              <Icon size={20} strokeWidth={isActive ? 3 : 2} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <button onClick={handleLogout} className="flex items-center gap-4 px-4 py-4 mt-auto text-red-500 hover:bg-red-50 rounded-2xl font-bold transition-all w-full text-left">
        <LogOut size={20} strokeWidth={2} />
        Déconnexion
      </button>
    </div>
  );
}