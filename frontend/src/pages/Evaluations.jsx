import { useState, useEffect } from 'react';
import axios from 'axios';
import { FileSignature, X, CheckCircle, XCircle } from 'lucide-react';

export default function Evaluations() {
  const [evaluations, setEvaluations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  
  const [formData, setFormData] = useState({
    project: '',
    evaluateur: '',
    date_commission: new Date().toISOString().split('T')[0],
    pertinence: 1, 
    caractere_transversal: 0,
    coherence_priorites: 1, 
    nombre_beneficiaires: 1, 
    durabilite: 1,
    genre_inclusion: 1, 
    innovation: 1,
    commentaire: ''
  });

  const fetchData = async () => {
    try {
      const resProjs = await axios.get('http://127.0.0.1:8000/api/projects/');
      setProjects(resProjs.data);
    } catch (err) {
      console.error("Erreur de chargement des demandes :", err);
    }
    
    try {
      const resEvals = await axios.get('http://127.0.0.1:8000/api/evaluations/');
      setEvaluations(resEvals.data);
    } catch (err) {
      console.error("Erreur de chargement des évaluations :", err);
    }
  };

  useEffect(() => { 
    fetchData(); 
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // NOUVELLE FONCTION : Ouvre la modale pour un projet précis
  const openEvaluationForProject = (projet) => {
    setSelectedProject(projet);
    setFormData({ 
      ...formData, 
      project: projet.id, // On lie automatiquement l'ID de la demande
      evaluateur: '', 
      date_commission: new Date().toISOString().split('T')[0],
      pertinence: 1, caractere_transversal: 0, coherence_priorites: 1, 
      nombre_beneficiaires: 1, durabilite: 1, genre_inclusion: 1, 
      innovation: 1, commentaire: '' 
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const payload = {
      ...formData,
      pertinence: parseInt(formData.pertinence) || 1,
      caractere_transversal: parseInt(formData.caractere_transversal) || 0,
      coherence_priorites: parseInt(formData.coherence_priorites) || 1,
      nombre_beneficiaires: parseInt(formData.nombre_beneficiaires) || 1,
      durabilite: parseInt(formData.durabilite) || 1,
      genre_inclusion: parseInt(formData.genre_inclusion) || 1,
      innovation: parseInt(formData.innovation) || 1,
    };

    try {
      await axios.post('http://127.0.0.1:8000/api/evaluations/', payload);
      setIsModalOpen(false);
      fetchData(); 
    } catch (err) {
      alert("Erreur lors de la sauvegarde !");
      console.error(err);
    }
  };

  const getProjectName = (id) => {
    const proj = projects.find(p => p.id === parseInt(id) || p.id === id);
    return proj ? proj.reference : 'Demande inconnue';
  };

  return (
    <div className="animate-in fade-in duration-500 font-sans">
      <div className="mb-8">
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Commission</h1>
        <p className="text-slate-500 font-bold italic">Processus d'évaluation des dossiers</p>
      </div>

      {/* NOUVELLE SECTION : LISTE DES DOSSIERS À ÉVALUER */}
      <div className="mb-8">
        <h2 className="text-xl font-black text-slate-800 mb-4 uppercase tracking-wider">1. Sélectionner un dossier à évaluer</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.length === 0 ? (
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 font-bold">
              Aucun dossier disponible. Créez-en un dans l'onglet "Dossiers".
            </div>
          ) : (
            projects.map(projet => (
              <div key={projet.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">{projet.reference}</span>
                  <h3 className="font-bold text-slate-800 mt-3 mb-1 line-clamp-2">{projet.objet || 'Projet sans titre'}</h3>
                  <p className="text-xs text-slate-500">{projet.structure_porteuse || 'Structure non renseignée'}</p>
                </div>
                <button 
                  onClick={() => openEvaluationForProject(projet)}
                  className="mt-6 w-full py-3 bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex justify-center items-center gap-2">
                  <FileSignature size={16} /> Évaluer
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <hr className="my-10 border-slate-200" />

      {/* SECTION : HISTORIQUE DES ÉVALUATIONS */}
      <div>
        <h2 className="text-xl font-black text-slate-800 mb-4 uppercase tracking-wider">2. Historique des évaluations</h2>
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] border-b">
              <tr>
                <th className="p-6">Demande & Commission</th>
                <th className="p-6">Score Final</th>
                <th className="p-6">Éligibilité</th>
                <th className="p-6">Commentaire</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {evaluations.length === 0 ? (
                <tr><td colSpan="4" className="p-6 text-center text-slate-400 font-bold">Aucune évaluation enregistrée.</td></tr>
              ) : (
                evaluations.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/50">
                    <td className="p-6">
                      <p className="font-black text-blue-600">{getProjectName(ev.project)}</p>
                      <p className="text-[10px] text-slate-400 font-bold">{ev.evaluateur} - {ev.date_commission}</p>
                    </td>
                    <td className="p-6 font-black text-lg text-slate-800">
                      {ev.score_final} <span className="text-xs text-slate-400">/ 20</span>
                    </td>
                    <td className="p-6">
                      {ev.est_eligible ? (
                        <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-lg font-black text-xs uppercase"><CheckCircle size={14} /> Éligible</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1 rounded-lg font-black text-xs uppercase"><XCircle size={14} /> Rejeté</span>
                      )}
                    </td>
                    <td className="p-6 text-xs text-slate-600 font-medium truncate max-w-xs">{ev.commentaire || '---'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* LA MODALE D'ÉVALUATION (SANS MENU DÉROULANT) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 z-[110] overflow-y-auto">
          <div className="bg-white rounded-[2.5rem] w-full max-w-3xl overflow-hidden shadow-2xl my-8">
            <div className="p-8 bg-slate-50 border-b flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-800">Grille d'évaluation</h2>
                {/* On affiche simplement le nom de la demande sélectionnée */}
                <p className="text-blue-600 font-bold mt-1">Dossier : {selectedProject?.reference} - {selectedProject?.objet}</p>
              </div>
              <button type="button" onClick={() => setIsModalOpen(false)}><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom de l'évaluateur</label>
                  <input required type="text" name="evaluateur" value={formData.evaluateur} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold" placeholder="Ex : Jean Dupont" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date Commission</label>
                  <input required type="date" name="date_commission" value={formData.date_commission} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold" />
                </div>
              </div>

              {/* 1. ALIGNEMENT STRATÉGIQUE */}
              <div className="bg-blue-50/50 p-6 rounded-[2rem] border border-blue-100 space-y-4">
                <h3 className="font-black text-blue-800 text-sm uppercase tracking-widest">1. Alignement Stratégique (40%)</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Pertinence aux axes (1 à 4)</label>
                    <input type="number" min="1" max="4" required name="pertinence" value={formData.pertinence} onChange={handleInputChange} className="w-full p-4 bg-white border rounded-2xl font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Caractère transversal (0, 1, 2)</label>
                    <select required name="caractere_transversal" value={formData.caractere_transversal} onChange={handleInputChange} className="w-full p-4 bg-white border rounded-2xl font-bold">
                      <option value="0">Non (0)</option>
                      <option value="1">Partiel (1)</option>
                      <option value="2">Oui (2)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 2. IMPACT ET DURABILITÉ */}
              <div className="bg-green-50/50 p-6 rounded-[2rem] border border-green-100 space-y-4">
                <h3 className="font-black text-green-800 text-sm uppercase tracking-widest">2. Impact et durabilité (40%)</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Cohérence prioritaire (1-4)</label>
                    <input type="number" min="1" max="4" required name="coherence_priorites" value={formData.coherence_priorites} onChange={handleInputChange} className="w-full p-4 bg-white border rounded-2xl font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Bénéficiaires (1-4)</label>
                    <input type="number" min="1" max="4" required name="nombre_beneficiaires" value={formData.nombre_beneficiaires} onChange={handleInputChange} className="w-full p-4 bg-white border rounded-2xl font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Durabilité (1-4)</label>
                    <input type="number" min="1" max="4" required name="durabilite" value={formData.durabilite} onChange={handleInputChange} className="w-full p-4 bg-white border rounded-2xl font-bold" />
                  </div>
                </div>
              </div>

              {/* 3. CRITÈRES TRANSVERSAUX */}
              <div className="bg-purple-50/50 p-6 rounded-[2rem] border border-purple-100 space-y-4">
                <h3 className="font-black text-purple-800 text-sm uppercase tracking-widest">3. Critères transversaux (20%)</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Genre et Inclusion (1-4)</label>
                    <input type="number" min="1" max="4" required name="genre_inclusion" value={formData.genre_inclusion} onChange={handleInputChange} className="w-full p-4 bg-white border rounded-2xl font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Innovation (1-4)</label>
                    <input type="number" min="1" max="4" required name="innovation" value={formData.innovation} onChange={handleInputChange} className="w-full p-4 bg-white border rounded-2xl font-bold" />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Commentaires de la commission</label>
                <textarea name="commentaire" value={formData.commentaire} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold" rows="3" />
              </div>

              <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-xs hover:bg-blue-600 transition-all shadow-xl">
                Enregistrer et calculer le score
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}