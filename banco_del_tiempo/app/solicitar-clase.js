import { Redirect } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import SolicitarClaseScreen from '../screens/SolicitarClaseScreen';

export default function solicitarClase() {
  const { usuario } = useSesion();
  // Sin sesión se regresa al login
  if (!usuario) return <Redirect href="/login" />;
  return <SolicitarClaseScreen />;
}
