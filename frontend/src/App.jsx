import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Evaluations from './pages/Evaluations';

export default function App() {
  return (
    <Router>
      {/* On met un fond gris très clair pour faire ressortir les blocs blancs */}
      <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
        
        {/* Ta barre de navigation sur le côté */}
        <Sidebar />

        {/* ⚠️ LA CORRECTION EST ICI : ml-72 pousse le contenu vers la droite, p-8 ajoute de l'espace autour */}
        <main className="flex-1 ml-72 p-8 overflow-x-hidden">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/evaluations" element={<Evaluations />} />
          </Routes>
        </main>
        
      </div>
    </Router>
  );
}