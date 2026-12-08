import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  Pressable,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomInput from '../components/CustomInput';
import PrimaryButton from '../components/PrimaryButton';
import { iniciarSesion } from '../services/usuarioService';
import { router } from 'expo-router';
import { useSesion } from '../context/SesionContext';

export default function AdminLoginScreen() {
  const { entrar } = useSesion();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mensaje, setMensaje] = useState('');

  const handleLogin = async () => {
    try {
      const usuario = await iniciarSesion(correo, contrasena);
      if (usuario.id_rol !== 1) {
        setMensaje('Esta cuenta no tiene permisos de administrador.');
        return;
      }
      entrar(usuario);
      router.replace('/dashboard');
    } catch (error) {
      setMensaje(error.message);
    }
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.cardContainer}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={34} color="#4338CA" />
            </View>
          </View>

          <Text style={styles.welcomeTitle}>¡Bienvenid@ de nuevo!</Text>
          <Text style={styles.welcomeSubtitle}>
            Ingrese sus credenciales de administración para continuar
          </Text>

          <View style={styles.formContainer}>
            <CustomInput label="CORREO" placeholder="" value={correo} onChangeText={setCorreo} />
            <CustomInput
              label="CONTRASEÑA"
              placeholder=""
              value={contrasena}
              onChangeText={setContrasena}
              secureTextEntry={true}
              rightActionText="¿Olvidaste tu contraseña?"
              onRightActionPress={() => setMensaje('Para restablecer tu contraseña contacta al administrador de la app.')}
            />
            <PrimaryButton
              title="Ingresar"
              icon="arrow-forward"
              variant="primary"
              style={styles.loginBtn}
              onPress={handleLogin}
            />

            {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}

            <Pressable style={styles.backLink} onPress={() => router.dismissTo('/login')}>
              <Text style={styles.backLinkText}>Atrás</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
    justifyContent: 'center',
  },
  cardContainer: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingVertical: 32,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarWrapper: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIcon: {
    fontSize: 34,
  },
  welcomeTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  formContainer: {
    width: '100%',
  },
  loginBtn: {
    marginTop: 18,
    paddingVertical: 13,
    backgroundColor: '#4338CA',
  },
  mensaje: {
    marginTop: 12,
    fontSize: 12,
    color: '#DC2626',
    textAlign: 'center',
  },
  backLink: {
    marginTop: 14,
    alignItems: 'center',
  },
  backLinkText: {
    fontSize: 12,
    color: '#4338CA',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
