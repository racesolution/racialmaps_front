import React from 'react';
import './Historia.css';

const registrosHistoricos = [
  {
    id: 1,
    fecha: "Aprox. Siglo XV - X a.C.",
    titulo: "Genealogías y Distinción de Linajes en el Antiguo Testamento",
    fuente: "Biblia (Génesis 10 - La Tabla de las Naciones)",
    texto: "«Estas son las generaciones de los hijos de Noé: Sem, Cam y Jafé, a quienes nacieron hijos después del diluvio... De estos fueron fragmentadas las islas de las gentes en sus tierras, cada cual según su lengua, conforme a sus familias en sus naciones.» Este texto representa una de las primeras sistematizaciones literarias para clasificar a los grupos humanos por ascendencia común, clanes y territorios geográficos."
  },
  {
    id: 2,
    fecha: "Aprox. Siglo VI a.C.",
    titulo: "La Identidad Persa y los Pueblos Tributarios",
    fuente: "Inscripción de Behistún (Darío I)",
    texto: "«Dice Darío el rey: Estos son los países que llegaron a mí... por la gracia de Ahuramazda fueron mis súbditos, me pagaron tributo, lo que les fue dicho por mí de noche y de día, eso hicieron.» En los Imperios Antiguos se formalizó la distinción administrativa entre pueblos gobernados y gobernantes basándose en la procedencia étnica y regional."
  },
  {
    id: 3,
    fecha: "Siglo IV a.C.",
    titulo: "La Clasificación Helénica: Helenos vs. Bárbaros",
    fuente: "Aristóteles ('Política')",
    texto: "«Pues los pueblos de lugares fríos y los de Europa están llenos de valor, pero carecen de inteligencia y de arte... por el contrario, los pueblos de Asia son inteligentes y hábiles de espíritu, pero carecen de valor, por lo cual permanecen inermes y en esclavitud; pero el linaje griego, así como ocupa el espacio intermedio, así también abunda en ambas cualidades.»"
  },
  {
    id: 4,
    fecha: "Siglo XVI d.C.",
    titulo: "El Debate sobre la Condición Humana en América",
    fuente: "Crónicas de Indias y Leyes Coloniales",
    texto: "«Con estos bárbaros tan inhumanos, tan ajenos a la vida civil y a las buenas costumbres, ¿qué duda puede haber de que tan justa guerra hayan hecho los españoles a gente tan depravada...?» Las disputas teológicas y jurídicas (como la Junta de Valladolid) marcaron un punto de inflexión histórico donde los conceptos de linaje y naturalza humana se vincularon formalmente al dominio colonial."
  },
  {
    id: 5,
    fecha: "Siglo XVIII - XIX d.C.",
    titulo: "La Sistematización Cientificista de las Razas",
    fuente: "Johann Friedrich Blumenbach ('De generis humani varietate nativa')",
    texto: "«Dividí toda esta diversidad de la humanidad en cinco principales variedades... la caucásica, la mongólica, la etiópica, la americana y la malaya.» Es en este periodo moderno cuando la noción tradicional de linaje bíblico y cultural se transforma en una taxonomía biológica aplicada a escala global."
  }
];

const Historia = () => {
  return (
    <div className="historia-container">
      <div className="historia-wrapper">
        <h2 className="historia-titulo-seccion">Evolución Histórica del Concepto</h2>
        <p className="historia-subtitulo-seccion">
          Recorrido cronológico desde las primeras fuentes documentales y sagradas hasta la formalización moderna de los linajes humanos.
        </p>

        <div className="timeline-line"></div>

        <div className="timeline-items">
          {registrosHistoricos.map((item) => (
            <div key={item.id} className="timeline-item">
              <div className="timeline-fecha-col">
                <span className="timeline-fecha-texto">{item.fecha}</span>
              </div>
              <div className="timeline-node"></div>
              <div className="timeline-content-col">
                <div className="timeline-card-header">
                  <h3 className="timeline-card-title">{item.titulo}</h3>
                  <span className="timeline-card-fuente">{item.fuente}</span>
                </div>
                <p className="timeline-card-text">{item.texto}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Historia;