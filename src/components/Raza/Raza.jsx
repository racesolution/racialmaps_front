import React from 'react';
import './Raza.css';

const Raza = () => {
  return (
    <div className="raza-container">
      {/* Hero / Encabezado */}
      <header className="raza-header">
        <span className="raza-tag">Manifiesto & Concepto</span>
        <h1 className="raza-title">¿Qué es la Raza?</h1>
        <p className="raza-subtitle">
          Es la pieza que arma el puzzle. Entiendes la Raza, entiendes el Mundo.
        </p>
      </header>

      {/* Tarjeta Principal: Definición */}
      <section className="raza-card manifesto-intro">
        <h2>Definición</h2>
        <p>
          La raza es una clase social-biológica que se basa en características conductuales-genéticas compartidas por un grupo de personas.
        </p>
      </section>

      {/* Sección Doble Pilar: La Prevención en Dos Enfoques */}
      <section className="raza-pillars">
        
        {/* Pilar 1: Previene la Acción */}
        <div className="raza-card pillar-card action-pillar">
          <div className="pillar-icon">🛡️</div>
          <h3>Previene la Discriminación</h3>
          <span className="pillar-tagline">Evita ejercer la actitud racista</span>
          <p>
            El racismo nace de la ignorancia y de sesgos infundados. Al comprender el origen real de nuestras diferencias fenotípicas y genéticas, destruimos la noción de superioridad o jerarquía. El conocimiento actúa como un filtro consciente que nos impide perpetuar prejuicios y actitudes discriminatorias hacia los demás.
          </p>
        </div>

        {/* Pilar 2: Previene la Vulnerabilidad */}
        <div className="raza-card pillar-card defense-pillar">
          <div className="pillar-icon">⚡</div>
          <h3>Inmunidad al Ataque</h3>
          <span className="pillar-tagline">Desarma el impacto del prejuicio ajeno</span>
          <p>
            Comprender quién eres y qué representa la raza te otorga fortaleza interna. Cuando sabes que los ataques racistas no se basan en una verdad biológica o moral, sino en la ignorancia o inseguridad de quien ataca, el prejuicio pierde su poder de herirte o definir tu valor. La educación es tu mejor armadura.
          </p>
        </div>

      </section>

      {/* Cierre / Reflexión */}
      <footer className="raza-card manifesto-footer">
        <blockquote>
          "El conocimiento destruye el prejuicio hacia afuera y construye inmunidad hacia adentro."
        </blockquote>
      </footer>
    </div>
  );
};

export default Raza;