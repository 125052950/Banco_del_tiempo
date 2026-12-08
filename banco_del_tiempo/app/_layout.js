import { useEffect } from 'react';
import { Stack, usePathname } from 'expo-router';
import { SesionProvider, useSesion } from '../context/SesionContext';

// Revisa la inactividad (RNF-01) cada vez que cambia la ruta
function Navegacion() {
  const pathname = usePathname();
  const { registrarActividad } = useSesion();

  useEffect(() => {
    registrarActividad();
  }, [pathname]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Pantallas sin sesión */}
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="registro" />
      <Stack.Screen name="admin-login" />

      {/* Navegación principal con pestañas (identifica una navegación no primaria) */}
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(admin)" />

      {/* Pantallas del participante que se abren encima de las pestañas */}
      <Stack.Screen name="explorar" />
      <Stack.Screen name="detalle-servicio" />
      <Stack.Screen name="solicitar-clase" />
      <Stack.Screen name="publicar-servicio" />
      <Stack.Screen name="habilidades" />
      <Stack.Screen name="resenas" />

      {/* Pantallas del administrador que se abren encima de las pestañas */}
      <Stack.Screen name="admin-habilidades" />
      <Stack.Screen name="admin-normas" />
      <Stack.Screen name="admin-generar-reporte" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SesionProvider>
      <Navegacion />
    </SesionProvider>
  );
}
