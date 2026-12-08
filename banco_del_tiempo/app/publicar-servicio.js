import { Redirect } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import PublicarServicioScreen from '../screens/PublicarServicioScreen';

export default function publicarServicio() {
  const { usuario } = useSesion();
  // Sin sesión se regresa al login
  if (!usuario) return <Redirect href="/login" />;
  return <PublicarServicioScreen />;
}
