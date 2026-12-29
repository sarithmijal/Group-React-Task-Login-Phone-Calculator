import { useState } from 'react';
import './App.css';
import { api } from './api';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Sum from './components/Sum';
import Calculator from './components/Calculator';
import Pokemon from './components/Pokemon';
import ContactForm from './components/ContactForm';

export default function App() {
  // Navegación simulada: 'login' | 'dashboard' | 'sum' | 'calculator' | 'pokemon' | 'form'
  const [vista, setVista] = useState('login');
  // Sesión devuelta por la API al hacer login
  const [sesion, setSesion] = useState(null); // { token, username }
  // Lo que se hizo en esta sesión, lo más reciente primero. Lo muestra el dashboard.
  const [actividad, setActividad] = useState([]); // [{ id, tipo, detalle, resultado? }]

  const registrarActividad = (nueva) => {
    setActividad((prev) => [{ id: prev.length + 1, ...nueva }, ...prev]);
  };

  const handleLogin = (token, username) => {
    setSesion({ token, username });
    setVista('dashboard');
  };

  const cerrarSesion = () => {
    setSesion(null);
    setActividad([]);
    setVista('login');
  };

  const handleSalir = async () => {
    try {
      await api.logout(sesion.token);
    } catch {
      // Aunque falle la API, cerramos la sesión en el front.
    }
    cerrarSesion();
  };

  const volverAlDashboard = () => setVista('dashboard');

  return (
    <div className="contenedor">
      <div className={vista === 'dashboard' ? 'tarjeta ancha' : 'tarjeta'}>
        {vista === 'login' && <Login onLogin={handleLogin} />}

        {vista === 'dashboard' && sesion && (
          <Dashboard
            username={sesion.username}
            actividad={actividad}
            onNavegar={setVista}
            onSalir={handleSalir}
          />
        )}

        {vista === 'sum' && sesion && (
          <Sum
            token={sesion.token}
            onActividad={registrarActividad}
            onVolver={volverAlDashboard}
            onSesionExpirada={cerrarSesion}
          />
        )}

        {vista === 'calculator' && sesion && (
          <Calculator
            token={sesion.token}
            onActividad={registrarActividad}
            onVolver={volverAlDashboard}
            onSesionExpirada={cerrarSesion}
          />
        )}

        {vista === 'pokemon' && sesion && (
          <Pokemon onActividad={registrarActividad} onVolver={volverAlDashboard} />
        )}

        {vista === 'form' && sesion && (
          <ContactForm
            token={sesion.token}
            onActividad={registrarActividad}
            onVolver={volverAlDashboard}
            onSesionExpirada={cerrarSesion}
          />
        )}
      </div>
    </div>
  );
}
