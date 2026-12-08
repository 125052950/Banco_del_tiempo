import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import { useSesion } from '../../context/SesionContext';

// Ícono de cada pestaña con Ionicons: relleno si está activa, de contorno si no
const icono = (nombre) => ({ focused, color, size }) => (
  <Ionicons name={focused ? nombre : `${nombre}-outline`} size={size} color={color} />
);

export default function adminLayout() {
  const { usuario } = useSesion();

  // Las pantallas de administración solo son para el rol de administrador
  if (!usuario) return <Redirect href="/admin-login" />;
  if (usuario.id_rol !== 1) return <Redirect href="/inicio" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#312E81',
        tabBarInactiveTintColor: '#6B7280',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: 'Inicio', tabBarIcon: icono('business') }} />
      <Tabs.Screen name="usuarios" options={{ title: 'Usuarios', tabBarIcon: icono('people') }} />
      <Tabs.Screen name="categorias" options={{ title: 'Categorías', tabBarIcon: icono('folder') }} />
      <Tabs.Screen name="graficas" options={{ title: 'Gráficas', tabBarIcon: icono('bar-chart') }} />
      <Tabs.Screen name="reportes" options={{ title: 'Reportes', tabBarIcon: icono('document-text') }} />
    </Tabs>
  );
}
