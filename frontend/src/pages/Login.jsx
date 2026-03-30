import { useState } from 'react';
import { User, Lock } from 'lucide-react';
// L'importation standard est la méthode la plus fiable sous Vite
import logoAfsar from '../assets/image_2.png'; 

export default function Login({ onLogin }) {
  const [identifiant, setIdentifiant] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (identifiant === 'admin' && motDePasse === 'admin') {
      onLogin();
    } else {
      setErreur('Identifiant ou mot de passe incorrect.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-slate-100 text-center">
        
        <div className="mb-6">
          <img 
            src={logoAfsar} 
            alt="Logo AFSAR" 
            className="mx-auto h-24 object-contain" 
          />
        </div>

        <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-8">Espace Administrateur</h1>

        {erreur && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-xs font-bold">{erreur}</div>}

        <form onSubmit={handleSubmit} className="text-left space-y-5">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Identifiant</label>
            <div className="relative mt-1">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input required type="text" value={identifiant} onChange={(e) => setIdentifiant(e.target.value)} className="w-full p-4 pl-12 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Mot de passe</label>
            <div className="relative mt-1">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input required type="password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} className="w-full p-4 pl-12 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
            </div>
          </div>

          <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-blue-600 transition-all shadow-lg">
            Se connecter
          </button>
        </form>
      </div>
    </div>
  );
}