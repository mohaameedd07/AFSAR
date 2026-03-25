import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Briefcase, DollarSign, Star } from 'lucide-react';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [evaluations, setEvaluations] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resProj = await axios.get('http://127.0.0.1:8000/api/projects/');
        const resEval = await axios.get('http://127.0.0.1:8000/api/evaluations/');
        setProjects(resProj.data);
        setEvaluations(resEval.data);
      } catch (error) {
        console.error("Erreur de chargement des données", error);
      }
    };
    fetchData();
  }, []);

  // Calculs statistiques
  const totalProjects = projects.length;
  const totalBudget = projects.reduce((acc, curr) => acc + Number(curr.budget_demande || 0), 0);
  const avgScore = evaluations.length > 0 
    ? (evaluations.reduce((acc, curr) => acc + curr.score_final, 0) / evaluations.length).toFixed(1)
    : 0;

  // Préparation des données pour le graphique (Budget par projet)
  const chartData = projects.map(p => ({
    name: p.reference,
    Budget: Number(p.budget_demande)
  }));

  const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'];

  return (
    <div className="animate-in fade-in duration-500 font-sans">
      <div className="mb-8">
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Tableau de bord</h1>
        <p className="text-slate-500 font-bold italic">Vue d'ensemble des dossiers AFSAR</p>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-6">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl"><Briefcase size={32} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Dossiers</p>
            <p className="text-3xl font-black text-slate-800">{totalProjects}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-6">
          <div className="p-4 bg-green-50 text-green-600 rounded-2xl"><DollarSign size={32} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Budget Global Demandé</p>
            <p className="text-3xl font-black text-slate-800">{totalBudget.toLocaleString('fr-FR')} <span className="text-sm">FCFA</span></p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-6">
          <div className="p-4 bg-orange-50 text-orange-600 rounded-2xl"><Star size={32} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Score Moyen</p>
            <p className="text-3xl font-black text-slate-800">{avgScore} <span className="text-sm">/ 100</span></p>
          </div>
        </div>
      </div>

      {/* Graphique */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
        <h2 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Budgets demandés par dossier</h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold', fill: '#94a3b8'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold', fill: '#94a3b8'}} />
              <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
              <Bar dataKey="Budget" fill="#2563eb" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}