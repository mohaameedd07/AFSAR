import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Dashboard() {
  const [demandes, setDemandes] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      // Chargement simultané des projets et des évaluations
      const [resProjets, resEvals] = await Promise.all([
        axios.get('http://127.0.0.1:8000/api/projects/'),
        axios.get('http://127.0.0.1:8000/api/evaluations/')
      ]);
      
      setDemandes(resProjets.data);
      setEvaluations(resEvals.data);
      setLoading(false);
    } catch (err) {
      console.error("Erreur dashboard :", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- CALCULS DES STATISTIQUES ---
  
  const totalDemandes = demandes.length;
  
  const totalBudget = demandes.reduce((acc, curr) => {
    return acc + (Number(curr.budget_sollicite) || 0);
  }, 0);

  // Calcul du score moyen de la commission
  const scoreMoyen = evaluations.length > 0 
    ? (evaluations.reduce((acc, curr) => acc + (Number(curr.score_final) || 0), 0) / evaluations.length).toFixed(1)
    : "0.0";

  const dernieresDemandes = demandes.slice(0, 5);

  if (loading) {
    return <div className="p-10 text-center font-bold text-slate-400 uppercase tracking-widest">Initialisation...</div>;
  }

  return (
    <div className="animate-in fade-in duration-500 font-sans">
      
      <div className="mb-8">
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Tableau de bord</h1>
        <p className="text-slate-500 font-bold italic">Données consolidées de la commission</p>
      </div>

      {/* CARTES DE STATISTIQUES (SANS ICONES) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard label="Dossiers Totaux" value={totalDemandes} color="blue" />
        <StatCard label="Budget Global" value={`${totalBudget.toLocaleString()} FCFA`} color="green" />
        <StatCard label="Bénéficiaires" value="---" color="orange" />
        <StatCard label="Score Moyen" value={`${scoreMoyen} / 20`} color="purple" />
      </div>

      {/* TABLEAU DES DERNIÈRES DEMANDES */}
      <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
        <h2 className="text-xl font-black text-slate-900 uppercase tracking-wider mb-6">Dernières sollicitations</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] border-b">
              <tr>
                <th className="p-4">Référence</th>
                <th className="p-4">Structure</th>
                <th className="p-4">Axe Stratégique</th>
                <th className="p-4">Budget</th>
                <th className="p-4">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dernieresDemandes.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-slate-400 font-bold italic">Aucune donnée disponible.</td>
                </tr>
              ) : (
                dernieresDemandes.map((item, index) => (
                  <tr key={index} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-black text-blue-600 text-sm">{item.reference}</td>
                    <td className="p-4 font-bold text-slate-700 text-sm uppercase">{item.structure_porteuse}</td>
                    <td className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-tighter">{item.axe_strategique}</td>
                    <td className="p-4 font-black text-slate-800 text-sm">{Number(item.budget_sollicite).toLocaleString()} <span className="text-[10px]">CFA</span></td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-lg font-black text-[10px] uppercase ${
                        item.statut === 'Retenu' ? 'bg-green-100 text-green-700' : 
                        item.statut === 'En étude' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {item.statut}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Composant Carte Statistique (Version simplifiée sans icônes)
function StatCard({ label, value, color }) {
  const borderColors = {
    blue: "border-t-blue-500",
    green: "border-t-green-500",
    orange: "border-t-orange-500",
    purple: "border-t-purple-500"
  };

  return (
    <div className={`bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 border-t-4 ${borderColors[color]}`}>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{label}</p>
      <p className="text-2xl font-black text-slate-900 tracking-tighter">{value}</p>
    </div>
  );
}