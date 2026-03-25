import { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { 
  Plus, X, CheckCircle, Trash2, Edit3, FileText, UploadCloud, Download 
} from 'lucide-react';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  
  const [formData, setFormData] = useState({
    titre: '', structure_porteuse: '', axe_strategique: '', budget_demande: '', cout_total: ''
  });

  const fetchProjects = () => {
    axios.get('http://127.0.0.1:8000/api/projects/')
      .then(res => setProjects(res.data))
      .catch(err => console.error(err));
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleFileChange = (e) => setSelectedFile(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('titre', formData.titre);
    data.append('structure_porteuse', formData.structure_porteuse);
    data.append('axe_strategique', formData.axe_strategique);
    data.append('budget_demande', formData.budget_demande);
    data.append('cout_total', formData.cout_total);
    if (selectedFile) data.append('document', selectedFile);

    const url = isEditing ? `http://127.0.0.1:8000/api/projects/${currentProjectId}/` : 'http://127.0.0.1:8000/api/projects/';
    const method = isEditing ? 'patch' : 'post';

    try {
      await axios({ method, url, data, headers: { 'Content-Type': 'multipart/form-data' } });
      setIsModalOpen(false);
      setSelectedFile(null);
      fetchProjects();
      setSuccessMessage(isEditing ? "Dossier mis à jour !" : "Dossier AFSAR créé !");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      alert("Erreur lors de l'enregistrement du dossier.");
      console.error(error);
    }
  };

  // Fonction pour exporter la liste en Excel
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(projects.map(p => ({
      "Référence": p.reference,
      "Titre du projet": p.titre,
      "Structure": p.structure_porteuse,
      "Axe Stratégique": p.axe_strategique,
      "Coût Total (FCFA)": p.cout_total,
      "Budget Demandé (FCFA)": p.budget_demande,
      "Date de dépôt": new Date(p.date_creation).toLocaleDateString()
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Dossiers AFSAR");
    XLSX.writeFile(workbook, "AFSAR_Liste_Projets.xlsx");
  };

  return (
    <div className="animate-in fade-in duration-500 font-sans">
      {successMessage && (
        <div className="fixed top-5 right-5 z-[100] bg-blue-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce">
          <CheckCircle size={24} /> <span className="font-bold">{successMessage}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">AFSAR</h1>
          <p className="text-slate-500 font-bold italic">Répertoire des dossiers techniques</p>
        </div>
        
        {/* Les deux boutons d'action : Excel et Nouveau */}
        <div className="flex flex-wrap gap-3">
          <button onClick={exportToExcel} 
            className="bg-green-100 hover:bg-green-200 text-green-700 px-6 py-4 rounded-2xl font-black flex items-center gap-2 transition-all">
            <Download size={20} /> EXPORTER
          </button>
          
          <button onClick={() => { setIsEditing(false); setFormData({titre:'', structure_porteuse:'', axe_strategique:'', budget_demande:'', cout_total:''}); setSelectedFile(null); setIsModalOpen(true); }} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-blue-100 flex items-center gap-2 transition-all active:scale-95">
            <Plus size={20} /> NOUVEAU DOSSIER
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] border-b">
            <tr>
              <th className="p-6">Référence</th>
              <th className="p-6">Projet / Structure</th>
              <th className="p-6">Budgets (FCFA)</th>
              <th className="p-6">Fichier joint</th>
              <th className="p-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {projects.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6 font-black text-blue-600 text-sm">{p.reference}</td>
                <td className="p-6">
                  <p className="font-black text-slate-800 text-xs uppercase leading-tight mb-1">{p.titre}</p>
                  <p className="text-[10px] text-slate-400 font-bold">{p.structure_porteuse}</p>
                </td>
                <td className="p-6">
                  <p className="text-xs font-bold text-slate-800">Coût: {Number(p.cout_total).toLocaleString('fr-FR')}</p>
                  <p className="text-[10px] text-slate-500 font-bold">Demandé: {Number(p.budget_demande).toLocaleString('fr-FR')}</p>
                </td>
                <td className="p-6">
                  {p.document ? (
                    <a href={p.document} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg font-black text-[10px] hover:bg-blue-100 transition-colors">
                      <FileText size={14} /> CONSULTER
                    </a>
                  ) : <span className="text-slate-300 text-[10px] font-bold italic uppercase">Aucun</span>}
                </td>
                <td className="p-6 text-right flex justify-end gap-3">
                   <button onClick={() => { setIsEditing(true); setCurrentProjectId(p.id); setFormData(p); setSelectedFile(null); setIsModalOpen(true); }} className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit3 size={18}/></button>
                   <button onClick={() => { if(window.confirm("Supprimer ce dossier définitivement ?")) axios.delete(`http://127.0.0.1:8000/api/projects/${p.id}/`).then(fetchProjects); }} className="p-2 text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={18}/></button>
                </td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-slate-400 font-bold">Aucun dossier enregistré pour le moment.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL D'AJOUT / MODIFICATION */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 z-[110] overflow-y-auto">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl my-8">
            <div className="p-8 bg-slate-50 border-b flex justify-between items-center">
              <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-800">{isEditing ? "Modifier" : "Ajouter"} un dossier</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Titre complet</label>
                <textarea required name="titre" value={formData.titre} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none focus:ring-2 focus:ring-blue-500" rows="2" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Structure Porteuse</label>
                  <input required name="structure_porteuse" value={formData.structure_porteuse} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Axe Stratégique</label>
                  <input required name="axe_strategique" value={formData.axe_strategique} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Coût Total (FCFA)</label>
                  <input required type="number" name="cout_total" value={formData.cout_total} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Budget Demandé (FCFA)</label>
                  <input required type="number" name="budget_demande" value={formData.budget_demande} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <div className="relative p-6 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center bg-slate-50/50 hover:bg-slate-50 transition-colors">
                <UploadCloud className="text-slate-300 mb-2" size={32} />
                <label className="text-[10px] font-black text-slate-500 mb-3 uppercase tracking-widest">
                  {isEditing ? "Remplacer le document (Optionnel)" : "Joindre un document (PDF/Word)"}
                </label>
                <input type="file" onChange={handleFileChange} accept=".pdf,.doc,.docx" className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-6 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-blue-600 file:text-white hover:file:bg-blue-700 file:transition-colors cursor-pointer" />
              </div>

              <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-xs hover:bg-blue-600 transition-all shadow-xl">
                {isEditing ? "Mettre à jour le dossier" : "Enregistrer dans AFSAR"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}