import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  Pressable,
  ScrollView,
} from 'react-native';
import CustomInput from '../components/CustomInput';
import PrimaryButton from '../components/PrimaryButton';
import { registrarUsuario } from '../services/usuarioService';
import { router } from 'expo-router';

export default function RegistroScreen() {
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [repetir, setRepetir] = useState('');
  const [mensaje, setMensaje] = useState('');

  const handleRegistro = async () => {
    setMensaje('Registrando...');
    try {
      const respuesta = await registrarUsuario(nombre, telefono, correo, contrasena, repetir);
      setMensaje(respuesta);
      setContrasena('');
      setRepetir('');
    } catch (error) {
      setMensaje(error.message);
    }
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.cardContainer}>
          <Text style={styles.title}>Registro</Text>

          <View style={styles.formContainer}>
            <CustomInput label="NOMBRE" placeholder="" value={nombre} onChangeText={setNombre} />
            <CustomInput label="TELÉFONO" placeholder="" value={telefono} onChangeText={setTelefono} />
            <CustomInput label="CORREO" placeholder="" value={correo} onChangeText={setCorreo} />
            <CustomInput label="CONTRASEÑA" placeholder="" value={contrasena} onChangeText={setContrasena} secureTextEntry={true} />
            <CustomInput label="REPETIR CONTRASEÑA" placeholder="" value={repetir} onChangeText={setRepetir} secureTextEntry={true} />

            <PrimaryButton
              title="Registrarme"
              icon="arrow-forward"
              variant="primary"
              style={styles.registerBtn}
              onPress={handleRegistro}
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
    paddingVertical: 28,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 16,
  },
  formContainer: {
    width: '100%',
  },
  registerBtn: {
    marginTop: 20,
    paddingVertical: 13,
    backgroundColor: '#4338CA',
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
  mensaje: {
    marginTop: 12,
    fontSize: 12,
    color: '#DC2626',
    textAlign: 'center',
  },
});
