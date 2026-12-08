import { Redirect } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import ExplorarCursosScreen from '../screens/ExplorarCursosScreen';

export default function explorar() {
  const { usuario } = useSesion();
  // Sin sesión se regresa al login
  if (!usuario) return <Redirect href="/login" />;
  return <ExplorarCursosScreen />;
}
