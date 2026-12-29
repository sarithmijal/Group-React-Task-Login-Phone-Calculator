import { useEffect, useState } from 'react';
import { api } from '../api';

const PAGINAS = [
  { vista: 'sum', titulo: 'Suma', detalle: 'Suma dos números' },
  { vista: 'calculator', titulo: 'Calculadora', detalle: 'Operaciones básicas' },
  { vista: 'pokemon', titulo: 'Pokédex', detalle: 'Datos de una API externa' },
  { vista: 'form', titulo: 'Formulario', detalle: 'Contacto con validación' },
];

const TEXTO_ESTADO = {
  consultando: 'Consultando…',
  activa: 'Activa',
  caida: 'Sin conexión',
};

export default function Dashboard({ username, actividad, onNavegar, onSalir }) {
  const [estadoApi, setEstadoApi] = useState('consultando');

  // Al abrir el dashboard se pregunta a la API si está funcionando.
  useEffect(() => {
    let vigente = true;
    api
      .health()
      .then(() => vigente && setEstadoApi('activa'))
      .catch(() => vigente && setEstadoApi('caida'));
    return () => {
      vigente = false;
    };
  }, []);

  const contar = (tipo) => actividad.filter((a) => a.tipo === tipo).length;
  const operaciones = actividad.filter((a) => a.tipo === 'Suma' || a.tipo === 'Calculadora');
  const ultimoResultado = operaciones[0]?.resultado ?? '—';

  return (
    <div className="columna">
      <h2>Dashboard</h2>
      <p className="saludo">Hola, {username}</p>

      <div className="indicadores">
        <div className="indicador">
          <span>Operaciones</span>
          <strong>{operaciones.length}</strong>
        </div>
        <div className="indicador">
          <span>Último resultado</span>
          <strong>{ultimoResultado}</strong>
        </div>
        <div className="indicador">
          <span>Pokémon vistos</span>
          <strong>{contar('Pokédex')}</strong>
        </div>
        <div className="indicador">
          <span>Mensajes enviados</span>
          <strong>{contar('Formulario')}</strong>
        </div>
      </div>

      <nav className="accesos" aria-label="Páginas">
        {PAGINAS.map((p) => (
          <button key={p.vista} onClick={() => onNavegar(p.vista)}>
            <strong>{p.titulo}</strong>
            <small>{p.detalle}</small>
          </button>
        ))}
      </nav>

      <section className="actividad">
        <h3>Actividad reciente</h3>
        {actividad.length === 0 ? (
          <p>Todavía no hay actividad en esta sesión.</p>
        ) : (
          <ul>
            {actividad.slice(0, 5).map((a) => (
              <li key={a.id}>
                <span>{a.tipo}</span>
                <span>{a.detalle}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className={`estado-api ${estadoApi}`}>API del proyecto: {TEXTO_ESTADO[estadoApi]}</p>

      <button className="btn-secundario" onClick={onSalir}>
        Salir
      </button>
    </div>
  );
}
