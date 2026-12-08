import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import { useSesion } from '../../context/SesionContext';

// Ícono de cada pestaña con Ionicons: relleno si está activa, de contorno si no
const icono = (nombre) => ({ focused, color, size }) => (
  <Ionicons name={focused ? nombre : `${nombre}-outline`} size={size} color={color} />
);

export default function tabsLayout() {
  const { usuario } = useSesion();

  // Sin sesión solo se ve el login
  if (!usuario) return <Redirect href="/login" />;
  // El administrador tiene sus propias pestañas
  if (usuario.id_rol === 1) return <Redirect href="/dashboard" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#312E81',
        tabBarInactiveTintColor: '#6B7280',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="inicio" options={{ title: 'Inicio', tabBarIcon: icono('home') }} />
      <Tabs.Screen name="favoritos" options={{ title: 'Favoritos', tabBarIcon: icono('heart') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: icono('person') }} />
      <Tabs.Screen name="configuracion" options={{ title: 'Ajustes', tabBarIcon: icono('settings') }} />
    </Tabs>
  );
}
