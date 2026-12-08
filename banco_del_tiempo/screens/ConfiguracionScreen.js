import React, { useCallback, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Switch,
  Pressable,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HeaderBar from '../components/HeaderBar';
import CustomInput from '../components/CustomInput';
import PrimaryButton from '../components/PrimaryButton';
import ConfirmarModal from '../components/ConfirmarModal';
import { obtenerUsuario, actualizarDatos, cambiarContrasena, darDeBaja } from '../services/usuarioService';
import { listarNormas } from '../services/adminService';
import { router, useFocusEffect } from 'expo-router';
import { useSesion } from '../context/SesionContext';

export default function ConfiguracionScreen() {
  const { usuario, cerrarSesion } = useSesion();
  const [darkMode, setDarkMode] = useState(false);
  const [serviceRequests, setServiceRequests] = useState(true);
  const [exchangeReminders, setExchangeReminders] = useState(true);
  const [nombre, setNombre] = useState(usuario.nombre);
  const [telefono, setTelefono] = useState(usuario.telefono || '');
  const [correo, setCorreo] = useState(usuario.correo);
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [normas, setNormas] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [mensajeDatos, setMensajeDatos] = useState('');
  const [mensajeContrasena, setMensajeContrasena] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      obtenerUsuario(usuario.id_usuario).then((u) => {
        setNombre(u.nombre);
        setTelefono(u.telefono || '');
        setCorreo(u.correo);
      });
      listarNormas().then(setNormas);
    }, [])
  );

  const handleGuardarDatos = async () => {
    try {
      setMensajeDatos(await actualizarDatos(usuario.id_usuario, nombre, telefono, correo));
    } catch (error) {
      setMensajeDatos(error.message);
    }
  };

  const handleContrasena = async () => {
    try {
      setMensajeContrasena(await cambiarContrasena(usuario.id_usuario, actual, nueva));
      setActual('');
      setNueva('');
    } catch (error) {
      setMensajeContrasena(error.message);
    }
  };

  const salir = () => {
    cerrarSesion();
    router.replace('/login');
  };

  // Se llama desde el modal de confirmación
  const handleBaja = async () => {
    setModalVisible(false);
    try {
      await darDeBaja(usuario.id_usuario);
      salir();
    } catch (error) {
      setMensaje(error.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Configuración"
        showBack={true}
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.userCard}>
          <View style={styles.avatarCircle}>
            <Ionicons name="person" size={18} color="#4338CA" />
          </View>
          <View>
            <Text style={styles.userName}>{nombre}</Text>
            <Text style={styles.userRole}>{correo}</Text>
          </View>
        </View>

        <Text style={styles.sectionHeader}>DATOS DE LA CUENTA</Text>
        <View style={styles.settingsGroup}>
          <CustomInput label="NOMBRE" value={nombre} onChangeText={setNombre} />
          <CustomInput label="TELÉFONO" value={telefono} onChangeText={setTelefono} />
          <CustomInput label="CORREO" value={correo} onChangeText={setCorreo} />
          <PrimaryButton title="Guardar datos" variant="outline" onPress={handleGuardarDatos} />
          {mensajeDatos ? <Text style={styles.mensaje}>{mensajeDatos}</Text> : null}
        </View>

        <Text style={styles.sectionHeader}>CAMBIAR CONTRASEÑA</Text>
        <View style={styles.settingsGroup}>
          <CustomInput label="CONTRASEÑA ACTUAL" value={actual} onChangeText={setActual} secureTextEntry={true} />
          <CustomInput label="NUEVA CONTRASEÑA" value={nueva} onChangeText={setNueva} secureTextEntry={true} />
          <PrimaryButton title="Cambiar contraseña" variant="outline" onPress={handleContrasena} />
          {mensajeContrasena ? <Text style={styles.mensaje}>{mensajeContrasena}</Text> : null}
        </View>

        <Text style={styles.sectionHeader}>APARIENCIA</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <View style={styles.settingTitleRow}>
                <Ionicons name="moon-outline" size={14} color="#4338CA" />
                <Text style={styles.settingTitle}>MODO OSCURO</Text>
              </View>
              <Text style={styles.settingDesc}>
                Ajusta el contraste para lectura nocturna.
              </Text>
              <Text style={styles.settingSubDesc}>
                Optimiza la visualización de las interfaces.
              </Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#D1D5DB', true: '#4338CA' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <Text style={styles.sectionHeader}>NOTIFICACIONES DE INTERCAMBIO</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <View style={styles.settingTitleRow}>
                <Ionicons name="notifications-outline" size={14} color="#4338CA" />
                <Text style={styles.settingTitle}>Solicitudes de servicios</Text>
              </View>
              <Text style={styles.settingDesc}>
                Avisos instantáneos cuando un usuario pida tus servicios.
              </Text>
            </View>
            <Switch
              value={serviceRequests}
              onValueChange={setServiceRequests}
              trackColor={{ false: '#D1D5DB', true: '#4338CA' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <View style={styles.settingTitleRow}>
                <Ionicons name="alarm-outline" size={14} color="#4338CA" />
                <Text style={styles.settingTitle}>Recordatorios de intercambio</Text>
              </View>
              <Text style={styles.settingDesc}>
                Recordatorio para continuar con tu servicio pactado.
              </Text>
            </View>
            <Switch
              value={exchangeReminders}
              onValueChange={setExchangeReminders}
              trackColor={{ false: '#D1D5DB', true: '#4338CA' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <Text style={styles.sectionHeader}>NORMAS DE LA COMUNIDAD</Text>
        <View style={styles.settingsGroup}>
          <FlatList
            data={normas}
            keyExtractor={(n) => n.id_norma.toString()}
            scrollEnabled={false}
            renderItem={({ item: n }) => (
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>{n.titulo}</Text>
                <Text style={styles.settingDesc}>{n.descripcion}</Text>
                <Text style={styles.settingSubDesc}>Actualizada: {n.fecha_actualizacion}</Text>
              </View>
            )}
          />
        </View>

        {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}

        <Pressable style={styles.logoutBtn} onPress={() => setModalVisible(true)}>
          <Ionicons name="warning-outline" size={14} color="#4338CA" />
          <Text style={styles.logoutText}>Dar de baja mi cuenta</Text>
        </Pressable>

        <Pressable style={styles.logoutBtn} onPress={salir}>
          <Ionicons name="log-out-outline" size={14} color="#4338CA" />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </Pressable>
      </ScrollView>

      {/* MODAL DE CONFIRMACIÓN PARA DAR DE BAJA */}
      <ConfirmarModal
        visible={modalVisible}
        titulo="Confirmar baja"
        texto="¿Seguro que quieres dar de baja tu cuenta? Tus servicios se retirarán."
        textoConfirmar="Sí, dar de baja"
        onCancelar={() => setModalVisible(false)}
        onConfirmar={handleBaja}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    marginBottom: 8,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatarIcon: {
    fontSize: 18,
  },
  userName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
  userRole: {
    fontSize: 10.5,
    color: '#6B7280',
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.8,
    marginTop: 14,
    marginBottom: 6,
  },
  settingsGroup: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  settingInfo: {
    flex: 1,
    paddingRight: 12,
  },
  settingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  settingIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  settingTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1F2937',
  },
  settingDesc: {
    fontSize: 10,
    color: '#6B7280',
    lineHeight: 13,
  },
  settingSubDesc: {
    fontSize: 9.5,
    color: '#9CA3AF',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 8,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 20,
  },
  logoutIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  logoutText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#DC2626',
  },
  mensaje: {
    fontSize: 12,
    color: '#4338CA',
    fontWeight: '600',
    textAlign: 'center',
    marginVertical: 8,
  },
});

