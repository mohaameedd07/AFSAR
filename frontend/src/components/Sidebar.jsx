import { LayoutDashboard, FolderOpen, FileSignature, LogOut } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onLogout }) {
  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'demandes', label: 'Dossiers', icon: FolderOpen }, // L'ID 'demandes' déclenche Projects dans App.jsx
    { id: 'evaluations', label: 'Commission', icon: FileSignature },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0 font-sans">
      <div className="p-8">
        <h1 className="text-2xl font-black text-slate-900 uppercase">AFSAR</h1>
        <div className="h-1 w-12 bg-blue-600 mt-1 rounded-full"></div>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl font-bold transition-all ${
                activeTab === item.id ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <Icon size={20} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t">
        <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all">
          <LogOut size={18} /> Déconnexion
        </button>
      </div>
    </aside>
  );
}