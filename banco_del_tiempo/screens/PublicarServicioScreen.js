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
import FilterPills from '../components/FilterPills';
import { listarCategoriasActivas, listarMisServicios, guardarServicio, cambiarEstadoServicio } from '../services/catalogoService';
import { router } from 'expo-router';
import { useSesion } from '../context/SesionContext';

export default function PublicarServicioScreen() {
  const { usuario } = useSesion();
  const [editandoId, setEditandoId] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('');
  const [mostrarCategorias, setMostrarCategorias] = useState(false);
  const [descripcion, setDescripcion] = useState('');
  const [horas, setHoras] = useState('');
  const [categorias, setCategorias] = useState([]);
  const [misServicios, setMisServicios] = useState([]);
  const [mensaje, setMensaje] = useState('');

  const cargarServicios = async () => setMisServicios(await listarMisServicios(usuario.id_usuario));

  useEffect(() => {
    listarCategoriasActivas().then((lista) => setCategorias(lista.map((c) => c.nombre)));
    cargarServicios();
  }, []);

  const limpiar = () => {
    setEditandoId(null);
    setTitulo('');
    setCategoria('');
    setDescripcion('');
    setHoras('');
  };

  const handlePublicar = async () => {
    try {
      setMensaje(await guardarServicio(usuario.id_usuario, editandoId, titulo, categoria, descripcion, horas));
      limpiar();
      cargarServicios();
    } catch (error) {
      setMensaje(error.message);
    }
  };


  const handleEditar = (s) => {
    setEditandoId(s.id_servicio);
    setTitulo(s.titulo);
    setCategoria(s.categoria);
    setDescripcion(s.descripcion);
    setHoras(String(s.horas_disponibles));
    setMensaje('Editando: modifica los campos y presiona Guardar cambios.');
  };

  const handleEstado = async (s, estado) => {
    await cambiarEstadoServicio(s.id_servicio, estado);
    setMensaje(`Servicio "${s.titulo}" ahora está ${estado.toLowerCase()}.`);
    cargarServicios();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Publicar Servicio"
        showBack={true}
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.introSection}>
          <Text style={styles.introTitle}>{editandoId ? 'Modifica tu servicio' : 'Crea tu nuevo servicio'}</Text>
          <Text style={styles.introDesc}>
            Completa los campos principales para compartir tu conocimiento con la comunidad.
          </Text>
        </View>

        <View style={styles.fieldContainer}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>NOMBRE DEL SERVICIO</Text>
            <Text style={styles.counter}>{titulo.length}/50 carac.</Text>
          </View>
          <TextInput
            style={styles.textInput}
            placeholder="Ej. Introducción a Python, Modelado 3D, etc."
            placeholderTextColor="#9CA3AF"
            value={titulo}
            onChangeText={setTitulo}
            maxLength={50}
          />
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
                setMostrarCategorias(false);
              }}
            />
          ) : null}
        </View>

        <View style={styles.fieldContainer}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>DESCRIPCIÓN</Text>
            <Text style={styles.counter}>{descripcion.length}/500</Text>
          </View>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            placeholder="Explica qué aprenderán tus alumnos, metodología de clase, requisitos previos o estructura..."
            placeholderTextColor="#9CA3AF"
            multiline={true}
            numberOfLines={4}
            value={descripcion}
            onChangeText={setDescripcion}
            maxLength={500}
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>DURACIÓN (HORAS)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Ej. 2"
            placeholderTextColor="#9CA3AF"
            keyboardType="numeric"
            value={horas}
            onChangeText={setHoras}
          />
        </View>

        {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}

        <PrimaryButton
          title={editandoId ? 'Guardar cambios' : 'Generar y Publicar'}
          icon="arrow-forward"
          variant="primary"
          style={styles.publishBtn}
          onPress={handlePublicar}
        />

        <Pressable style={styles.draftBtn} onPress={() => (editandoId ? limpiar() : router.back())}>
          <Text style={styles.draftBtnText}>Cancelar</Text>
        </Pressable>

        <Text style={[styles.introTitle, { marginTop: 20 }]}>Mis servicios ({misServicios.length})</Text>
        <FlatList
          data={misServicios}
          keyExtractor={(s) => s.id_servicio.toString()}
          scrollEnabled={false}
          renderItem={({ item: s }) => (
            <View style={styles.servicioCard}>
              <Text style={styles.servicioTitulo}>{s.titulo}</Text>
              <Text style={styles.servicioMeta}>
                {s.categoria} • {s.horas_disponibles} hrs • {s.estado} • {s.solicitudes} solicitudes
              </Text>
              {s.estado !== 'Retirado' ? (
                <View style={styles.accionesRow}>
                  <Pressable style={styles.accionBtn} onPress={() => handleEditar(s)}>
                    <Text style={styles.accionBtnText}>Editar</Text>
                  </Pressable>
                  <Pressable
                    style={styles.accionBtn}
                    onPress={() => handleEstado(s, s.estado === 'Pausado' ? 'Disponible' : 'Pausado')}
                  >
                    <Text style={styles.accionBtnText}>{s.estado === 'Pausado' ? 'Reactivar' : 'Pausar'}</Text>
                  </Pressable>
                  <Pressable style={styles.accionBtn} onPress={() => handleEstado(s, 'Retirado')}>
                    <Text style={styles.accionBtnText}>Retirar</Text>
                  </Pressable>
                </View>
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
  introSection: {
    marginVertical: 12,
  },
  introTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
  },
  introDesc: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
    lineHeight: 15,
  },
  fieldContainer: {
    marginVertical: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
    letterSpacing: 0.5,
  },
  counter: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 12,
    color: '#111827',
  },
  textArea: {
    minHeight: 85,
    textAlignVertical: 'top',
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
  uploadBox: {
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginVertical: 12,
  },
  plusCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  plusIcon: {
    fontSize: 18,
    color: '#4338CA',
    fontWeight: '700',
  },
  uploadTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
  },
  uploadSubtitle: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 2,
  },
  publishBtn: {
    marginTop: 10,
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
  mensaje: {
    fontSize: 12,
    color: '#4338CA',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
  servicioCard: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
    backgroundColor: '#FFFFFF',
  },
  servicioTitulo: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  servicioMeta: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 4,
  },
  accionesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  accionBtn: {
    flex: 1,
    paddingVertical: 7,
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
