import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Pressable,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HeaderBar from '../components/HeaderBar';
import WalletCard from '../components/WalletCard';
import PrimaryButton from '../components/PrimaryButton';
import ReviewCard from '../components/ReviewCard';
import { obtenerUsuario } from '../services/usuarioService';
import { obtenerServicio, idsFavoritos, alternarFavorito } from '../services/catalogoService';
import { resenasDeUsuario } from '../services/intercambioService';
import { router, useLocalSearchParams } from 'expo-router';
import { useSesion } from '../context/SesionContext';

export default function DetalleServicioScreen() {
  const { usuario } = useSesion();
  const params = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState('temario');
  const [servicio, setServicio] = useState(null);
  const [resenas, setResenas] = useState([]);
  const [saldo, setSaldo] = useState(0);
  const [esFavorito, setEsFavorito] = useState(false);

  useEffect(() => {
    const cargar = async () => {
      const datos = await obtenerServicio(params.idServicio);
      setServicio(datos);
      setResenas(await resenasDeUsuario(datos.id_usuario));
      setSaldo((await obtenerUsuario(usuario.id_usuario)).disponibles);
      setEsFavorito((await idsFavoritos(usuario.id_usuario)).includes(datos.id_servicio));
    };
    cargar();
  }, []);

  const handleFavorito = async () => {
    setEsFavorito(await alternarFavorito(usuario.id_usuario, servicio.id_servicio));
  };

  // Mientras se consulta la base de datos se muestra el indicador de carga
  if (!servicio) {
    return (
      <SafeAreaView style={[styles.safeArea, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#4338CA" />
      </SafeAreaView>
    );
  }


  const alcanza = saldo >= 1;

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Detalle Servicio"
        showBack={true}
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.mainTitle}>{servicio.titulo}</Text>

        <View style={styles.instructorRow}>
          <View style={styles.instructorLeft}>
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={18} color="#4338CA" />
            </View>
            <View>
              <Text style={styles.instructorName}>{servicio.oferente}</Text>
              <Text style={styles.instructorCategory}>Categoría: {servicio.categoria}</Text>
            </View>
          </View>
          <Pressable style={styles.shareBtn} onPress={handleFavorito} accessibilityLabel="Favorito">
            <Ionicons name={esFavorito ? 'heart' : 'heart-outline'} size={18} color="#E11D48" />
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Ionicons name="time-outline" size={14} color="#4338CA" />
            <Text style={styles.statMain}>{servicio.horas_disponibles} hrs</Text>
            <Text style={styles.statSub}>1 crédito por hora</Text>
          </View>

          <View style={styles.statBox}>
            <Ionicons name="star" size={14} color="#F59E0B" />
            <Text style={styles.statMain}>{servicio.promedio || 'Nuevo'}</Text>
            <Text style={styles.statSub}>{servicio.total_resenas} reseñas</Text>
          </View>
        </View>

        <View style={styles.tabContainer}>
          <Pressable
            style={[styles.tabSegment, activeTab === 'temario' && styles.tabSegmentActive]}
            onPress={() => setActiveTab('temario')}
          >
            <Text style={[styles.tabSegmentText, activeTab === 'temario' && styles.tabSegmentTextActive]}>
              Descripción
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tabSegment, activeTab === 'materiales' && styles.tabSegmentActive]}
            onPress={() => setActiveTab('materiales')}
          >
            <Text style={[styles.tabSegmentText, activeTab === 'materiales' && styles.tabSegmentTextActive]}>
              Reseñas ({resenas.length})
            </Text>
          </Pressable>
        </View>

        <View style={styles.lessonsContainer}>
          {activeTab === 'temario' ? (
            <View style={styles.lessonCard}>
              <View style={styles.lessonHeader}>
                <View style={styles.lessonTitleRow}>
                  <View style={styles.numberCircle}>
                    <Text style={styles.numberText}>1</Text>
                  </View>
                  <Text style={styles.lessonTitle}>Acerca del servicio</Text>
                </View>
              </View>
              <Text style={styles.lessonMeta}>Publicado el {servicio.fecha_publicacion} • Estado: {servicio.estado}</Text>
              <Text style={styles.lessonDesc}>{servicio.descripcion}</Text>
            </View>
          ) : (
            <FlatList
              data={resenas}
              keyExtractor={(r) => r.id_calificacion.toString()}
              scrollEnabled={false}
              ListEmptyComponent={<Text style={styles.lessonMeta}>Este oferente todavía no tiene reseñas.</Text>}
              renderItem={({ item: r }) => (
                <ReviewCard
                  authorName={r.autor}
                  timeAgo={r.fecha}
                  rating={r.puntuacion}
                  courseName={r.titulo}
                  comment={r.comentario || 'Sin comentario'}
                />
              )}
            />
          )}
        </View>

        <WalletCard hours={saldo.toFixed(1)} equivalence="1 hr = 1 crédito" />
        {!alcanza ? (
          <Text style={styles.lessonMeta}><Ionicons name="warning-outline" size={12} /> Tu saldo disponible no alcanza para solicitar este servicio.</Text>
        ) : null}

        <PrimaryButton
          title={`Solicitar este Curso (hasta ${servicio.horas_disponibles} créditos)`}
          icon="arrow-forward"
          variant="primary"
          style={styles.requestBtn}
          onPress={() => router.push({ pathname: '/solicitar-clase', params: { idServicio: servicio.id_servicio, categoria: servicio.categoria } })}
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
  mainTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    marginTop: 12,
    marginBottom: 8,
  },
  instructorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  instructorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatarIcon: {
    fontSize: 18,
  },
  instructorName: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#111827',
  },
  instructorCategory: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 2,
  },
  shareBtn: {
    padding: 6,
  },
  shareIcon: {
    fontSize: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 14,
    marginBottom: 2,
  },
  statIconStar: {
    fontSize: 14,
    color: '#F59E0B',
    marginBottom: 2,
  },
  statMain: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
  },
  statSub: {
    fontSize: 9.5,
    color: '#6B7280',
    marginTop: 2,
  },
  tabContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    padding: 3,
    marginVertical: 8,
  },
  tabSegment: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabSegmentActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  tabSegmentText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  tabSegmentTextActive: {
    color: '#4338CA',
    fontWeight: '700',
  },
  lessonsContainer: {
    marginVertical: 6,
  },
  lessonCard: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    marginVertical: 5,
    backgroundColor: '#FFFFFF',
  },
  lessonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lessonTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  numberCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  numberText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#4338CA',
  },
  lessonTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#111827',
  },
  chevron: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  lessonMeta: {
    fontSize: 9.5,
    color: '#9CA3AF',
    marginTop: 4,
    marginLeft: 30,
  },
  lessonDesc: {
    fontSize: 10.5,
    color: '#4B5563',
    lineHeight: 14,
    marginTop: 6,
    marginLeft: 30,
  },
  requestBtn: {
    marginTop: 8,
    backgroundColor: '#4338CA',
  },
});
