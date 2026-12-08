import { createContext, useContext, useState } from 'react';

// Guarda el usuario que inició sesión para que todas las pantallas lo puedan leer
const SesionContext = createContext(null);

const INACTIVIDAD_MAXIMA = 15 * 60 * 1000; // RNF-01: 15 minutos sin actividad

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [ultimaActividad, setUltimaActividad] = useState(Date.now());

  const entrar = (datos) => {
    setUsuario(datos);
    setUltimaActividad(Date.now());
  };

  const cerrarSesion = () => {
    setUsuario(null);
  };

  // Se llama cada vez que cambia la pantalla: si pasaron 15 minutos se cierra la sesión
  const registrarActividad = () => {
    if (usuario && Date.now() - ultimaActividad > INACTIVIDAD_MAXIMA) {
      cerrarSesion();
      return false;
    }
    setUltimaActividad(Date.now());
    return true;
  };

  return (
    <SesionContext.Provider value={{ usuario, entrar, cerrarSesion, registrarActividad }}>
      {children}
    </SesionContext.Provider>
  );
}

export const useSesion = () => useContext(SesionContext);
