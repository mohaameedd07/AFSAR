import { useState } from 'react';
import axios from 'axios';
import { Lock, User, LogIn, ShieldCheck, Loader2 } from 'lucide-react';

export default function Login({ onLogin }) {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
    if (error) setError(''); 
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // Empêche le rechargement de la page
    setLoading(true);
    setError('');

    console.log("Tentative de connexion avec :", credentials.username);

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/login/', credentials);
      
      if (response.status === 200) {
        console.log("Connexion réussie !");
        onLogin(); // Déclenche l'ouverture de l'app dans App.jsx
      }
    } catch (err) {
      console.error("Erreur de connexion :", err.response?.data || err.message);
      setError(err.response?.data?.error || "Identifiants invalides ou serveur Django éteint.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 relative overflow-hidden font-sans">
      {/* Design d'arrière-plan */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-50"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <div className="inline-block bg-blue-600 p-4 rounded-3xl shadow-xl shadow-blue-200 mb-6">
          <ShieldCheck className="text-white w-10 h-10" />
        </div>
        <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase">AFSAR</h2>
        <p className="mt-2 text-slate-500 font-bold tracking-wide italic">Système National de Financement</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white py-10 px-8 shadow-2xl border border-slate-100 rounded-[2.5rem]">
          {/* TRÈS IMPORTANT : onSubmit est lié ici */}
          <form className="space-y-5" onSubmit={handleSubmit}>
            
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl animate-shake">
                <p className="text-sm text-red-700 font-bold text-center">{error}</p>
              </div>
            )}

            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">Identifiant</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                <input
                  name="username" 
                  type="text" 
                  required 
                  value={credentials.username} 
                  onChange={handleInputChange}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none transition-all font-bold"
                  placeholder="admin"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                <input
                  name="password" 
                  type="password" 
                  required 
                  value={credentials.password} 
                  onChange={handleInputChange}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none transition-all font-bold"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* BOUTON RENOMMÉ EN "SE CONNECTER" */}
            <button
              type="submit" 
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-5 px-4 bg-slate-900 hover:bg-blue-600 text-white rounded-2xl font-black shadow-xl transition-all active:scale-95 disabled:bg-slate-400 mt-4 uppercase tracking-widest text-sm"
            >
              {loading ? <Loader2 className="animate-spin" /> : <LogIn size={20} />}
              {loading ? "Vérification..." : "Se connecter"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}