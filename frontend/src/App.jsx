import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar'; 
import Login from './pages/Login';
import Dashboard from './pages/Dashboard'; 
import Projects from './pages/Projects'; 
import Evaluations from './pages/Evaluations';

export default function App() {
  const [estConnecte, setEstConnecte] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('afsar_active_tab') || 'dashboard');

  // --- 1. FONCTION DE DÉCONNEXION ---
  const handleLogout = () => {
    localStorage.removeItem('afsar_token');
    // On ne supprime pas l'onglet pour s'en souvenir au retour, 
    // mais on coupe l'accès immédiatement.
    setEstConnecte(false);
  };

  const handleLogin = () => {
    localStorage.setItem('afsar_token', 'connected_admin');
    setEstConnecte(true);
  };

  // --- 2. LE VÉRIFICATEUR "SURVIE" ---
  useEffect(() => {
    const verifierServeur = async () => {
      const token = localStorage.getItem('afsar_token');
      
      if (!token) {
        setEstConnecte(false);
        setChargement(false);
        return;
      }

      try {
        // On tente de parler au serveur
        await axios.get('http://127.0.0.1:8000/api/projects/');
        // Si le serveur répond, on autorise l'accès
        setEstConnecte(true);
      } catch (error) {
        // SI LE SERVEUR EST ÉTEINT (Pas de réponse du tout)
        if (!error.response) {
          console.log("Serveur injoignable -> Expulsion");
          handleLogout(); 
        } else {
          // Si le serveur est allumé mais renvoie une erreur (ex: 403)
          // On reste connecté car le serveur est "Vivant"
          setEstConnecte(true);
        }
      } finally {
        setChargement(false);
      }
    };

    // On vérifie au démarrage
    verifierServeur();

    // SÉCURITÉ SUPPLÉMENTAIRE : 
    // Si tu cliques n'importe où et que le serveur est mort, on te déconnecte.
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (!error.response) {
          handleLogout();
        }
        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  // Sauvegarde de l'onglet
  useEffect(() => {
    localStorage.setItem('afsar_active_tab', activeTab);
  }, [activeTab]);

  // Écran de transition pour éviter de voir le dashboard avant le test serveur
  if (chargement) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-400 font-black uppercase tracking-widest animate-pulse">
          Vérification AFSAR...
        </div>
      </div>
    );
  }

  if (!estConnecte) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex bg-slate-100 min-h-screen">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'demandes' && <Projects />} 
          {activeTab === 'evaluations' && <Evaluations />}
        </div>
      </main>
    </div>
  );
}