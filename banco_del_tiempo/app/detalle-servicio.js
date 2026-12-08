import { Redirect } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import DetalleServicioScreen from '../screens/DetalleServicioScreen';

export default function detalleServicio() {
  const { usuario } = useSesion();
  // Sin sesión se regresa al login
  if (!usuario) return <Redirect href="/login" />;
  return <DetalleServicioScreen />;
}
