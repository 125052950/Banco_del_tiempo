import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TextInput,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HeaderBar from '../components/HeaderBar';
import WalletCard from '../components/WalletCard';
import PrimaryButton from '../components/PrimaryButton';
import FilterPills from '../components/FilterPills';
import { obtenerUsuario } from '../services/usuarioService';
import { listarCategoriasActivas, listarServiciosPorCategoria } from '../services/catalogoService';
import { solicitarServicio } from '../services/intercambioService';
import { router, useLocalSearchParams } from 'expo-router';
import { useSesion } from '../context/SesionContext';

export default function SolicitarClaseScreen() {
  const { usuario } = useSesion();
  const params = useLocalSearchParams();
  const [selectedDuration, setSelectedDuration] = useState('1.0');
  const [categorias, setCategorias] = useState([]);
  const [categoria, setCategoria] = useState(params.categoria || '');
  const [mostrarCategorias, setMostrarCategorias] = useState(false);
  const [servicios, setServicios] = useState([]);
  // Los parámetros de la ruta llegan como texto, por eso se convierte a número
  const [idServicio, setIdServicio] = useState(params.idServicio ? Number(params.idServicio) : null);
  const [saldo, setSaldo] = useState(0);
  const [mensaje, setMensaje] = useState('');

  const durationOptions = [
    { id: '1.0', label: '1.0 hr', cost: '1 crédito' },
    { id: '1.5', label: '1.5 hrs', cost: '1.5 créditos' },
    { id: '2.0', label: '2.0 hrs', cost: '2 créditos' },
  ];

  useEffect(() => {
    listarCategoriasActivas().then((lista) => setCategorias(lista.map((c) => c.nombre)));
    obtenerUsuario(usuario.id_usuario).then((u) => setSaldo(u.disponibles));
  }, []);

  // Al elegir categoría se cargan los servicios disponibles de esa categoría
  useEffect(() => {
    if (categoria) {
      listarServiciosPorCategoria(usuario.id_usuario, categoria).then(setServicios);
    }
  }, [categoria]);

  const nombreServicio = (s) => `${s.titulo} • ${s.oferente} (${s.horas_disponibles} hrs)`;
  const seleccionado = servicios.find((s) => s.id_servicio === idServicio);

  const handleSolicitar = async () => {
    try {
      setMensaje(await solicitarServicio(usuario.id_usuario, idServicio, parseFloat(selectedDuration)));
      setSaldo((await obtenerUsuario(usuario.id_usuario)).disponibles);
    } catch (error) {
      setMensaje(error.message);
    }
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Solicitar Clase"
        showBack={true}
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <WalletCard hours={saldo.toFixed(1)} equivalence="1 hr = 1 crédito" />

        <View style={styles.heroBox}>
          <View style={styles.heroHeader}>
            <Ionicons name="sparkles-outline" size={14} color="#4338CA" />
            <Text style={styles.heroTitle}>Encuentra tu curso ideal</Text>
          </View>
          <Text style={styles.heroDesc}>
            Completa los datos para solicitar un curso a la comunidad mediante intercambio de tiempo.
          </Text>
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>CATEGORÍA</Text>
          <Pressable style={styles.dropdownSelector} onPress={() => setMostrarCategorias(!mostrarCategorias)}>
            <Text style={styles.dropdownPlaceholder}>{categoria || 'Selecciona la especialidad'}</Text>
            <Ionicons name="chevron-down" size={16} color="#6B7280" />
          </Pressable>
          {mostrarCategorias ? (
            <FilterPills
              options={categorias}
              selected={categoria}
              onSelect={(c) => {
                setCategoria(c);
                setIdServicio(null);
                setMostrarCategorias(false);
              }}
            />
          ) : null}
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>SERVICIO</Text>
          {servicios.length === 0 ? (
            <Text style={styles.noticeText}>
              {categoria ? 'No hay servicios disponibles en esta categoría.' : 'Primero elige una categoría.'}
            </Text>
          ) : (
            <FilterPills
              options={servicios.map(nombreServicio)}
              selected={seleccionado ? nombreServicio(seleccionado) : ''}
              onSelect={(texto) => setIdServicio(servicios.find((s) => nombreServicio(s) === texto).id_servicio)}
            />
          )}
        </View>

        <View style={styles.fieldContainer}>
          <View style={styles.durationHeaderRow}>
            <View style={styles.durationTitleRow}>
              <Ionicons name="time-outline" size={12} color="#4338CA" />
              <Text style={styles.label}>DURACIÓN ESTIMADA</Text>
            </View>
            <Text style={styles.costIndicator}>
              Costo: {selectedDuration === '1.0' ? '1.0 crédito' : selectedDuration === '1.5' ? '1.5 créditos' : '2.0 créditos'}
            </Text>
          </View>

          <View style={styles.durationOptionsRow}>
            {durationOptions.map((opt) => {
              const isSelected = selectedDuration === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  style={[styles.durationCard, isSelected && styles.durationCardActive]}
                  onPress={() => setSelectedDuration(opt.id)}
                >
                  <Text style={[styles.durationLabel, isSelected && styles.durationLabelActive]}>
                    {opt.label}
                  </Text>
                  <Text style={[styles.durationCost, isSelected && styles.durationCostActive]}>
                    {opt.cost}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.noticeBox}>
          <Text style={styles.noticeTitle}>ℹ️ IMPORTANTE:</Text>
          <Text style={styles.noticeText}>
            Recuerda que 1 hora de asesoría = 1 crédito deducido de tu billetera de tiempo al finalizar la sesión.
          </Text>
        </View>

        {mensaje ? <Text style={styles.noticeTitle}>{mensaje}</Text> : null}

        <PrimaryButton
          title="Generar Solicitud"
          icon="arrow-forward"
          variant="primary"
          style={styles.submitBtn}
          onPress={handleSolicitar}
        />

        <Pressable style={styles.draftBtn} onPress={() => router.back()}>
          <Text style={styles.draftBtnText}>Cancelar</Text>
        </Pressable>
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
  heroBox: {
    backgroundColor: '#EEF2FF',
    borderRadius: 14,
    padding: 14,
    marginVertical: 10,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  heroIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  heroTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#312E81',
  },
  heroDesc: {
    fontSize: 11,
    color: '#4338CA',
    lineHeight: 15,
  },
  fieldContainer: {
    marginVertical: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  dropdownSelector: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownPlaceholder: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  chevronIcon: {
    fontSize: 16,
    color: '#6B7280',
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12,
    color: '#111827',
  },
  durationHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  durationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clockIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  costIndicator: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4338CA',
  },
  durationOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  durationCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  durationCardActive: {
    backgroundColor: '#EEF2FF',
    borderColor: '#4338CA',
  },
  durationLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
  },
  durationLabelActive: {
    color: '#4338CA',
  },
  durationCost: {
    fontSize: 9.5,
    color: '#6B7280',
    marginTop: 2,
  },
  durationCostActive: {
    color: '#4338CA',
    fontWeight: '600',
  },
  noticeBox: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 10,
    padding: 10,
    marginVertical: 10,
  },
  noticeTitle: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#166534',
    marginBottom: 2,
  },
  noticeText: {
    fontSize: 10,
    color: '#15803D',
    lineHeight: 14,
  },
  submitBtn: {
    marginTop: 8,
    backgroundColor: '#4338CA',
  },
  draftBtn: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 6,
    backgroundColor: '#FFFFFF',
  },
  draftBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
  },
});
