import React, { useCallback, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TextInput,
  Pressable,
  Share,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HeaderBar from '../components/HeaderBar';
import FilterPills from '../components/FilterPills';
import { generarReporte, aCSV, inicioPeriodo, formatoFecha } from '../services/adminService';
import { router, useFocusEffect } from 'expo-router';

export default function AdminConsultarReportesScreen() {
  const filterPills = ['Todos', 'Balance', 'Usuarios', 'Demanda'];
  const [filtro, setFiltro] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [datos, setDatos] = useState({ balance: [], actividad: [], categorias: [] });
  const [abierto, setAbierto] = useState(null);

  const hasta = formatoFecha(new Date());
  const desde = inicioPeriodo('Último año');

  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        setDatos({
          balance: await generarReporte('balance', desde, hasta),
          actividad: await generarReporte('actividad', desde, hasta),
          categorias: await generarReporte('categorias', desde, hasta),
        });
      };
      cargar();
    }, [])
  );

  const suma = (lista, campo) => lista.reduce((t, f) => t + (f[campo] || 0), 0);
  const top = (lista) => (lista[0] ? lista[0] : {});

  const reports = [
    {
      id: 'balance',
      filtro: 'Balance',
      tag: 'REPORTE DE BALANCE',
      title: 'Resumen de horas y créditos',
      stat1: { value: String(suma(datos.balance, 'ingresos')), label: 'Horas validadas' },
      stat2: { value: '1 hr = 1 crédito', label: 'Equivalencia' },
      stat3: { value: `${datos.balance.length} usuarios`, label: 'Participantes' },
      stat4: { value: hasta, label: 'Fecha generación' },
      filas: datos.balance,
    },
    {
      id: 'categorias',
      filtro: 'Demanda',
      tag: 'REPORTE DE DEMANDA',
      title: 'Categorías más pedidas',
      stat1: { value: top(datos.categorias).categoria || '-', label: 'Más solicitada' },
      stat2: { value: String(top(datos.categorias).demanda || 0), label: 'Solicitudes' },
      stat3: { value: String(suma(datos.categorias, 'oferta')), label: 'Servicios ofertados' },
      stat4: { value: hasta, label: 'Fecha generación' },
      filas: datos.categorias,
    },
    {
      id: 'actividad',
      filtro: 'Usuarios',
      tag: 'REPORTE GENERAL',
      title: 'Participantes más activos',
      stat1: { value: top(datos.actividad).participante || '-', label: 'Más activo' },
      stat2: { value: String(suma(datos.actividad, 'intercambios')), label: 'Intercambios' },
      stat3: { value: String(suma(datos.actividad, 'horas')), label: 'Horas' },
      stat4: { value: hasta, label: 'Fecha generación' },
      filas: datos.actividad,
    },
  ].filter((r) => (filtro === 'Todos' || r.filtro === filtro) && r.title.toLowerCase().includes(busqueda.toLowerCase()));

  // RF-14.1: exportar los datos en CSV con el menú de compartir del celular
  const exportar = (rep) => Share.share({ title: rep.title, message: aCSV(rep.filas) });

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Centro de Reportes"
        showBack={false}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageSubtitle}>
          Generación y consulta de reportes de horas, intercambios y cumplimiento de las normas.
        </Text>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={13} color="#4338CA" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por reporte..."
            placeholderTextColor="#9CA3AF"
            value={busqueda}
            onChangeText={setBusqueda}
          />
        </View>

        <View style={styles.subTabsContainer}>
          <Pressable style={styles.subTab} onPress={() => router.push('/admin-generar-reporte')}>
            <Text style={styles.subTabText}>Generar</Text>
          </Pressable>
          <Pressable style={[styles.subTab, styles.subTabActive]}>
            <Text style={[styles.subTabText, styles.subTabTextActive]}>Consultar Reportes</Text>
          </Pressable>
        </View>

        <FilterPills options={filterPills} selected={filtro} onSelect={setFiltro} />

        <FlatList
          data={reports}
          keyExtractor={(rep) => rep.id}
          extraData={abierto}
          scrollEnabled={false}
          renderItem={({ item: rep }) => (
            <View style={styles.reportCard}>
              <Text style={styles.reportTag}>{rep.tag}</Text>
              <Text style={styles.reportTitle}>{rep.title}</Text>

              <View style={styles.gridStats}>
                <View style={styles.gridStatItem}>
                  <Text style={styles.gridStatVal}>{rep.stat1.value}</Text>
                  <Text style={styles.gridStatLab}>{rep.stat1.label}</Text>
                </View>
                <View style={styles.gridStatItem}>
                  <Text style={styles.gridStatVal}>{rep.stat2.value}</Text>
                  <Text style={styles.gridStatLab}>{rep.stat2.label}</Text>
                </View>
                <View style={styles.gridStatItem}>
                  <Text style={styles.gridStatVal}>{rep.stat3.value}</Text>
                  <Text style={styles.gridStatLab}>{rep.stat3.label}</Text>
                </View>
                <View style={styles.gridStatItem}>
                  <Text style={styles.gridStatVal}>{rep.stat4.value}</Text>
                  <Text style={styles.gridStatLab}>{rep.stat4.label}</Text>
                </View>
              </View>

              {abierto === rep.id ? (
                <FlatList
                  data={rep.filas}
                  keyExtractor={(f, i) => String(i)}
                  scrollEnabled={false}
                  renderItem={({ item: f }) => (
                    <Text style={styles.gridStatLab}>
                      {Object.values(f).join('  •  ')}
                    </Text>
                  )}
                />
              ) : null}


              <View style={styles.buttonsRow}>
                <Pressable style={styles.summaryBtn} onPress={() => setAbierto(abierto === rep.id ? null : rep.id)}>
                  <Text style={styles.summaryBtnText}>{abierto === rep.id ? 'Ocultar' : 'Ver Resumen'}</Text>
                </Pressable>
                <Pressable style={styles.downloadPdfBtn} onPress={() => exportar(rep)}>
                  <Text style={styles.downloadPdfText}>Exportar CSV</Text>
                </Pressable>
              </View>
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
  pageSubtitle: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
    marginVertical: 4,
    lineHeight: 14,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 8,
    marginVertical: 6,
  },
  searchIcon: {
    fontSize: 13,
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 7,
    fontSize: 11,
    color: '#111827',
  },
  subTabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 3,
    marginVertical: 6,
  },
  subTab: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: 6,
  },
  subTabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  subTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  subTabTextActive: {
    color: '#4338CA',
    fontWeight: '800',
  },
  reportCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    marginVertical: 6,
  },
  reportTag: {
    fontSize: 9,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.5,
  },
  reportTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
    marginTop: 2,
    marginBottom: 8,
  },
  gridStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 8,
    marginBottom: 10,
  },
  gridStatItem: {
    width: '48%',
  },
  gridStatVal: {
    fontSize: 11,
    fontWeight: '800',
    color: '#111827',
  },
  gridStatLab: {
    fontSize: 9,
    color: '#6B7280',
    marginTop: 1,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  summaryBtn: {
    flex: 1,
    backgroundColor: '#4338CA',
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
  },
  summaryBtnText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
  },
  downloadPdfBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  downloadPdfText: {
    color: '#374151',
    fontSize: 10.5,
    fontWeight: '700',
  },
  inPrepContainer: {
    backgroundColor: '#FFFBEB',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  inPrepText: {
    fontSize: 11,
    color: '#B45309',
    fontWeight: '700',
  },
});
