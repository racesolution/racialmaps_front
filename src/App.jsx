import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Analytics } from '@vercel/analytics/react';
import './App.css';
import Header from './components/Header';
import Menu from './components/Menu';
import Mapa from './components/Mapa';
import Raza from './components/Raza';
import Historia from './components/Historia';
import Migraciones from './components/Migraciones';
import Clasificacion from './components/Clasificacion';


const App = () => {
  return (
    <HelmetProvider>
      <Router>
        <div className="app-layout">
          
          {/* 1. Encabezado */}
          <Header />

          {/* 2. Menú de navegación */}
          <Menu />

          {/* 3. Vistas dinámicas */}
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Navigate to="/mapa" replace />} />
              
              <Route path="/mapa" element={<Mapa />} />
              
              <Route path="/migraciones" element={<Migraciones />} />
              
              <Route path="/raza" element={<Raza />} />
              
              <Route path="/historia" element={<Historia />} />

              <Route path="/clasificacion" element={<Clasificacion />} />

              <Route path="*" element={<Navigate to="/mapa" replace />} />
            </Routes>
          </main>

        </div>
        <Analytics />
      </Router>
    </HelmetProvider>
  );
};

export default App;