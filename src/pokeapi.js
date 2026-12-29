// Cliente de la API externa PokéAPI (https://pokeapi.co). Es pública y no pide clave.
const BASE_URL = 'https://pokeapi.co/api/v2';

export async function buscarPokemon(nombreONumero) {
  const id = encodeURIComponent(nombreONumero.trim().toLowerCase());

  let res;
  try {
    res = await fetch(`${BASE_URL}/pokemon/${id}`);
  } catch {
    throw new Error('No se pudo conectar con PokéAPI. Revisa tu conexión a internet.');
  }
  if (res.status === 404) throw new Error('No existe un Pokémon con ese nombre o número');
  if (!res.ok) throw new Error(`PokéAPI respondió con el error ${res.status}`);

  // La respuesta trae muchos datos: nos quedamos solo con los que se muestran.
  const data = await res.json();
  return {
    id: data.id,
    nombre: data.name,
    imagen: data.sprites.front_default,
    tipos: data.types.map((t) => t.type.name),
    alturaM: data.height / 10, // viene en decímetros
    pesoKg: data.weight / 10, // viene en hectogramos
    estadisticas: data.stats.map((s) => ({ nombre: s.stat.name, valor: s.base_stat })),
  };
}
