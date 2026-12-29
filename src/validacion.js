// Validación del formulario en el navegador. El servidor vuelve a validar
// (server/src/contact.js), porque lo que llega del navegador no es confiable.
const REGLAS = {
  nombre: (v) => (v.length < 3 ? 'Escribe al menos 3 caracteres' : ''),
  correo: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Escribe un correo válido'),
  telefono: (v) => (/^\d{10}$/.test(v) ? '' : 'Debe tener 10 dígitos'),
  mensaje: (v) => (v.length < 10 ? 'Escribe al menos 10 caracteres' : ''),
};

export function validarCampo(campo, valor) {
  return REGLAS[campo](valor.trim());
}

// Devuelve solo los campos con error: {} significa que todo está bien.
export function validarFormulario(datos) {
  const errores = {};
  for (const campo of Object.keys(REGLAS)) {
    const error = validarCampo(campo, datos[campo]);
    if (error) errores[campo] = error;
  }
  return errores;
}
