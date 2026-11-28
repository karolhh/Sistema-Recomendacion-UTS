import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { PanelComitePage } from './pages/PanelComitePage';
import { GestionDocentesPage } from './pages/GestionDocentesPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {}
        <Route path="/" element={<MainLayout><PanelComitePage /></MainLayout>} />
        
        {}
        <Route path="/docentes" element={<MainLayout><GestionDocentesPage /></MainLayout>} />
        
        {}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;