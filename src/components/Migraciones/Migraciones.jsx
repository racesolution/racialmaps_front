import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './Migraciones.css';

// Coordenadas fijas de la ruta principal (Marruecos a España)
const ORIGEN = [31.7917, -7.0926];   // Marruecos
const DESTINO = [40.4637, -3.7492];  // España

// Genera un conjunto inicial de partículas distribuidas a lo largo de la ruta
const generarParticulasFlujo = (cantidad = 15) => {
  const particulas = [];
  const colores = ['#38bdf8', '#a855f7', '#f43f5e', '#facc15']; // Colores variados para los flujos

  for (let i = 0; i < cantidad; i++) {
    // Progreso inicial aleatorio entre 0 y 1 para que no salgan todas juntas del mismo punto
    const progresoInicial = Math.random();
    particulas.push({
      id: i,
      progreso: progresoInicial,
      // Velocidad variable para darle dinamismo natural
      velocidad: 0.003 + Math.random() * 0.004,
      color: colores[i % colores.length]
    });
  }
  return particulas;
};

const Migraciones = () => {
  const [particulas, setParticulas] = useState(generarParticulasFlujo(20));

  // Efecto de animación: actualiza la posición de las bolitas cada 50ms
  useEffect(() => {
    const intervalo = setInterval(() => {
      setParticulas(particulasActuales =>
        particulasActuales.map(p => {
          let nuevoProgreso = p.progreso + p.velocidad;
          // Si llega al destino (1), reinicia en el origen (0)
          if (nuevoProgreso > 1) {
            nuevoProgreso = 0;
          }
          return { ...p, progreso: nuevoProgreso };
        })
      );
    }, 50);

    return () => clearInterval( intervalo );
  }, []);

  // Función matemática para interpolar la posición lineal entre origen y destino según el progreso
  const calcularCoordenadaActual = (progreso) => {
    const lat = ORIGEN[0] + (DESTINO[0] - ORIGEN[0]) * progreso;
    const lng = ORIGEN[1] + (DESTINO[1] - ORIGEN[1]) * progreso;
    return [lat, lng];
  };

  // Centro de visualización inicial entre ambos países para abarcar toda la ruta
  const centroMapa = [36.2, -5.4];

  return (
    <div className="migraciones-container">
      <div className="migraciones-wrapper">
        <MapContainer 
          center={centroMapa} 
          zoom={6} 
          preferCanvas={true} 
          style={{ height: '100%', width: '100%', background: '#020617' }}
        >
          {/* Tiles oscuros consistentes con el resto de la app */}
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          />

          {/* Línea de ruta tenue de referencia */}
          <Polyline 
            positions={[ORIGEN, DESTINO]} 
            pathOptions={{ color: '#334155', weight: 2, dashArray: '4, 8' }} 
          />

          {/* Marcadores fijos para los países de origen y destino */}
          <CircleMarker center={ORIGEN} radius={6} pathOptions={{ color: '#38bdf8', fillColor: '#38bdf8', fillOpacity: 0.9 }}>
          </CircleMarker>
          <CircleMarker center={DESTINO} radius={6} pathOptions={{ color: '#f43f5e', fillColor: '#f43f5e', fillOpacity: 0.9 }}>
          </CircleMarker>

          {/* Partículas animadas migrando */}
          {particulas.map(p => {
            const coord = calcularCoordenadaActual(p.progreso);
            return (
              <CircleMarker
                key={p.id}
                center={coord}
                radius={4}
                pathOptions={{
                  color: p.color,
                  fillColor: p.color,
                  fillOpacity: 0.85,
                  weight: 1
                }}
              />
            );
          })}
        </MapContainer>
      </div>

      {/* Panel flotante explicativo */}
      <div className="migraciones-panel-control">
        <h4 className="migraciones-panel-title">Corredor Migratorio</h4>
        <p className="migraciones-panel-desc">
          Visualización activa del flujo demográfico desde <strong>Marruecos</strong> hacia <strong>España</strong>. Las partículas codificadas por color representan la cadencia de tránsito regional.
        </p>
      </div>
    </div>
  );
};

export default Migraciones;