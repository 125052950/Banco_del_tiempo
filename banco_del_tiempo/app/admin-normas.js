import { Redirect } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import AdminNormasEstatusScreen from '../screens/AdminNormasEstatusScreen';

export default function adminNormas() {
  const { usuario } = useSesion();
  // Solo el administrador puede abrir esta pantalla
  if (!usuario || usuario.id_rol !== 1) return <Redirect href="/admin-login" />;
  return <AdminNormasEstatusScreen />;
}
