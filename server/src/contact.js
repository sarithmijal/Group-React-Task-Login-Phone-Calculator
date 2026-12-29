// Validación y almacenamiento de los mensajes del formulario de contacto.
// Se guardan en memoria: se borran al reiniciar el servidor.
const contactos = [];

const REGLAS = {
  nombre: (v) => v.length >= 3 && v.length <= 80,
  correo: (v) => v.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  telefono: (v) => /^\d{10}$/.test(v),
  mensaje: (v) => v.length >= 10 && v.length <= 1000,
};

export class ContactError extends Error {}

export function guardarContacto(datos) {
  const limpio = {};
  for (const [campo, esValido] of Object.entries(REGLAS)) {
    const valor = typeof datos?.[campo] === 'string' ? datos[campo].trim() : '';
    if (!esValido(valor)) throw new ContactError(`El campo ${campo} no es válido`);
    limpio[campo] = valor;
  }
  const contacto = { id: contactos.length + 1, ...limpio };
  contactos.push(contacto);
  return contacto;
}
