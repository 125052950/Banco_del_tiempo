import { Redirect } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import AdminGenerarReporteScreen from '../screens/AdminGenerarReporteScreen';

export default function adminGenerarReporte() {
  const { usuario } = useSesion();
  // Solo el administrador puede abrir esta pantalla
  if (!usuario || usuario.id_rol !== 1) return <Redirect href="/admin-login" />;
  return <AdminGenerarReporteScreen />;
}
