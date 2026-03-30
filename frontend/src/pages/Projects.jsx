import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, X, Search, FileText, User, DollarSign, Calendar, Briefcase, Tag, FileSpreadsheet } from 'lucide-react';
// Importation de la bibliothèque pour Excel
import * as XLSX from 'xlsx';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    reference: '',
    date_reception: new Date().toISOString().split('T')[0],
    structure_porteuse: '',
    objet: '',
    axe_strategique: 'Santé',
    budget_sollicite: '',
    cout_total: '',
    statut: 'Reçu'
  });

  const fetchProjects = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/projects/');
      setProjects(res.data);
    } catch (err) {
      console.error("Erreur lors du chargement des dossiers :", err);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // --- FONCTION D'EXPORTATION EXCEL ---
  const handleExportExcel = () => {
    // 1. On prépare les données pour qu'elles soient lisibles dans Excel (en-têtes propres)
    const dataToExport = filteredProjects.map(proj => ({
      "RÉFÉRENCE": proj.reference,
      "DATE RÉCEPTION": proj.date_reception,
      "STRUCTURE": proj.structure_porteuse,
      "OBJET": proj.objet,
      "AXE STRATÉGIQUE": proj.axe_strategique,
      "BUDGET SOLLICITÉ (FCFA)": proj.budget_sollicite,
      "COÛT TOTAL (FCFA)": proj.cout_total,
      "STATUT": proj.statut
    }));

    // 2. Création du classeur Excel
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Dossiers AFSAR");

    // 3. Téléchargement du fichier
    XLSX.writeFile(workbook, `Export_Dossiers_AFSAR_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://127.0.0.1:8000/api/projects/', formData);
      setIsModalOpen(false);
      setFormData({
        reference: '',
        date_reception: new Date().toISOString().split('T')[0],
        structure_porteuse: '',
        objet: '',
        axe_strategique: 'Santé',
        budget_sollicite: '',
        cout_total: '',
        statut: 'Reçu'
      });
      fetchProjects();
    } catch (err) {
      alert("Erreur lors de l'enregistrement du dossier");
      console.error(err);
    }
  };

  const filteredProjects = projects.filter(p => 
    p.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.structure_porteuse.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.objet.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-in fade-in duration-500 font-sans">
      
      {/* EN-TÊTE AVEC OPTION EXCEL */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Dossiers de demandes</h1>
          <p className="text-slate-500 font-bold italic">Gestion et suivi des sollicitations reçues</p>
        </div>
        
        <div className="flex gap-3">
          {/* BOUTON EXCEL */}
          <button 
            onClick={handleExportExcel}
            className="flex items-center gap-3 bg-green-600 text-white px-6 py-5 rounded-3xl font-black shadow-xl shadow-green-100 uppercase tracking-widest text-xs transition-all hover:bg-green-700 active:scale-95"
          >
            <FileSpreadsheet size={20} />
            Exporter Excel
          </button>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-3 bg-slate-900 text-white px-8 py-5 rounded-3xl font-black shadow-xl shadow-slate-200 uppercase tracking-widest text-xs transition-all hover:bg-blue-600 active:scale-95"
          >
            <Plus size={20} />
            Nouveau Dossier
          </button>
        </div>
      </div>

      {/* BARRE DE RECHERCHE ET LISTE */}
      <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-4 pl-12 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
            placeholder="Rechercher par référence, structure, titre..." 
          />
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] border-b">
              <tr>
                <th className="p-6">Référence / Date</th>
                <th className="p-6">Structure Porteuse</th>
                <th className="p-6">Objet du Projet</th>
                <th className="p-6">Axe Stratégique</th>
                <th className="p-6">Budget (FCFA)</th>
                <th className="p-6">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredProjects.length === 0 ? (
                <tr><td colSpan="6" className="p-10 text-center text-slate-400 font-bold">Aucun dossier trouvé.</td></tr>
              ) : (
                filteredProjects.map((proj) => (
                  <tr key={proj.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-6">
                      <p className="font-black text-blue-600">{proj.reference}</p>
                      <p className="text-[10px] text-slate-400 font-bold">{proj.date_reception}</p>
                    </td>
                    <td className="p-6">
                      <p className="font-bold text-slate-700 uppercase text-sm leading-tight">{proj.structure_porteuse}</p>
                    </td>
                    <td className="p-6 text-xs text-slate-600 font-medium max-w-xs">{proj.objet}</td>
                    <td className="p-6">
                      <span className="inline-block px-3 py-1 bg-slate-100 text-slate-700 rounded-lg font-black text-[10px] uppercase tracking-wider">{proj.axe_strategique}</span>
                    </td>
                    <td className="p-6">
                      <p className="font-black text-slate-800 text-sm">{Number(proj.budget_sollicite).toLocaleString()} <span className="text-[10px] text-slate-400">FCFA</span></p>
                    </td>
                    <td className="p-6">
                      <span className={`px-3 py-1 rounded-lg font-black text-[10px] uppercase tracking-wider ${
                        proj.statut === 'Retenu' ? 'bg-green-100 text-green-700' :
                        proj.statut === 'Non retenu' ? 'bg-red-100 text-red-700' :
                        proj.statut === 'En étude' ? 'bg-orange-100 text-orange-700' :
                        'bg-blue-50 text-blue-600'
                      }`}>
                        {proj.statut}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DE SAISIE */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] overflow-y-auto">
          <div className="bg-white rounded-[3rem] w-full max-w-4xl p-10 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-black tracking-tighter uppercase">Enregistrer une demande</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-900"><X size={28}/></button>
            </div>
            
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Référence Dossier</label>
                <div className="relative">
                  <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input required name="reference" value={formData.reference} onChange={handleInputChange} className="w-full p-4 pl-12 bg-slate-50 border rounded-2xl font-bold" placeholder="Ex: AFSAR-2023-001" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date de Réception</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input required type="date" name="date_reception" value={formData.date_reception} onChange={handleInputChange} className="w-full p-4 pl-12 bg-slate-50 border rounded-2xl font-bold" />
                </div>
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Structure Porteuse (Organisation / Individu)</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input required name="structure_porteuse" value={formData.structure_porteuse} onChange={handleInputChange} className="w-full p-4 pl-12 bg-slate-50 border rounded-2xl font-bold" placeholder="Ex: Association des Jeunes de Pikine" />
                </div>
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Objet / Titre du Projet</label>
                <textarea required name="objet" value={formData.objet} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold min-h-[100px]" placeholder="Description courte du projet..." />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Axe Stratégique</label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <select name="axe_strategique" value={formData.axe_strategique} onChange={handleInputChange} className="w-full p-4 pl-12 bg-slate-50 border rounded-2xl font-bold appearance-none">
                    <option>Santé</option>
                    <option>Éducation</option>
                    <option>Développement communautaire</option>
                    <option>Développement durable</option>
                    <option>Sport</option>
                    <option>Culture</option>
                    <option>Sociale</option>
                    <option>Demande individuelle</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Statut Initial</label>
                <select name="statut" value={formData.statut} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold">
                  <option>Reçu</option>
                  <option>En étude</option>
                  <option>Retenu</option>
                  <option>Non retenu</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Budget Sollicité (FCFA)</label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input required type="number" name="budget_sollicite" value={formData.budget_sollicite} onChange={handleInputChange} className="w-full p-4 pl-12 bg-slate-50 border rounded-2xl font-bold" placeholder="Ex: 5000000" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Coût Total du Projet (FCFA)</label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input required type="number" name="cout_total" value={formData.cout_total} onChange={handleInputChange} className="w-full p-4 pl-12 bg-slate-50 border rounded-2xl font-bold" placeholder="Ex: 8500000" />
                </div>
              </div>

              <button type="submit" className="md:col-span-2 w-full py-5 bg-slate-900 text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-xs hover:bg-blue-600 transition-all shadow-xl mt-4">
                Enregistrer le dossier
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}