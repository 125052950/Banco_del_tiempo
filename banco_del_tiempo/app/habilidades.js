import { Redirect } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import HabilidadesScreen from '../screens/HabilidadesScreen';

export default function habilidades() {
  const { usuario } = useSesion();
  // Sin sesión se regresa al login
  if (!usuario) return <Redirect href="/login" />;
  return <HabilidadesScreen />;
}
