import { useState } from 'react';
import { buscarPokemon } from '../pokeapi';

const NOMBRES_STATS = {
  hp: 'Vida',
  attack: 'Ataque',
  defense: 'Defensa',
  'special-attack': 'At. especial',
  'special-defense': 'Def. especial',
  speed: 'Velocidad',
};

const MAXIMO_STAT = 255; // valor máximo de una estadística base

export default function Pokemon({ onActividad, onVolver }) {
  const [busqueda, setBusqueda] = useState('');
  const [pokemon, setPokemon] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPokemon(null);
    if (!busqueda.trim()) {
      setError('Escribe un nombre o un número');
      return;
    }
    setError('');
    setCargando(true);
    try {
      const datos = await buscarPokemon(busqueda);
      setPokemon(datos);
      onActividad({ tipo: 'Pokédex', detalle: `${datos.nombre} (#${datos.id})` });
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="columna">
      <h2>Pokédex</h2>
      <form className="columna" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nombre o número (ej. pikachu)"
          aria-label="Nombre o número del Pokémon"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <button type="submit" disabled={cargando}>
          {cargando ? 'Buscando…' : 'Buscar'}
        </button>
      </form>

      {error && <div className="mensaje-error">{error}</div>}

      {pokemon && (
        <article className="pokemon">
          {pokemon.imagen && (
            <img src={pokemon.imagen} alt={pokemon.nombre} width="120" height="120" />
          )}
          <h3>
            {pokemon.nombre} <small>#{pokemon.id}</small>
          </h3>
          <p>
            {pokemon.tipos.join(' / ')} · {pokemon.alturaM} m · {pokemon.pesoKg} kg
          </p>
          <ul>
            {pokemon.estadisticas.map((s) => (
              <li key={s.nombre}>
                <span>{NOMBRES_STATS[s.nombre] ?? s.nombre}</span>
                <progress value={s.valor} max={MAXIMO_STAT} />
                <span>{s.valor}</span>
              </li>
            ))}
          </ul>
        </article>
      )}

      <p className="nota">Datos de PokéAPI (pokeapi.co)</p>
      <button className="btn-secundario" onClick={onVolver}>
        Volver
      </button>
    </div>
  );
}
