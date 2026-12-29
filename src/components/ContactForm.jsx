import { useState } from 'react';
import { api } from '../api';
import { validarCampo, validarFormulario } from '../validacion';

const VACIO = { nombre: '', correo: '', telefono: '', mensaje: '' };

const CAMPOS = [
  { nombre: 'nombre', etiqueta: 'Nombre', type: 'text', autoComplete: 'name' },
  { nombre: 'correo', etiqueta: 'Correo', type: 'email', autoComplete: 'email' },
  { nombre: 'telefono', etiqueta: 'Teléfono', type: 'tel', autoComplete: 'tel' },
  { nombre: 'mensaje', etiqueta: 'Mensaje', multilinea: true },
];

export default function ContactForm({ token, onActividad, onVolver, onSesionExpirada }) {
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [errorEnvio, setErrorEnvio] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDatos((prev) => ({ ...prev, [name]: value }));
    setConfirmacion('');
    // Si el campo ya tenía un error, se revisa de nuevo mientras se corrige.
    if (errores[name]) {
      setErrores((prev) => ({ ...prev, [name]: validarCampo(name, value) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorEnvio('');
    setConfirmacion('');

    const encontrados = validarFormulario(datos);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    try {
      const { contacto } = await api.contact(token, datos);
      setConfirmacion(`Gracias, ${contacto.nombre}. Tu mensaje fue enviado.`);
      onActividad({ tipo: 'Formulario', detalle: contacto.correo });
      setDatos(VACIO);
    } catch (err) {
      if (err.message.startsWith('No autorizado')) return onSesionExpirada();
      setErrorEnvio(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="columna">
      <h2>Formulario de contacto</h2>
      {/* noValidate: se usan nuestros mensajes en lugar de los del navegador */}
      <form className="columna" onSubmit={handleSubmit} noValidate>
        {CAMPOS.map(({ nombre, etiqueta, multilinea, ...props }) => {
          const Campo = multilinea ? 'textarea' : 'input';
          const error = errores[nombre];
          return (
            <div className="campo" key={nombre}>
              <label htmlFor={nombre}>{etiqueta}</label>
              <Campo
                {...props}
                id={nombre}
                name={nombre}
                value={datos[nombre]}
                onChange={handleChange}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${nombre}-error` : undefined}
              />
              {error && (
                <span className="error-campo" id={`${nombre}-error`}>
                  {error}
                </span>
              )}
            </div>
          );
        })}
        <button type="submit" disabled={enviando}>
          {enviando ? 'Enviando…' : 'Enviar'}
        </button>
      </form>

      {errorEnvio && <div className="mensaje-error">{errorEnvio}</div>}
      {confirmacion && (
        <div className="mensaje-ok" role="status">
          {confirmacion}
        </div>
      )}
      <button className="btn-secundario" onClick={onVolver}>
        Volver
      </button>
    </div>
  );
}
