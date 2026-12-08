import React, { useCallback, useState } from 'react';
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
import FilterPills from '../components/FilterPills';
import { listarCategoriasAdmin, guardarCategoria, cambiarEstadoCategoria, eliminarCategoria } from '../services/adminService';
import { useFocusEffect } from 'expo-router';
import ConfirmarModal from '../components/ConfirmarModal';

export default function AdminCategoriasScreen() {
  const [categoriesData, setCategoriesData] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('Todas');
  const [formVisible, setFormVisible] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [porEliminar, setPorEliminar] = useState(null);

  const cargar = async () => setCategoriesData(await listarCategoriasAdmin(busqueda));

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [busqueda])
  );

  const categoryFilters = ['Todas', 'Activas', 'Inactivas'];
  const lista = categoriesData.filter(
    (c) => filtro === 'Todas' || (filtro === 'Activas' ? c.estado === 'Activa' : c.estado !== 'Activa')
  );

  const abrirFormulario = (cat) => {
    setEditandoId(cat ? cat.id_categoria : null);
    setNombre(cat ? cat.nombre : '');
    setDescripcion(cat ? cat.descripcion || '' : '');
    setFormVisible(true);
  };

  const ejecutar = async (accion) => {
    try {
      setMensaje(await accion());
      setFormVisible(false);
      cargar();
    } catch (error) {
      setMensaje(error.message);
    }
  };

  // Se llama desde el modal de confirmación
  const confirmarEliminar = () => {
    const id = porEliminar.id_categoria;
    setPorEliminar(null);
    ejecutar(() => eliminarCategoria(id));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Gestión de Categorías"
        showBack={false}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageSubtitle}>
          Organización del catálogo de categorías y áreas de conocimiento del Banco de Tiempo y Talento.
        </Text>

        <View style={styles.summaryBanner}>
          <View style={styles.summaryItem}>
            <Ionicons name="folder-outline" size={13} color="#4338CA" />
            <Text style={styles.summaryValue}>{categoriesData.filter((c) => c.estado === 'Activa').length}</Text>
            <Text style={styles.summaryLabel}>Categorías Activas</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Ionicons name="sparkles-outline" size={13} color="#4338CA" />
            <Text style={styles.summaryValue}>{categoriesData.reduce((t, c) => t + c.servicios, 0)}</Text>
            <Text style={styles.summaryLabel}>Servicios Asociados</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Ionicons name="extension-puzzle-outline" size={13} color="#4338CA" />
            <Text style={styles.summaryValue}>{categoriesData.reduce((t, c) => t + c.habilidades, 0)}</Text>
            <Text style={styles.summaryLabel}>Habilidades</Text>
          </View>
        </View>

        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={13} color="#4338CA" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar categoría..."
              placeholderTextColor="#9CA3AF"
              value={busqueda}
              onChangeText={setBusqueda}
            />
          </View>
          <Pressable style={styles.newCategoryBtn} onPress={() => abrirFormulario(null)}>
            <Text style={styles.newCategoryBtnText}>+ Nueva</Text>
          </Pressable>
        </View>

        {formVisible ? (
          <View style={styles.categoryCard}>
            <Text style={styles.categoryName}>{editandoId ? 'Editar categoría' : 'Nueva categoría'}</Text>
            <TextInput style={[styles.searchBar, styles.formInput]} placeholder="Nombre" placeholderTextColor="#9CA3AF" value={nombre} onChangeText={setNombre} />
            <TextInput style={[styles.searchBar, styles.formInput]} placeholder="Descripción" placeholderTextColor="#9CA3AF" value={descripcion} onChangeText={setDescripcion} />
            <View style={styles.actionsRow}>
              <Pressable style={styles.editBtn} onPress={() => setFormVisible(false)}>
                <Text style={styles.editBtnText}>Cancelar</Text>
              </Pressable>
              <Pressable style={styles.associateBtn} onPress={() => ejecutar(() => guardarCategoria(editandoId, nombre, descripcion))}>
                <Text style={styles.associateBtnText}>Guardar</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {mensaje ? <Text style={styles.pageSubtitle}>{mensaje}</Text> : null}

        <FilterPills options={categoryFilters} selected={filtro} onSelect={setFiltro} />

        <FlatList
          data={lista}
          keyExtractor={(cat) => cat.id_categoria.toString()}
          scrollEnabled={false}
          renderItem={({ item: cat }) => (
            <View style={styles.categoryCard}>
              <View style={styles.cardHeader}>
                <View style={styles.cardHeaderLeft}>
                  <View style={styles.folderIconCircle}>
                    <Ionicons name="folder-outline" size={14} color="#4338CA" />
                  </View>
                  <Text style={styles.categoryName}>{cat.nombre}</Text>
                </View>
                <View style={styles.highDemandBadge}>
                  <Text style={styles.highDemandText}>{cat.estado}</Text>
                </View>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statChip}>
                  <Text style={styles.statChipNumber}>{cat.servicios} servicios</Text>
                  <Text style={styles.statChipLabel}>Publicados</Text>
                </View>
                <View style={styles.statChip}>
                  <Text style={styles.statChipNumber}>{cat.habilidades} habilidades</Text>
                  <Text style={styles.statChipLabel}>{cat.usuarios} usuarios</Text>
                </View>
              </View>

              <Text style={styles.skillsTitle}>SERVICIOS ACTIVOS</Text>
              <View style={styles.skillsTagRow}>
                {cat.titulos.map((skill, i) => (
                  <View key={i} style={styles.skillPill}>
                    <Text style={styles.skillPillText}>{skill}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.actionsRow}>
                <Pressable style={styles.editBtn} onPress={() => abrirFormulario(cat)}>
                  <Text style={styles.editBtnText}>Editar</Text>
                </Pressable>
                <Pressable style={styles.editBtn} onPress={() => setPorEliminar(cat)}
  >
                  <Text style={styles.editBtnText}>Eliminar</Text>
                </Pressable>
                <Pressable
                  style={styles.associateBtn}
                  onPress={() => ejecutar(() => cambiarEstadoCategoria(cat.id_categoria, cat.estado === 'Activa' ? 'Inactiva' : 'Activa'))}
                >
                  <Text style={styles.associateBtnText}>{cat.estado === 'Activa' ? 'Desactivar' : 'Activar'}</Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      </ScrollView>

      <ConfirmarModal
        visible={porEliminar !== null}
        titulo="Confirmar eliminación"
        texto={`¿Seguro que deseas eliminar la categoría ${porEliminar ? porEliminar.nombre : ''}?`}
        onCancelar={() => setPorEliminar(null)}
        onConfirmar={confirmarEliminar}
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
  pageSubtitle: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
    marginVertical: 4,
    lineHeight: 14,
  },
  summaryBanner: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginVertical: 8,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryIcon: {
    fontSize: 13,
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '900',
    color: '#111827',
  },
  summaryLabel: {
    fontSize: 8.5,
    color: '#6B7280',
    marginTop: 2,
    textAlign: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#F3F4F6',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 4,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 8,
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
  newCategoryBtn: {
    backgroundColor: '#4338CA',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  newCategoryBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    marginVertical: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  folderIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  folderIcon: {
    fontSize: 14,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
  highDemandBadge: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  highDemandText: {
    color: '#B45309',
    fontSize: 9.5,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  statChip: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  statChipNumber: {
    fontSize: 11,
    fontWeight: '800',
    color: '#111827',
  },
  statChipLabel: {
    fontSize: 8.5,
    color: '#6B7280',
  },
  skillsTitle: {
    fontSize: 9,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  skillsTagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 10,
  },
  skillPill: {
    backgroundColor: '#EEF2FF',
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: 6,
  },
  skillPillText: {
    fontSize: 9.5,
    fontWeight: '600',
    color: '#4338CA',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  editBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  editBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#374151',
  },
  associateBtn: {
    flex: 1,
    backgroundColor: '#4338CA',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  associateBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  formInput: {
    marginTop: 8,
    paddingVertical: 8,
    fontSize: 12,
    color: '#111827',
  },
});
