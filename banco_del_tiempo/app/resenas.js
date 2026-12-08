import { Redirect } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import ResenasFeedbackScreen from '../screens/ResenasFeedbackScreen';

export default function resenas() {
  const { usuario } = useSesion();
  // Sin sesión se regresa al login
  if (!usuario) return <Redirect href="/login" />;
  return <ResenasFeedbackScreen />;
}
