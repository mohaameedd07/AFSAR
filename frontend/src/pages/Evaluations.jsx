import { useState, useEffect } from 'react';
import axios from 'axios';
import { ClipboardCheck, Plus, X, Star } from 'lucide-react';

export default function Evaluations() {
  const [evaluations, setEvaluations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    project: '',
    critere_pertinence: '',
    critere_viabilite: '',
    critere_impact: '',
    commentaire: ''
  });

  const fetchData = async () => {
    try {
      const evals = await axios.get('http://127.0.0.1:8000/api/evaluations/');
      const projs = await axios.get('http://127.0.0.1:8000/api/projects/');
      setEvaluations(evals.data);
      setProjects(projs.data);
    } catch (err) {
      console.error("Erreur de chargement", err);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // Calcul du score en temps réel
  const scoreFinal = (Number(formData.critere_pertinence) || 0) + 
                     (Number(formData.critere_viabilite) || 0) + 
                     (Number(formData.critere_impact) || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const dataToSubmit = { ...formData, score_final: scoreFinal };
    
    try {
      await axios.post('http://127.0.0.1:8000/api/evaluations/', dataToSubmit);
      setIsModalOpen(false);
      setFormData({ project: '', critere_pertinence: '', critere_viabilite: '', critere_impact: '', commentaire: '' });
      fetchData();
    } catch (err) {
      alert("Erreur lors de la sauvegarde de l'évaluation.");
    }
  };

  // Trouver le nom du projet via son ID
  const getProjectName = (id) => {
    const proj = projects.find(p => p.id === id);
    return proj ? proj.reference : 'Inconnu';
  };

  return (
    <div className="animate-in fade-in duration-500 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Évaluations</h1>
          <p className="text-slate-500 font-bold italic">Analyse et notation des dossiers</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} 
          className="bg-slate-900 hover:bg-blue-600 text-white px-8 py-4 rounded-2xl font-black shadow-xl flex items-center gap-2 transition-all">
          <Plus size={20} /> NOUVELLE ÉVALUATION
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] border-b">
            <tr>
              <th className="p-6">Projet Réf.</th>
              <th className="p-6">Score Global</th>
              <th className="p-6">Commentaire</th>
              <th className="p-6">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {evaluations.length === 0 ? (
              <tr><td colSpan="4" className="p-6 text-center text-slate-400 font-bold">Aucune évaluation enregistrée.</td></tr>
            ) : (
              evaluations.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50/50">
                  <td className="p-6 font-black text-blue-600">{getProjectName(ev.project)}</td>
                  <td className="p-6">
                    <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-black text-xs ${ev.score_final >= 70 ? 'bg-green-100 text-green-700' : ev.score_final >= 50 ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                      <Star size={14} /> {ev.score_final} / 100
                    </div>
                  </td>
                  <td className="p-6 text-xs text-slate-600 font-medium truncate max-w-xs">{ev.commentaire || '---'}</td>
                  <td className="p-6 text-xs text-slate-400 font-bold">{new Date(ev.date_evaluation).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 z-[110]">
          <div className="bg-white rounded-[2.5rem] w-full max-w-xl overflow-hidden shadow-2xl">
            <div className="p-8 bg-slate-50 border-b flex justify-between items-center">
              <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-800">Évaluer un projet</h2>
              <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Sélectionner un dossier</label>
                <select required name="project" value={formData.project} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold">
                  <option value="">-- Choisir un projet --</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.reference} - {p.titre.substring(0,30)}...</option>)}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Pertinence /40</label>
                  <input type="number" max="40" required name="critere_pertinence" value={formData.critere_pertinence} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Viabilité /30</label>
                  <input type="number" max="30" required name="critere_viabilite" value={formData.critere_viabilite} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Impact /30</label>
                  <input type="number" max="30" required name="critere_impact" value={formData.critere_impact} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold" />
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-2xl text-center">
                <p className="text-xs font-black text-blue-400 uppercase tracking-widest">Score Final Calculé</p>
                <p className="text-4xl font-black text-blue-600">{scoreFinal} <span className="text-xl text-blue-300">/ 100</span></p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Commentaire du jury</label>
                <textarea name="commentaire" value={formData.commentaire} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold" rows="3" />
              </div>

              <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-xs hover:bg-slate-900 transition-all shadow-xl">
                Valider l'évaluation
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}