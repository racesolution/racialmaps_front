import React, { useState, useEffect } from 'react';
import './Clasificacion.css';

const API_URL = 'https://script.google.com/macros/s/AKfycbxL051ZgTWiAIGG6762GDbU1FlbBXtLXqatKzps6xIvVkugUzCFvvDT6LYnYBT8XbeRdA/exec';

const Clasificacion = () => {
  const [paso, setPaso] = useState(1);
  
  // Estados para el Buscador Predictivo (Dropdown de sugerencias)
  const [busquedaInput, setBusquedaInput] = useState('');
  const [listaInternosGeneral, setListaInternosGeneral] = useState([]);
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
  
  // Estados de control y flujos
  const [rolSeleccionado, setRolSeleccionado] = useState('');
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  
  // Datos recuperados
  const [datosInterno, setDatosInterno] = useState(null);
  const [evaluacionActual, setEvaluacionActual] = useState({
    fecha: new Date().toISOString().split('T')[0],
    id_evaluacion: `EVAL-${Date.now()}`,
    id_interno: '',
    periodo_semestre: '2026-I',
    rubro_trabajo: 'D',
    rubro_educacion: 'D',
    rubro_ceba: 'D',
    rubro_centro_conducta: 'D',
    rubro_seguridad: 'D',
    dictamen_psicologo: 'Desfavorable',
    resultado: 'Mantiene'
  });

  // Opcional: Podrías precargar una lista general si implementas un GET inicial, 
  // pero aquí lo manejamos consultando directamente al backend por ID o trayendo los filtrados.
  // Para hacer el dropdown exacto, consultamos la API cuando el usuario escribe.
  const handleBuscarChange = async (e) => {
    const valor = e.target.value;
    setBusquedaInput(valor);
    
    if (valor.trim().length > 0) {
      setMostrarSugerencias(true);
      // Hacemos una consulta rápida al doGet pasando el filtro de búsqueda
      try {
        const response = await fetch(`${API_URL}?filtro=${encodeURIComponent(valor)}`);
        const data = await response.json();
        if (data.status === 'success' && data.resultados) {
          setListaInternosGeneral(data.resultados);
        }
      } catch (err) {
        console.error('Error buscando sugerencias:', err);
      }
    } else {
      setMostrarSugerencias(false);
      setListaInternosGeneral([]);
    }
  };

  // Seleccionar un interno del dropdown de sugerencias
  const seleccionarInternoDropdown = async (internoSeleccionado) => {
    setBusquedaInput(`${internoSeleccionado.id_interno} - ${internoSeleccionado.nombres} ${internoSeleccionado.apellidos}`);
    setMostrarSugerencias(false);
    setCargando(true);

    try {
      const response = await fetch(`${API_URL}?id_interno=${internoSeleccionado.id_interno}`);
      const data = await response.json();

      if (data.status === 'success' && data.interno) {
        setDatosInterno(data.interno);
        
        if (data.evaluacion && data.evaluacion.id_interno) {
          setEvaluacionActual(data.evaluacion);
        } else {
          setEvaluacionActual(prev => ({
            ...prev,
            id_interno: data.interno.id_interno,
            id_evaluacion: `EVAL-${Date.now()}-${data.interno.id_interno}`
          }));
        }

        setCargando(false);
        setPaso(2); // Pasa a selección de rol
      } else {
        alert('No se pudieron cargar los detalles del interno.');
        setCargando(false);
      }
    } catch (error) {
      console.error('Error al conectar con la API:', error);
      alert('Error de conexión con Google Sheets.');
      setCargando(false);
    }
  };

  // PASO 2: Seleccionar rol profesional
  const handleSeleccionarRol = (rol) => {
    setRolSeleccionado(rol);
    setPaso(3);
  };

  // Alternar rubros interactivamente con marcas [ F ] / [ D ]
  const toggleRubro = (campoRubro) => {
    const valorActual = evaluacionActual[campoRubro];
    const nuevoValor = valorActual === 'F' ? 'D' : 'F';
    
    setEvaluacionActual(prev => {
      const actualizado = { ...prev, [campoRubro]: nuevoValor };
      
      // Motor de decisión en tiempo real
      const t = actualizado.rubro_trabajo;
      const e = actualizado.rubro_educacion;
      const c = actualizado.rubro_ceba;
      const cc = actualizado.rubro_centro_conducta;
      const s = actualizado.rubro_seguridad;

      let res = "Mantiene";
      if (t === 'F' && e === 'F' && c === 'F') {
        res = "Progresa";
      } else if ((t === 'D' && e === 'D') || (t === 'F' && e === 'D' && c === 'D' && cc === 'F') || (t === 'D' && e === 'F' && c === 'D' && cc === 'F' && s === 'D') || (t === 'F' && e === 'F' && c === 'D' && cc === 'F' && s === 'D')) {
        res = "Regresiona";
      }

      return { ...actualizado, resultado: res };
    });
  };

  // PASO 3: Guardar y enviar (POST) manteniendo el progreso
  const handleGuardarYEnviar = async () => {
    setGuardando(true);

    try {
      await fetch(API_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...evaluacionActual,
          [`dictamen_${rolSeleccionado.toLowerCase().replace(' ', '_')}`]: evaluacionActual.resultado !== 'Regresiona' ? 'Favorable' : 'Desfavorable'
        })
      });

      setGuardando(false);
      alert('¡Progreso de evaluación guardado y sincronizado correctamente en Google Sheets!');
    } catch (error) {
      console.error('Error al enviar POST:', error);
      alert('Hubo un error al guardar los cambios.');
      setGuardando(false);
    }
  };

  return (
    <div className="clasificacion-container">
      <div className="clasificacion-wrapper">
        
        {/* ================= PASO 1: BUSCADOR PREDICTIVO (ESTILO DROPDOWN) ================= */}
        {paso === 1 && (
        <div className="interno-config-card" style={{ maxWidth: '550px', margin: '40px auto', textAlign: 'center', position: 'relative', overflow: 'visible' }}>
            <h2 className="clasificacion-titulo-seccion">Sistema de Ejecución Penal</h2>
            <p className="clasificacion-subtitulo-seccion">Busque por ID, Nombre o Apellido del interno:</p>
            
            {/* Contenedor relativo para el input y las sugerencias */}
            <div style={{ position: 'relative', marginTop: '20px', zIndex: 999 }}>
            <input 
                type="text" 
                placeholder="Escriba para buscar (Ej. INT-001 o Juan)..." 
                value={busquedaInput} 
                onChange={handleBuscarChange}
                style={{ 
                width: '100%', 
                padding: '12px', 
                borderRadius: '8px', 
                border: '1px solid #334155', 
                backgroundColor: '#020617', 
                color: '#fff', 
                fontSize: '1rem', 
                boxSizing: 'border-box',
                outline: 'none'
                }}
            />

            {/* Menú desplegable flotante con z-index alto */}
            {mostrarSugerencias && listaInternosGeneral.length > 0 && (
                <ul style={{ 
                position: 'absolute', 
                top: 'calc(100% + 4px)', 
                left: 0, 
                right: 0, 
                background: '#0f172a', 
                border: '1px solid #38bdf8', 
                borderRadius: '8px', 
                listStyle: 'none', 
                padding: 0, 
                margin: 0, 
                zIndex: 9999, 
                maxHeight: '220px', 
                overflowY: 'auto', 
                textAlign: 'left',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)'
                }}>
                {listaInternosGeneral.map((item, idx) => (
                    <li 
                    key={idx}
                    onClick={() => seleccionarInternoDropdown(item)}
                    style={{ 
                        padding: '12px 15px', 
                        borderBottom: '1px solid #1e293b', 
                        cursor: 'pointer', 
                        color: '#e2e8f0',
                        fontSize: '0.95rem',
                        transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.background = '#1e293b'}
                    onMouseLeave={(e) => e.target.style.background = 'transparent'}
                    >
                    <strong>{item.id_interno}</strong> - {item.nombres} {item.apellidos} 
                    <span style={{ color: '#38bdf8', fontSize: '0.8rem', float: 'right' }}>[{item.etapa}]</span>
                    </li>
                ))}
                </ul>
            )}
            </div>

            {cargando && <p style={{ color: '#38bdf8', marginTop: '15px' }}>Cargando expediente y precargando información...</p>}
        </div>
        )}

        {/* ================= PASO 2: SELECCIÓN DE ROL PROFESIONAL ================= */}
        {paso === 2 && datosInterno && (
          <div className="interno-config-card" style={{ maxWidth: '600px', margin: '40px auto', textAlign: 'center' }}>
            <h2 className="clasificacion-titulo-seccion">Ficha Precargada del Interno</h2>
            <div style={{ background: '#0f172a', padding: '15px', borderRadius: '8px', border: '1px solid #334155', margin: '15px 0', textAlign: 'left' }}>
              <p style={{ margin: '5px 0' }}><strong>ID:</strong> {datosInterno.id_interno}</p>
              <p style={{ margin: '5px 0' }}><strong>Apellidos y Nombres:</strong> {datosInterno.apellidos}, {datosInterno.nombres}</p>
              <p style={{ margin: '5px 0' }}><strong>Fecha de Ingreso:</strong> {datosInterno.fecha_ingreso}</p>
              <p style={{ margin: '5px 0' }}><strong>Régimen:</strong> {datosInterno.regimen_ingreso}</p>
              <p style={{ margin: '5px 0' }}><strong>Etapa Actual:</strong> <span style={{ color: '#38bdf8' }}>{datosInterno.etapa}</span></p>
            </div>

            <p className="clasificacion-subtitulo-seccion" style={{ marginTop: '20px' }}>Seleccione su rol profesional para iniciar la evaluación:</p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
              <button onClick={() => handleSeleccionarRol('Psicologo')} style={{ padding: '15px', borderRadius: '8px', background: '#1e293b', border: '1px solid #334155', color: '#fff', cursor: 'pointer' }}>
                <div style={{ fontSize: '1.5rem' }}>🧠</div> Psicólogo
              </button>
              <button onClick={() => handleSeleccionarRol('Asistente Social')} style={{ padding: '15px', borderRadius: '8px', background: '#1e293b', border: '1px solid #334155', color: '#fff', cursor: 'pointer' }}>
                <div style={{ fontSize: '1.5rem' }}>🤝</div> Asistente Social
              </button>
              <button onClick={() => handleSeleccionarRol('Abogado')} style={{ padding: '15px', borderRadius: '8px', background: '#1e293b', border: '1px solid #334155', color: '#fff', cursor: 'pointer' }}>
                <div style={{ fontSize: '1.5rem' }}>⚖️</div> Abogado
              </button>
            </div>

            <button onClick={() => { setPaso(1); setBusquedaInput(''); }} style={{ marginTop: '20px', background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', textDecoration: 'underline' }}>
              ← Cambiar de interno
            </button>
          </div>
        )}

        {/* ================= PASO 3: PANEL DE EVALUACIÓN INTERACTIVO Y PROGRESO ================= */}
        {paso === 3 && datosInterno && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 className="clasificacion-titulo-seccion" style={{ margin: 0 }}>Evaluación: {datosInterno.apellidos}, {datosInterno.nombres}</h2>
                <span style={{ color: '#38bdf8', fontSize: '0.85rem' }}>Agente Activo: <strong>{rolSeleccionado}</strong></span>
              </div>
              <button onClick={() => setPaso(2)} style={{ padding: '6px 12px', background: '#1e293b', border: '1px solid #334155', color: '#cbd5e1', borderRadius: '6px', cursor: 'pointer' }}>
                Cambiar Rol
              </button>
            </div>

            <div className="config-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '15px', marginTop: '15px' }}>
              {/* Rubro Trabajo */}
              <div onClick={() => toggleRubro('rubro_trabajo')} style={{ padding: '15px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', cursor: 'pointer', textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Trabajo</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: evaluacionActual.rubro_trabajo === 'F' ? '#10b981' : '#f43f5e' }}>[ {evaluacionActual.rubro_trabajo} ]</span>
              </div>
              {/* Rubro Educacion */}
              <div onClick={() => toggleRubro('rubro_educacion')} style={{ padding: '15px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', cursor: 'pointer', textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Educación</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: evaluacionActual.rubro_educacion === 'F' ? '#10b981' : '#f43f5e' }}>[ {evaluacionActual.rubro_educacion} ]</span>
              </div>
              {/* Rubro CEBA */}
              <div onClick={() => toggleRubro('rubro_ceba')} style={{ padding: '15px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', cursor: 'pointer', textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>CEBA</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: evaluacionActual.rubro_ceba === 'F' ? '#10b981' : '#f43f5e' }}>[ {evaluacionActual.rubro_ceba} ]</span>
              </div>
              {/* Rubro Centro Conducta */}
              <div onClick={() => toggleRubro('rubro_centro_conducta')} style={{ padding: '15px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', cursor: 'pointer', textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Centro Conducta</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: evaluacionActual.rubro_centro_conducta === 'F' ? '#10b981' : '#f43f5e' }}>[ {evaluacionActual.rubro_centro_conducta} ]</span>
              </div>
              {/* Rubro Seguridad */}
              <div onClick={() => toggleRubro('rubro_seguridad')} style={{ padding: '15px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', cursor: 'pointer', textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Seguridad</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: evaluacionActual.rubro_seguridad === 'F' ? '#10b981' : '#f43f5e' }}>[ {evaluacionActual.rubro_seguridad} ]</span>
              </div>
            </div>

            <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#020617', borderRadius: '8px', border: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Resultado del Árbol de Decisión:</span><br/>
                <strong style={{ fontSize: '1.1rem', color: '#38bdf8' }}>{evaluacionActual.resultado.toUpperCase()}</strong>
              </div>

              <button 
                onClick={handleGuardarYEnviar}
                disabled={guardando}
                style={{ padding: '12px 24px', backgroundColor: '#10b981', color: '#020617', fontWeight: 'bold', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
              >
                {guardando ? 'Guardando...' : 'Guardar Progreso (POST)'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Clasificacion;