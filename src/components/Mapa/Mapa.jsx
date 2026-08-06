import React, { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './Mapa.css';

// Función determinista para distribución equiespaciada (Espiral de Fermat)
const generarPuntosEquiespaciados = (lat, lng, indice, totalPuntos, radioMaximoKm) => {
  if (totalPuntos <= 1) return [lat, lng];

  const anguloAureo = 2.39996323; 
  const factorEscala = radioMaximoKm / Math.sqrt(totalPuntos);
  const radio = factorEscala * Math.sqrt(indice);
  const theta = indice * anguloAureo;

  const radioEnGrados = radio / 111.32;
  const deltaLat = radioEnGrados * Math.cos(theta);
  const deltaLng = (radioEnGrados * Math.sin(theta)) / Math.cos((lat * Math.PI) / 180);

  return [lat + deltaLat, lng + deltaLng];
};

// Sub-componente para escuchar el zoom del mapa e informarlo al componente padre
const RastreadorZoom = ({ setZoomActual }) => {
  useMapEvents({
    zoomend: (e) => {
      setZoomActual(e.target.getZoom());
    },
  });
  return null;
};

const Mapa = () => {
  const [ciudades, setCiudades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [puntoSeleccionado, setPuntoSeleccionado] = useState(null);
  const [zoomActual, setZoomActual] = useState(4); // Zoom inicial

  useEffect(() => {
    const obtenerDatosCSV = async () => {
      try {
        const respuesta = await fetch('/datos-mapa.csv');
        if (!respuesta.ok) throw new Error('No se pudo leer el archivo de datos.');

        const texto = await respuesta.text();
        const lineas = texto.split(/\r?\n/).filter(linea => linea.trim() !== '');
        
        if (lineas.length === 0) throw new Error('El archivo CSV está vacío.');

        const encabezados = lineas[0].split(',').map(e => e.replace(/['"]+/g, '').trim().toLowerCase());
        const idxCiudad = encabezados.indexOf('ciudad');
        const idxLat = encabezados.indexOf('latitud');
        const idxLng = encabezados.indexOf('longitud');
        const idxPoblacion = encabezados.indexOf('poblacion');
        const idxBlanca = encabezados.indexOf('razablanca');
        const idxNegra = encabezados.indexOf('razanegra');
        const idxRoja = encabezados.indexOf('razaroja');
        const idxAmarilla = encabezados.indexOf('razaamarilla');

        const ciudadesCargadas = [];
        const PUNTOS_POR_CIUDAD = 50; 

        lineas.slice(1).forEach((linea, index) => {
          const columnas = linea.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
          const lat = parseFloat(columnas[idxLat]?.replace(/['"]+/g, '').trim());
          const lng = parseFloat(columnas[idxLng]?.replace(/['"]+/g, '').trim());
          
          if (!isNaN(lat) && !isNaN(lng)) {
            const ciudadLimpia = columnas[idxCiudad]?.replace(/['"]+/g, '').trim();
            const ciudad = ciudadLimpia ? ciudadLimpia : `Región ${index + 1}`;
            const poblacionTotal = parseFloat(columnas[idxPoblacion]?.replace(/['"]+/g, '').trim()) || 0;

            const relBlanca = parseFloat(columnas[idxBlanca]) || 0;
            const relNegra = parseFloat(columnas[idxNegra]) || 0;
            const relRoja = parseFloat(columnas[idxRoja]) || 0;
            const relAmarilla = parseFloat(columnas[idxAmarilla]) || 0;

            // Almacenamos la info de la ciudad junto con cuántos puntos le tocan a cada raza
            ciudadesCargadas.push({
              id: index,
              coordenadas: [lat, lng],
              ciudad,
              totalPoblacion: poblacionTotal,
              razas: {
                blanca: { nombre: 'Raza Blanca', relativo: relBlanca, absoluto: Math.round((relBlanca/100)*poblacionTotal), color: '#ffffff', puntos: Math.round((relBlanca / 100) * PUNTOS_POR_CIUDAD) },
                negra: { nombre: 'Raza Negra', relativo: relNegra, absoluto: Math.round((relNegra/100)*poblacionTotal), color: '#8e03f8', puntos: Math.round((relNegra / 100) * PUNTOS_POR_CIUDAD) },
                roja: { nombre: 'Raza Roja', relativo: relRoja, absoluto: Math.round((relRoja/100)*poblacionTotal), color: '#ef0101', puntos: Math.round((relRoja / 100) * PUNTOS_POR_CIUDAD) },
                amarilla: { nombre: 'Raza Amarilla', relativo: relAmarilla, absoluto: Math.round((relAmarilla/100)*poblacionTotal), color: '#facc15', puntos: Math.round((relAmarilla / 100) * PUNTOS_POR_CIUDAD) }
              }
            });
          }
        });

        setCiudades(ciudadesCargadas);
        setCargando(false);
      } catch (err) {
        setError(err.message);
        setCargando(false);
      }
    };

    obtenerDatosCSV();
  }, []);

  // useMemo recalcula automáticamente las posiciones físicas de los puntos CADA VEZ que el zoom cambia
  const puntosDispersos = useMemo(() => {
    if (ciudades.length === 0) return [];

    const todosLosPuntos = [];
    
    // FÓRMULA DINÁMICA: Ajusta el radio según el nivel de zoom.
    // Zoom out (ej. 4): Math.pow(4, 1.8) ≈ 12. 600 / 12 = 50km de radio (puntos muy separados).
    // Zoom in (ej. 10): Math.pow(10, 1.8) ≈ 63. 600 / 63 = 9.5km de radio (puntos juntitos marcando la ciudad).
    const radioMaximoKm = Math.max(2, 1000 / Math.pow(zoomActual, 1.5));

    ciudades.forEach((ciudad) => {
      const distribucion = [
        { key: 'blanca', cantidad: ciudad.razas.blanca.puntos, color: ciudad.razas.blanca.color },
        { key: 'negra', cantidad: ciudad.razas.negra.puntos, color: ciudad.razas.negra.color },
        { key: 'roja', cantidad: ciudad.razas.roja.puntos, color: ciudad.razas.roja.color },
        { key: 'amarilla', cantidad: ciudad.razas.amarilla.puntos, color: ciudad.razas.amarilla.color }
      ];

      const totalPuntosCiudad = distribucion.reduce((acc, grupo) => acc + grupo.cantidad, 0);
      let indicePunto = 0; 

      distribucion.forEach(grupo => {
        for (let i = 0; i < grupo.cantidad; i++) {
          const posicion = generarPuntosEquiespaciados(
            ciudad.coordenadas[0], 
            ciudad.coordenadas[1], 
            indicePunto, 
            totalPuntosCiudad, 
            radioMaximoKm // Pasamos el radio dinámico calculado
          ); 
          
          todosLosPuntos.push({
            id: `${ciudad.id}-${grupo.key}-${i}`,
            coordenadas: posicion,
            color: grupo.color,
            ciudadRef: ciudad
          });
          
          indicePunto++;
        }
      });
    });

    return todosLosPuntos;
  }, [ciudades, zoomActual]); // Solo recalcula si cargan las ciudades o si cambia el zoom

  if (cargando) return <div className="loading-view">Cargando mapa...</div>;
  if (error) return <div className="error-view">Error: {error}</div>;

  const centroInicial = ciudades.length > 0 ? ciudades[0].coordenadas : [-15, -60];

  return (
    <div className="mapa-container">
      <div className="mapa-wrapper">
        <MapContainer 
          center={centroInicial} 
          zoom={4} 
          preferCanvas={true} 
          style={{ height: '100%', width: '100%', background: '#020617' }}
        >
          {/* El rastreador actualiza el estado de react cuando el usuario hace zoom */}
          <RastreadorZoom setZoomActual={setZoomActual} />

          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          />
          
          {puntosDispersos.map((punto) => (
            <CircleMarker
              key={punto.id}
              center={punto.coordenadas}
              radius={1.5}
              pathOptions={{
                color: punto.color,
                fillColor: punto.color,
                fillOpacity: 0.8,
                weight: 0 // Ponlo en 0 si quieres quitar el borde para que se vea más limpio
              }}
              eventHandlers={{
                click: () => setPuntoSeleccionado(punto.ciudadRef),
              }}
            />
          ))}
        </MapContainer>
      </div>

      {puntoSeleccionado && (
        <div className="modal-overlay" onClick={() => setPuntoSeleccionado(null)}>
          <div className="modal-centro-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setPuntoSeleccionado(null)}>×</button>
            <div className="modal-header-section">
              <h3 className="modal-title">{puntoSeleccionado.ciudad}</h3>
            </div>
            <div className="modal-divider"></div>
            <div className="modal-body">
              <div className="modal-tabla-header">
                <span>Grupo Étnico</span>
                <span style={{ textAlign: 'right' }}>Absoluto / Relativo</span>
              </div>
              <div className="modal-razas-lista">
                {Object.values(puntoSeleccionado.razas).map((raza, i) => (
                  <div key={i} className="modal-raza-row">
                    <div className="raza-identificador">
                      <i style={{ backgroundColor: raza.color }} className="raza-indicador-color"></i>
                      <span className="raza-nombre-texto">{raza.nombre}</span>
                    </div>
                    <div className="raza-valores">
                      <span className="valor-absoluto">{raza.absoluto.toLocaleString()} hab.</span>
                      <span className="valor-relativo" style={{ color: raza.color }}>{raza.relativo}%</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="modal-footer-info">
                <p>Población total de la región: <strong>{puntoSeleccionado.totalPoblacion.toLocaleString()}</strong> habitantes.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Mapa;