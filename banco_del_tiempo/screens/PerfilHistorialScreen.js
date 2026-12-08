import React, { useCallback, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Pressable,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HeaderBar from '../components/HeaderBar';
import { obtenerUsuario } from '../services/usuarioService';
import {
  listarComoPrestador,
  listarComoSolicitante,
  aceptarSolicitud,
  rechazarSolicitud,
  cancelarSolicitud,
  confirmarIntercambio,
  cancelarIntercambio,
} from '../services/intercambioService';
import { router, useFocusEffect } from 'expo-router';
import { useSesion } from '../context/SesionContext';

export default function PerfilHistorialScreen() {
  const { usuario } = useSesion();
  const [datos, setDatos] = useState(usuario);
  const [impartedCourses, setImpartedCourses] = useState([]);
  const [takenCourses, setTakenCourses] = useState([]);
  const [mensaje, setMensaje] = useState('');

  const cargar = async () => {
    setDatos(await obtenerUsuario(usuario.id_usuario));
    setImpartedCourses(await listarComoPrestador(usuario.id_usuario));
    setTakenCourses(await listarComoSolicitante(usuario.id_usuario));
  };

  // Se recarga cada vez que se abre la pestaña
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [])
  );

  // Ejecuta una acción (aceptar, confirmar, cancelar...) y recarga el historial
  const ejecutar = async (accion) => {
    try {
      setMensaje(await accion());
    } catch (error) {
      setMensaje(error.message);
    }
    cargar();
  };

  const userInfo = [
    { label: 'Nombre Completo', value: datos.nombre, editable: true },
    { label: 'Correo', value: datos.correo, editable: true },
    { label: 'Teléfono', value: datos.telefono || 'Sin teléfono', editable: true },
    // La calificación la ponen otros usuarios con sus reseñas, por eso no se puede editar
    { label: 'Calificación promedio', value: datos.promedio ? `${datos.promedio} (${datos.total_resenas} reseñas)` : 'Sin reseñas', editable: false },
  ];

  const estadoDe = (item) => item.estado_intercambio || item.estado_solicitud;

  // Botones según el estado del intercambio (RF-05.1 y RF-05.2)
  const acciones = (item, soyPrestador) => {
    const lista = [];
    if (item.estado_solicitud === 'Pendiente') {
      if (soyPrestador) {
        lista.push({ texto: 'Aceptar', accion: () => aceptarSolicitud(item.id_solicitud) });
        lista.push({ texto: 'Rechazar', accion: () => rechazarSolicitud(item.id_solicitud) });
      } else {
        lista.push({ texto: 'Cancelar solicitud', accion: () => cancelarSolicitud(item.id_solicitud) });
      }
    }
    if (item.estado_intercambio === 'En proceso') {
      const yaConfirme = soyPrestador ? item.confirma_oferente : item.confirma_solicitante;
      if (!yaConfirme) {
        lista.push({ texto: 'Confirmar servicio', accion: () => confirmarIntercambio(item.id_intercambio, usuario.id_usuario) });
      }
      lista.push({ texto: 'Cancelar', accion: () => cancelarIntercambio(item.id_intercambio) });
    }
    return lista;
  };

  const tarjeta = (item, soyPrestador) => (
    <View style={styles.historyCard}>
      <View style={styles.historyCardHeader}>
        <View>
          <Text style={styles.historyTitle}>{item.titulo}</Text>
          <Text style={styles.historyCategory}>{item.categoria}</Text>
        </View>
        <View style={[styles.deltaBadge, soyPrestador ? styles.badgePositive : styles.badgeNegative]}>
          <Text style={soyPrestador ? styles.badgePositiveText : styles.badgeNegativeText}>
            {soyPrestador ? '+' : '-'}{item.horas} hr
          </Text>
        </View>
      </View>
      <Text style={styles.historyDesc}>
        {soyPrestador ? `Solicitante: ${item.solicitante}` : `Oferente: ${item.oferente}`} • {item.fecha_solicitud} • Estado: {estadoDe(item)}
      </Text>
      <View style={styles.accionesRow}>
        {acciones(item, soyPrestador).map((a) => (
          <Pressable key={a.texto} style={styles.accionBtn} onPress={() => ejecutar(a.accion)}>
            <Text style={styles.accionBtnText}>{a.texto}</Text>
          </Pressable>
        ))}
        {item.estado_intercambio === 'Completado' && !item.ya_califico ? (
          <Pressable style={styles.viewMoreRow} onPress={() => router.push({ pathname: '/resenas', params: { idIntercambio: item.id_intercambio } })}>
            <Text style={styles.viewMoreText}>Calificar</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Perfil Historial"
        showBack={true}
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={30} color="#4338CA" />
            </View>
          </View>
          <Text style={styles.profileName}>{datos.nombre}</Text>
          <View style={styles.roleTag}>
            <Text style={styles.roleTagText}>Participante desde {datos.fecha_registro}</Text>
          </View>
        </View>

        <View style={styles.accionesRow}>
          <Pressable style={styles.accionBtn} onPress={() => router.push('/habilidades')}>
            <Text style={styles.accionBtnText}>Mis habilidades</Text>
          </Pressable>
          <Pressable style={styles.accionBtn} onPress={() => router.push('/publicar-servicio')}>
            <Text style={styles.accionBtnText}>Mis servicios</Text>
          </Pressable>
          <Pressable style={styles.accionBtn} onPress={() => router.push('/resenas')}>
            <Text style={styles.accionBtnText}>Reseñas</Text>
          </Pressable>
        </View>

        <View style={styles.fieldsContainer}>
          {userInfo.map((item, index) => (
            <View key={index} style={styles.fieldRow}>
              <View>
                <Text style={styles.fieldLabel}>{item.label}</Text>
                <Text style={styles.fieldValue}>{item.value}</Text>
              </View>
              {item.editable ? (
                <Pressable style={styles.editBtn} onPress={() => router.push('/configuracion')}>
                  <Ionicons name="create-outline" size={12} color="#4338CA" />
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>

        <View style={styles.walletBox}>
          <View style={styles.walletHeader}>
            <Ionicons name="wallet-outline" size={16} color="#4338CA" />
            <Text style={styles.walletTitle}>Billetera de Tiempo</Text>
          </View>
          <Text style={styles.walletSub}>Saldo disponible</Text>
          <Text style={styles.walletHours}>{(datos.disponibles ?? datos.creditos).toFixed(1)} <Text style={styles.walletHoursUnit}>hrs de tiempo</Text></Text>
          <Text style={styles.walletNotice}>
            Reservados en intercambios: {(datos.creditos_reservados || 0).toFixed(1)} • 1 hora de servicio = 1 crédito de tiempo
          </Text>
        </View>

        {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}

        <View style={styles.historySectionHeader}>
          <Ionicons name="swap-horizontal" size={14} color="#4338CA" />
          <Text style={styles.historySectionTitle}>Historial de Intercambios</Text>
        </View>

        <Text style={styles.subsectionTitle}>• Cursos Impartidos <Text style={styles.subRoleText}>(Como Prestador)</Text></Text>
        <FlatList
          data={impartedCourses}
          keyExtractor={(item) => item.id_solicitud.toString()}
          scrollEnabled={false}
          ListEmptyComponent={<Text style={styles.historyDesc}>Sin solicitudes recibidas.</Text>}
          renderItem={({ item }) => tarjeta(item, true)}
        />

        <Text style={[styles.subsectionTitle, { marginTop: 14 }]}>
          • Cursos Tomados <Text style={styles.subRoleText}>(Como Solicitante)</Text>
        </Text>
        <FlatList
          data={takenCourses}
          keyExtractor={(item) => item.id_solicitud.toString()}
          scrollEnabled={false}
          ListEmptyComponent={<Text style={styles.historyDesc}>Aún no has solicitado servicios.</Text>}
          renderItem={({ item }) => tarjeta(item, false)}
        />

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
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  profileHeader: {
    alignItems: 'center',
    marginVertical: 12,
  },
  avatarContainer: {
    marginBottom: 6,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#4338CA',
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIcon: {
    fontSize: 30,
  },
  profileName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  roleTag: {
    backgroundColor: '#EEF2FF',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginTop: 4,
  },
  roleTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4338CA',
  },
  fieldsContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginVertical: 10,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  fieldLabel: {
    fontSize: 9.5,
    color: '#9CA3AF',
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  fieldValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 2,
  },
  editBtn: {
    padding: 6,
  },
  editIcon: {
    fontSize: 12,
  },
  walletBox: {
    backgroundColor: '#4338CA',
    borderRadius: 14,
    padding: 14,
    marginVertical: 10,
  },
  walletHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  walletIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  walletTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  walletSub: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 10,
  },
  walletHours: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    marginVertical: 2,
  },
  walletHoursUnit: {
    fontSize: 13,
    fontWeight: '600',
  },
  walletNotice: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 9.5,
    marginTop: 4,
  },
  historySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  historySectionIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  historySectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
  subsectionTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#374151',
    marginVertical: 6,
  },
  subRoleText: {
    fontWeight: '500',
    color: '#6B7280',
    fontSize: 10,
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 10,
    marginVertical: 4,
  },
  historyCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  historyTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#111827',
  },
  historyCategory: {
    fontSize: 9.5,
    color: '#4338CA',
    marginTop: 1,
  },
  deltaBadge: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
  },
  badgePositive: {
    backgroundColor: '#DCFCE7',
  },
  badgePositiveText: {
    color: '#15803D',
    fontSize: 10,
    fontWeight: '700',
  },
  badgeNegative: {
    backgroundColor: '#FEE2E2',
  },
  badgeNegativeText: {
    color: '#B91C1C',
    fontSize: 10,
    fontWeight: '700',
  },
  historyDesc: {
    fontSize: 9.5,
    color: '#6B7280',
    marginTop: 4,
  },
  viewMoreRow: {
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  viewMoreText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4338CA',
  },
  mensaje: {
    fontSize: 12,
    color: '#4338CA',
    fontWeight: '600',
    textAlign: 'center',
    marginVertical: 8,
  },
  accionesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  accionBtn: {
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4338CA',
    alignItems: 'center',
  },
  accionBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4338CA',
  },
});
