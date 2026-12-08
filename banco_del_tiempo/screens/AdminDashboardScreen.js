import React, { useCallback, useState } from 'react';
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
import FilterPills from '../components/FilterPills';
import { obtenerIndicadores } from '../services/adminService';
import { router, useFocusEffect } from 'expo-router';
import { useSesion } from '../context/SesionContext';

export default function AdminDashboardScreen() {
  const { cerrarSesion } = useSesion();
  const timeFilters = ['Hoy', 'Esta Semana', 'Este Mes', 'Último año'];
  const [periodo, setPeriodo] = useState('Este Mes');
  const [ind, setInd] = useState(null);

  // RNF-04: la información se consulta cada vez que se abre o cambia el periodo
  useFocusEffect(
    useCallback(() => {
      obtenerIndicadores(periodo).then(setInd);
    }, [periodo])
  );

  // Mientras se consulta la base de datos se muestra el indicador de carga
  if (!ind) {
    return (
      <SafeAreaView style={[styles.safeArea, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#4338CA" />
      </SafeAreaView>
    );
  }


  const kpis = [
    { value: String(ind.activos), label: 'Comunidad', sub: `${ind.nuevos} registros en el periodo`, icon: 'people' },
    { value: String(ind.horas), label: 'Horas Donadas', sub: 'Intercambios completados', icon: 'hourglass-outline' },
    { value: String(ind.resenas), label: 'Reseñas', sub: 'Feedback del periodo', icon: 'chatbubbles-outline' },
    { value: String(ind.pendientes), label: 'Solicitudes', sub: 'Pendientes de respuesta', icon: 'mail-outline' },
  ];

  const controlCenters = [
    { title: 'Gestión de Categorías', subtitle: `${ind.categorias} categorías registradas`, icon: 'folder-outline', destino: '/categorias' },
    { title: 'Administración de Usuarios', subtitle: `${ind.totalUsuarios} miembros en el sistema`, icon: 'people-outline', destino: '/usuarios' },
    { title: 'Gráficas y Estadísticas', subtitle: 'Tendencias del intercambio por categoría', icon: 'bar-chart-outline', destino: '/graficas' },
    { title: 'Reportes y Auditoría', subtitle: 'Generación de reportes y auditoría', icon: 'document-text-outline', destino: '/reportes' },
    { title: 'Validación de Habilidades', subtitle: `${ind.habilidades} habilidades registradas`, icon: 'sparkles-outline', destino: '/admin-habilidades' },
    { title: 'Normas y Estatus', subtitle: 'Normas de la comunidad y reportes', icon: 'scale-outline', destino: '/admin-normas' },
  ];

  const recentActivity = ind.actividad.map((a) => ({ title: a.titulo, subtitle: a.detalle, icon: a.icono }));

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.superTitle}>BANCO DE TIEMPO Y TALENTO</Text>
        <Text style={styles.mainTitle}>Dashboard Administrativo</Text>
        <Text style={styles.subTitle}>Visión general del Banco de Tiempo y Talento</Text>
        <Pressable
          onPress={() => {
            cerrarSesion();
            router.replace('/login');
          }}
        >

          <Text style={styles.subTitle}><Ionicons name="log-out-outline" size={14} /> Cerrar Sesión</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <FilterPills options={timeFilters} selected={periodo} onSelect={setPeriodo} />

        <View style={styles.heroCard}>
          <Text style={styles.heroPre}>CAPITAL SOCIAL CIRCULANTE</Text>
          <Text style={styles.heroMain}>
            {ind.circulante.toFixed(1)} <Text style={styles.heroMainUnit}>Horas</Text>
          </Text>
          <View style={styles.heroDivider} />
          <View style={styles.heroSubRow}>
            <View style={styles.heroSubCol}>
              <Text style={styles.heroSubVal}>{ind.servicios}</Text>
              <Text style={styles.heroSubLab}>servicios activos</Text>
            </View>
            <View style={styles.heroSubCol}>
              <Text style={styles.heroSubVal}>{ind.tasa}%</Text>
              <Text style={styles.heroSubLab}>éxito (Tasa de validación)</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionHeader}>INDICADORES CLAVE DE DESEMPEÑO</Text>
        <View style={styles.kpiGrid}>
          {kpis.map((kpi, idx) => (
            <View key={idx} style={styles.kpiCard}>
              <Ionicons name={kpi.icon} size={14} color="#4338CA" style={styles.kpiIcon} />
              <Text style={styles.kpiValue}>{kpi.value}</Text>
              <Text style={styles.kpiLabel}>{kpi.label}</Text>
              <Text style={styles.kpiSub}>{kpi.sub}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionHeader}>CENTROS DE CONTROL</Text>
        <View style={styles.controlCenterGroup}>
          {controlCenters.map((item, idx) => (
            <Pressable key={idx} style={styles.controlRow} onPress={() => router.push(item.destino)}>
              <View style={styles.controlLeft}>
                <View style={styles.controlIconCircle}>
                  <Ionicons name={item.icon} size={15} color="#4338CA" />
                </View>
                <View>
                  <Text style={styles.controlTitle}>{item.title}</Text>
                  <Text style={styles.controlSubtitle}>{item.subtitle}</Text>
                </View>
              </View>
              <Text style={styles.controlChevron}>›</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionHeader}>ACTIVIDAD EN TIEMPO REAL</Text>
        <View style={styles.activityGroup}>
          <FlatList
            data={recentActivity}
            keyExtractor={(act, idx) => String(idx)}
            scrollEnabled={false}
            renderItem={({ item: act, index: idx }) => (
              <View key={idx} style={styles.activityRow}>
                <View style={styles.activityIconCircle}>
                  <Ionicons name={act.icon} size={14} color="#4338CA" />
                </View>
                <View style={styles.activityTextCol}>
                  <Text style={styles.activityTitle}>{act.title}</Text>
                  <Text style={styles.activitySubtitle}>{act.subtitle}</Text>
                </View>
              </View>
            )}
          />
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
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  superTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#4338CA',
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  mainTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#111827',
    textAlign: 'center',
    marginTop: 2,
  },
  subTitle: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  heroCard: {
    backgroundColor: '#3730A3',
    borderRadius: 16,
    padding: 16,
    marginVertical: 10,
  },
  heroPre: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  heroMain: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '900',
    marginVertical: 4,
  },
  heroMainUnit: {
    fontSize: 14,
    fontWeight: '600',
  },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginVertical: 8,
  },
  heroSubRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  heroSubCol: {
    alignItems: 'center',
  },
  heroSubVal: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  heroSubLab: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 9.5,
    marginTop: 1,
  },
  sectionHeader: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#4B5563',
    letterSpacing: 0.8,
    marginTop: 14,
    marginBottom: 8,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  kpiCard: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 10,
  },
  kpiIcon: {
    fontSize: 14,
    marginBottom: 2,
  },
  kpiValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#111827',
  },
  kpiLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
    marginTop: 2,
  },
  kpiSub: {
    fontSize: 9,
    color: '#9CA3AF',
    marginTop: 1,
  },
  controlCenterGroup: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: 10,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  controlLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  controlIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  controlIcon: {
    fontSize: 15,
  },
  controlTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#111827',
  },
  controlSubtitle: {
    fontSize: 9.5,
    color: '#6B7280',
    marginTop: 1,
  },
  controlChevron: {
    fontSize: 18,
    color: '#9CA3AF',
    fontWeight: '700',
  },
  activityGroup: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: 10,
    marginTop: 2,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  activityIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  activityIcon: {
    fontSize: 14,
  },
  activityTextCol: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#111827',
  },
  activitySubtitle: {
    fontSize: 9.5,
    color: '#6B7280',
    marginTop: 1,
  },
});
