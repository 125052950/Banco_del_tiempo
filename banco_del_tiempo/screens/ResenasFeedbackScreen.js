import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TextInput,
  Pressable,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HeaderBar from '../components/HeaderBar';
import PrimaryButton from '../components/PrimaryButton';
import ReviewCard from '../components/ReviewCard';
import {
  intercambiosPorCalificar,
  calificar,
  listarResenas,
  enviarComentarioApp,
  reportarUsuario,
} from '../services/intercambioService';
import { router, useLocalSearchParams } from 'expo-router';
import { useSesion } from '../context/SesionContext';

export default function ResenasFeedbackScreen() {
  const { usuario } = useSesion();
  const params = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState('recibidas');
  const [rating, setRating] = useState(5);
  const [comentario, setComentario] = useState('');
  const [porCalificar, setPorCalificar] = useState([]);
  const [seleccionado, setSeleccionado] = useState(null);
  const [recibidas, setRecibidas] = useState([]);
  const [emitidas, setEmitidas] = useState([]);
  const [comentarioApp, setComentarioApp] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargar = async () => {
    const pendientes = await intercambiosPorCalificar(usuario.id_usuario);
    setPorCalificar(pendientes);
    // El parámetro de la ruta llega como texto, por eso se convierte a número
    setSeleccionado(pendientes.find((p) => p.id_intercambio === Number(params.idIntercambio)) || pendientes[0] || null);
    setRecibidas(await listarResenas(usuario.id_usuario, 'recibidas'));
    setEmitidas(await listarResenas(usuario.id_usuario, 'emitidas'));
  };

  useEffect(() => {
    cargar();
  }, []);

  // RF-10.1: promedio y distribución de las calificaciones recibidas
  const promedio = recibidas.length
    ? (recibidas.reduce((t, r) => t + r.puntuacion, 0) / recibidas.length).toFixed(1)
    : '0.0';
  const ratingDistribution = [5, 4, 3, 2, 1].map((estrellas) => {
    const cantidad = recibidas.filter((r) => r.puntuacion === estrellas).length;
    return {
      stars: estrellas,
      percent: `${recibidas.length ? Math.round((cantidad / recibidas.length) * 100) : 0}%`,
    };
  });

  const handlePublicar = async () => {
    if (!seleccionado) {
      setMensaje('No tienes intercambios completados por calificar.');
      return;
    }
    try {
      setMensaje(await calificar(usuario.id_usuario, seleccionado.id_intercambio, seleccionado.id_receptor, rating, comentario));
      setComentario('');
      cargar();
    } catch (error) {
      setMensaje(error.message);
    }
  };

  const handleComentarioApp = async () => {
    try {
      setMensaje(await enviarComentarioApp(usuario.id_usuario, comentarioApp));
      setComentarioApp('');
    } catch (error) {
      setMensaje(error.message);
    }
  };

  const handleReportar = async (r) => {
    try {
      setMensaje(await reportarUsuario(usuario.id_usuario, r.id_otro, `Reseña reportada: "${r.comentario}"`));
    } catch (error) {
      setMensaje(error.message);
    }
  };


  const lista = activeTab === 'recibidas' ? recibidas : emitidas;

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Reseñas y Feedback"
        showBack={true}
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.serviceCallout}>
          <View style={styles.serviceCalloutLeft}>
            <Text style={styles.serviceCalloutTitle}>
              {seleccionado ? `Servicio: ${seleccionado.titulo}` : 'Sin intercambios por calificar'}
            </Text>
            <Text style={styles.serviceCalloutSubtitle}>
              {seleccionado ? `Con ${seleccionado.receptor}` : 'Cuando completes un intercambio podrás calificarlo aquí.'}
            </Text>
          </View>
          {porCalificar.length > 1 ? (
            <Pressable
              style={styles.evaluarBtn}
              onPress={() => setSeleccionado(porCalificar[(porCalificar.indexOf(seleccionado) + 1) % porCalificar.length])}
            >
              <Text style={styles.evaluarBtnText}>Siguiente ({porCalificar.length})</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.cardBox}>
          <Text style={styles.cardSuperTitle}>REPUTACIÓN EN LA COMUNIDAD</Text>
          <Text style={styles.cardMainTitle}>Resumen de Calificaciones</Text>

          <View style={styles.scoreRow}>
            <View style={styles.bigScoreBox}>
              <Text style={styles.bigScoreText}>{promedio}</Text>
              <View style={styles.scoreStars}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Ionicons key={n} name={n <= Math.round(promedio) ? 'star' : 'star-outline'} style={styles.starIcon} />
                ))}
              </View>
            </View>

            <View style={styles.barsContainer}>
              {ratingDistribution.map((row, i) => (
                <View key={i} style={styles.barRow}>
                  <Text style={styles.barLabel}>{row.stars} <Ionicons name="star" color="#F59E0B" /></Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: row.percent }]} />
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>

        {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}

        {seleccionado ? (
          <View style={styles.cardBox}>
            <Text style={styles.cardMainTitle}>Emitir Reseña</Text>
            <Text style={styles.cardDesc}>
              Tu opinión fortalece el Banco de Tiempo y Talento
            </Text>

            <View style={styles.instructorMiniRow}>
              <View style={styles.avatarCircle}>
                <Ionicons name="person" size={15} color="#4338CA" />
              </View>
              <View>
                <Text style={styles.instructorName}>{seleccionado.receptor}</Text>
                <Text style={styles.instructorClass}>{seleccionado.titulo} • {seleccionado.horas} horas</Text>
              </View>
            </View>

            <Text style={styles.questionText}>¿Cómo calificas tu experiencia general?</Text>
            <View style={styles.interactiveStarsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  onPress={() => setRating(star)}
                >
                  <Ionicons name="star" style={[styles.interactiveStar, star <= rating && styles.interactiveStarFilled]} />
                </Pressable>
              ))}
            </View>

            <View style={styles.commentContainer}>
              <View style={styles.commentHeader}>
                <Text style={styles.commentLabel}>Comentario detallado (opcional)</Text>
                <Text style={styles.commentCounter}>{comentario.length} / 300</Text>
              </View>
              <TextInput
                style={styles.commentInput}
                placeholder="Explica qué tal fue tu experiencia, puntualidad y aprendizaje..."
                placeholderTextColor="#9CA3AF"
                multiline={true}
                numberOfLines={3}
                maxLength={300}
                value={comentario}
                onChangeText={setComentario}
              />
            </View>

            <PrimaryButton
              title="Publicar Valoración"
              variant="primary"
              style={styles.publishReviewBtn}
              onPress={handlePublicar}
            />
          </View>
        ) : null}

        <View style={styles.cardBox}>
          <Text style={styles.cardMainTitle}>Comentarios sobre la aplicación</Text>
          <TextInput
            style={styles.commentInput}
            placeholder="¿Qué mejorarías del Banco de Tiempo?"
            placeholderTextColor="#9CA3AF"
            multiline={true}
            value={comentarioApp}
            onChangeText={setComentarioApp}
          />
          <PrimaryButton
            title="Enviar comentario"
            variant="primary"
            style={styles.publishReviewBtn}
            onPress={handleComentarioApp}
          />
        </View>

        <View style={styles.tabsHeader}>
          <Pressable
            style={[styles.tabButton, activeTab === 'recibidas' && styles.tabButtonActive]}
            onPress={() => setActiveTab('recibidas')}
          >
            <Text style={[styles.tabButtonText, activeTab === 'recibidas' && styles.tabButtonTextActive]}>
              Recibidas ({recibidas.length})
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tabButton, activeTab === 'emitidas' && styles.tabButtonActive]}
            onPress={() => setActiveTab('emitidas')}
          >
            <Text style={[styles.tabButtonText, activeTab === 'emitidas' && styles.tabButtonTextActive]}>
              Emitidas ({emitidas.length})
            </Text>
          </Pressable>
        </View>

        <FlatList
          data={lista}
          keyExtractor={(r) => r.id_calificacion.toString()}
          extraData={activeTab}
          scrollEnabled={false}
          renderItem={({ item: r }) => (
            <View>
              <ReviewCard
                authorName={r.autor}
                timeAgo={r.fecha}
                rating={r.puntuacion}
                courseName={r.titulo}
                comment={r.comentario || 'Sin comentario'}
              />
              {activeTab === 'recibidas' ? (
                <Pressable onPress={() => handleReportar(r)}>
                  <Text style={styles.reportarText}>Reportar reseña</Text>
                </Pressable>
              ) : null}
            </View>
          )}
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
  serviceCallout: {
    backgroundColor: '#3730A3',
    borderRadius: 14,
    padding: 12,
    marginVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  serviceCalloutLeft: {
    flex: 1,
    paddingRight: 8,
  },
  serviceCalloutTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  serviceCalloutSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 10,
    marginTop: 2,
  },
  evaluarBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  evaluarBtnText: {
    color: '#3730A3',
    fontSize: 10.5,
    fontWeight: '800',
  },
  cardBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: 14,
    marginVertical: 6,
  },
  cardSuperTitle: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.6,
  },
  cardMainTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
    marginTop: 2,
  },
  cardDesc: {
    fontSize: 10.5,
    color: '#6B7280',
    marginTop: 2,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  bigScoreBox: {
    alignItems: 'center',
    paddingRight: 16,
    borderRightWidth: 1,
    borderRightColor: '#F3F4F6',
  },
  bigScoreText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#111827',
  },
  scoreStars: {
    flexDirection: 'row',
    marginTop: 2,
  },
  starIcon: {
    color: '#F59E0B',
    fontSize: 10,
  },
  barsContainer: {
    flex: 1,
    paddingLeft: 12,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 1.5,
  },
  barLabel: {
    fontSize: 9.5,
    color: '#6B7280',
    width: 26,
  },
  barTrack: {
    flex: 1,
    height: 5,
    backgroundColor: '#F3F4F6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 3,
  },
  instructorMiniRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  avatarIcon: {
    fontSize: 15,
  },
  instructorName: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#111827',
  },
  instructorClass: {
    fontSize: 9.5,
    color: '#6B7280',
  },
  questionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
    marginTop: 8,
  },
  interactiveStarsRow: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 6,
  },
  interactiveStar: {
    fontSize: 22,
    color: '#E5E7EB',
  },
  interactiveStarFilled: {
    color: '#F59E0B',
  },
  commentContainer: {
    marginTop: 6,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  commentLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4B5563',
  },
  commentCounter: {
    fontSize: 9.5,
    color: '#9CA3AF',
  },
  commentInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 8,
    fontSize: 11,
    minHeight: 55,
    textAlignVertical: 'top',
  },
  publishReviewBtn: {
    marginTop: 10,
    backgroundColor: '#4338CA',
    paddingVertical: 10,
  },
  tabsHeader: {
    flexDirection: 'row',
    marginTop: 14,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tabButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: '#4338CA',
  },
  tabButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  tabButtonTextActive: {
    color: '#4338CA',
    fontWeight: '800',
  },
  tagScroll: {
    flexDirection: 'row',
    marginVertical: 6,
  },
  skillTag: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginRight: 6,
  },
  skillTagText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#4B5563',
  },
  mensaje: {
    fontSize: 12,
    color: '#4338CA',
    fontWeight: '600',
    textAlign: 'center',
    marginVertical: 8,
  },
  reportarText: {
    fontSize: 11,
    color: '#DC2626',
    fontWeight: '600',
    textAlign: 'right',
    marginBottom: 6,
  },
});
