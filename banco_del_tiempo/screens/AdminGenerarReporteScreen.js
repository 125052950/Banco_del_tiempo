import React, { useState } from 'react';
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
import PrimaryButton from '../components/PrimaryButton';
import { generarReporte, aCSV, formatoFecha } from '../services/adminService';
import { router } from 'expo-router';

export default function AdminGenerarReporteScreen() {
  const [selectedType, setSelectedType] = useState('balance');
  const hoy = new Date();
  const [desde, setDesde] = useState(formatoFecha(new Date(hoy.getFullYear(), 0, 1)));
  const [hasta, setHasta] = useState(formatoFecha(hoy));
  const [busqueda, setBusqueda] = useState('');
  const [resultado, setResultado] = useState(null);
  const [mensaje, setMensaje] = useState('');

  // RF-14: reporte del tipo y periodo elegidos
  const handleGenerar = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(desde) || !/^\d{4}-\d{2}-\d{2}$/.test(hasta) || desde > hasta) {
      setMensaje('Escribe un periodo válido con formato AAAA-MM-DD.');
      return;
    }
    setMensaje('');
    setResultado(await generarReporte(selectedType, desde, hasta));
  };

  const filas = (resultado || []).filter((f) =>
    Object.values(f).join(' ').toLowerCase().includes(busqueda.toLowerCase())
  );

  const exportar = (comoCSV) => {
    if (!resultado) {
      setMensaje('Primero genera el reporte.');
      return;
    }
    const texto = comoCSV ? aCSV(filas) : filas.map((f) => Object.values(f).join(' • ')).join('\n');
    Share.share({ title: 'Reporte Banco de Tiempo', message: texto });
  };

  const reportTypes = [
    {
      id: 'balance',
      title: 'Balance de Créditos y Horas',
      desc: 'Horas donadas, consumidas y saldo de la comunidad.',
    },
    {
      id: 'actividad',
      title: 'Actividad de Usuarios',
      desc: 'Desglose de intercambios por usuario, calificaciones y sanciones.',
    },
    {
      id: 'categorias',
      title: 'Categorías y Habilidades',
      desc: 'Categorías con mayor oferta vs mayor demanda.',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Centro de Reportes"
        showBack={true}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageSubtitle}>
          Generación y consulta de reportes de horas, intercambios y cumplimiento de las normas.
        </Text>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={13} color="#4338CA" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar en el reporte..."
            placeholderTextColor="#9CA3AF"
            value={busqueda}
            onChangeText={setBusqueda}
          />
        </View>

        <View style={styles.subTabsContainer}>
          <Pressable style={[styles.subTab, styles.subTabActive]}>
            <Text style={[styles.subTabText, styles.subTabTextActive]}>Generar</Text>
          </Pressable>
          <Pressable style={styles.subTab} onPress={() => router.back()}>
            <Text style={styles.subTabText}>Consultar Reportes</Text>
          </Pressable>
        </View>

        <View style={styles.configCard}>
          <Text style={styles.cardTitle}>Configuración de Reporte</Text>

          <Text style={styles.fieldSectionLabel}>TIPO DE REPORTE</Text>
          {reportTypes.map((type) => {
            const isSelected = selectedType === type.id;
            return (
              <Pressable
                key={type.id}
                style={[styles.radioRow, isSelected && styles.radioRowSelected]}
                onPress={() => setSelectedType(type.id)}
              >
                <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
                  {isSelected ? <View style={styles.radioDot} /> : null}
                </View>
                <View style={styles.radioTextContainer}>
                  <Text style={[styles.radioTitle, isSelected && styles.radioTitleSelected]}>
                    {type.title}
                  </Text>
                  <Text style={styles.radioDesc}>{type.desc}</Text>
                </View>
              </Pressable>
            );
          })}

          <Text style={[styles.fieldSectionLabel, { marginTop: 14 }]}>PERIODO DE CONSULTA</Text>
          <View style={styles.dateRangeRow}>
            <View style={styles.dateBox}>
              <Ionicons name="calendar-outline" size={12} color="#4338CA" />
              <TextInput style={styles.dateText} value={desde} onChangeText={setDesde} placeholder="AAAA-MM-DD" />
            </View>
            <Text style={styles.dateSeparator}>—</Text>
            <View style={styles.dateBox}>
              <Ionicons name="calendar-outline" size={12} color="#4338CA" />
              <TextInput style={styles.dateText} value={hasta} onChangeText={setHasta} placeholder="AAAA-MM-DD" />
            </View>
          </View>

          <PrimaryButton
            title="Generar Reporte"
            variant="primary"
            style={styles.generateBtn}
            onPress={handleGenerar}
          />

          {mensaje ? <Text style={styles.radioDesc}>{mensaje}</Text> : null}

          {resultado ? (
            <View>
              <Text style={styles.fieldSectionLabel}>RESULTADO ({filas.length} filas)</Text>
              {filas.length ? <Text style={styles.radioTitle}>{Object.keys(filas[0]).join('  •  ')}</Text> : null}
              <FlatList
                data={filas}
                keyExtractor={(f, i) => String(i)}
                scrollEnabled={false}
                renderItem={({ item: f }) => (
                  <Text style={styles.radioDesc}>{Object.values(f).join('  •  ')}</Text>
                )}
              />

            </View>
          ) : null}

          <View style={styles.exportRow}>
            <Pressable style={styles.exportBtn} onPress={() => exportar(false)}>
              <Ionicons name="document-text-outline" size={11} color="#4338CA" />
              <Text style={styles.exportBtnText}>Compartir resumen</Text>
            </Pressable>

            <Pressable style={styles.exportBtn} onPress={() => exportar(true)}>
              <Ionicons name="bar-chart-outline" size={11} color="#4338CA" />
              <Text style={styles.exportBtnText}>Exportar CSV (Excel)</Text>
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
  configCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    marginVertical: 8,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  fieldSectionLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    padding: 10,
    marginVertical: 4,
  },
  radioRowSelected: {
    borderColor: '#4338CA',
    backgroundColor: '#F5F3FF',
  },
  radioCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    marginRight: 10,
  },
  radioCircleSelected: {
    borderColor: '#4338CA',
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4338CA',
  },
  radioTextContainer: {
    flex: 1,
  },
  radioTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#111827',
  },
  radioTitleSelected: {
    color: '#4338CA',
  },
  radioDesc: {
    fontSize: 9.5,
    color: '#6B7280',
    marginTop: 2,
    lineHeight: 13,
  },
  dateRangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  dateBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  calendarIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  dateText: {
    fontSize: 10,
    color: '#374151',
    fontWeight: '600',
  },
  dateSeparator: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  generateBtn: {
    marginTop: 14,
    backgroundColor: '#4338CA',
    paddingVertical: 10,
  },
  exportRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  exportBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingVertical: 7,
    backgroundColor: '#FFFFFF',
  },
  exportIcon: {
    fontSize: 11,
    marginRight: 4,
  },
  exportBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#4B5563',
  },
});
