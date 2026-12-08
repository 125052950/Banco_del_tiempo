import React, { useCallback, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Pressable,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HeaderBar from '../components/HeaderBar';
import FilterPills from '../components/FilterPills';
import { datosGraficas, aCSV } from '../services/adminService';
import { useFocusEffect } from 'expo-router';

export default function AdminGraficasScreen() {
  const timePeriods = ['Semana', 'Mes', 'Cuatrimestre', 'Año'];

  const [periodo, setPeriodo] = useState('Semana');
  const [datos, setDatos] = useState({ barras: [], top: [] });

  useFocusEffect(
    useCallback(() => {
      datosGraficas(periodo).then(setDatos);
    }, [periodo])
  );


  // Las barras se escalan para que la más alta mida 70
  const maximo = Math.max(1, ...datos.barras.map((d) => Math.max(d.offered, d.requested)));
  const weeklyData = datos.barras.map((d) => ({
    day: d.day,
    offered: (d.offered / maximo) * 70,
    requested: (d.requested / maximo) * 70,
  }));

  const colores = ['#4338CA', '#3B82F6', '#6366F1'];
  const maxTop = Math.max(1, ...datos.top.map((c) => c.horas));
  const topCategories = datos.top.map((c, i) => ({
    rank: String(i + 1),
    name: c.name,
    hours: `${c.horas} horas`,
    percent: `${Math.round((c.horas / maxTop) * 100)}%`,
    color: colores[i],
  }));

  const exportar = (comoCSV) => {
    const texto = comoCSV
      ? aCSV(datos.barras)
      : datos.barras.map((d) => `${d.day}: ${d.offered} hrs ofrecidas, ${d.requested} hrs solicitadas`).join('\n');
    Share.share({ title: `Gráficas (${periodo})`, message: texto });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Gráficas y Estadísticas"
        showBack={false}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageSubtitle}>
          Visualiza el movimiento de horas, intercambios y servicios en la comunidad.
        </Text>

        <FilterPills options={timePeriods} selected={periodo} onSelect={setPeriodo} />

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Horas de Servicios</Text>
          <Text style={styles.chartSubtitle}>
            Horas publicadas y solicitadas en el periodo ({periodo})
          </Text>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#4338CA' }]} />
              <Text style={styles.legendText}>Horas Ofrecidas</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#F59E0B' }]} />
              <Text style={styles.legendText}>Horas Solicitadas</Text>
            </View>
          </View>

          <View style={styles.barsContainer}>
            {weeklyData.map((d, idx) => (
              <View key={idx} style={styles.barGroup}>
                <View style={styles.barPair}>
                  <View style={[styles.barCol, { height: d.offered, backgroundColor: '#4338CA' }]} />
                  <View style={[styles.barCol, { height: d.requested, backgroundColor: '#F59E0B' }]} />
                </View>
                <Text style={styles.dayLabel}>{d.day}</Text>
              </View>
            ))}
          </View>

          <View style={styles.exportRow}>
            <Pressable style={styles.exportBtn} onPress={() => exportar(false)}>
              <Text style={styles.exportBtnText}><Ionicons name="share-social-outline" size={13} /> Compartir resumen</Text>
            </Pressable>
            <Pressable style={styles.exportBtn} onPress={() => exportar(true)}>
              <Text style={styles.exportBtnText}><Ionicons name="download-outline" size={13} /> Descargar Datos (.csv)</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Top Categorías Más Solicitadas</Text>
          {topCategories.length === 0 ? <Text style={styles.chartSubtitle}>Sin solicitudes en este periodo.</Text> : null}

          <View style={styles.rankingList}>
            {topCategories.map((cat) => (
              <View key={cat.rank} style={styles.rankingItem}>
                <View style={styles.rankingTopRow}>
                  <View style={styles.rankNameRow}>
                    <Text style={styles.rankNumber}>{cat.rank}.</Text>
                    <Text style={styles.rankName}>{cat.name}</Text>
                  </View>
                  <Text style={styles.rankHours}>{cat.hours}</Text>
                </View>

                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: cat.percent, backgroundColor: cat.color }]} />
                </View>
              </View>
            ))}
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
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    marginVertical: 6,
  },
  chartTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
  chartSubtitle: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 2,
    marginBottom: 8,
  },
  legendRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  legendText: {
    fontSize: 9.5,
    color: '#6B7280',
    fontWeight: '600',
  },
  barsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 100,
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 4,
  },
  barGroup: {
    alignItems: 'center',
    flex: 1,
  },
  barPair: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  barCol: {
    width: 7,
    borderRadius: 3,
  },
  dayLabel: {
    fontSize: 9,
    color: '#9CA3AF',
    marginTop: 6,
  },
  exportRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  exportBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  exportBtnText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#374151',
  },
  rankingList: {
    marginTop: 8,
  },
  rankingItem: {
    marginVertical: 6,
  },
  rankingTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  rankNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankNumber: {
    fontSize: 11,
    fontWeight: '800',
    color: '#4338CA',
    marginRight: 4,
  },
  rankName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1F2937',
  },
  rankHours: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
});
