import { Redirect } from 'expo-router';
import { useSesion } from '../context/SesionContext';

// Ruta inicial: manda a cada quien a su pantalla según su sesión y su rol
export default function index() {
  const { usuario } = useSesion();
  if (!usuario) return <Redirect href="/login" />;
  return <Redirect href={usuario.id_rol === 1 ? '/dashboard' : '/inicio'} />;
}
