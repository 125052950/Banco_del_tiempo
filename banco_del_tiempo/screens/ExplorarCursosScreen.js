import React, { useCallback, useEffect, useState } from 'react';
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
import WalletCard from '../components/WalletCard';
import FilterPills from '../components/FilterPills';
import ServiceCard from '../components/ServiceCard';
import { obtenerUsuario } from '../services/usuarioService';
import { listarCategoriasActivas, explorarServicios, idsFavoritos, alternarFavorito } from '../services/catalogoService';
import { router, useFocusEffect } from 'expo-router';
import { useSesion } from '../context/SesionContext';

export default function ExplorarCursosScreen() {
  const { usuario } = useSesion();
  const [categories, setCategories] = useState(['Todos']);
  const [categoria, setCategoria] = useState('Todos');
  const [orden, setOrden] = useState('Más recientes');
  const [busqueda, setBusqueda] = useState('');
  const [servicios, setServicios] = useState([]);
  const [favoritos, setFavoritos] = useState([]);
  const [saldo, setSaldo] = useState(0);

  const ordenes = ['Más recientes', 'Mejor calificados', 'Menor duración'];

  // Al regresar del detalle se actualizan el saldo y los favoritos
  useFocusEffect(
    useCallback(() => {
      listarCategoriasActivas().then((lista) => setCategories(['Todos', ...lista.map((c) => c.nombre)]));
      obtenerUsuario(usuario.id_usuario).then((u) => setSaldo(u.disponibles));
      idsFavoritos(usuario.id_usuario).then(setFavoritos);
    }, [])
  );


  // Se vuelve a consultar cada vez que cambia la búsqueda, la categoría o el orden
  useEffect(() => {
    explorarServicios(usuario.id_usuario, busqueda, categoria, orden).then(setServicios);
  }, [busqueda, categoria, orden]);

  const handleFavorito = async (idServicio) => {
    await alternarFavorito(usuario.id_usuario, idServicio);
    setFavoritos(await idsFavoritos(usuario.id_usuario));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Explorar Cursos"
        showBack={true}
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <WalletCard hours={saldo.toFixed(1)} equivalence="1 hr = 1 crédito" />

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={14} color="#4338CA" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar curso, software, categoría..."
            placeholderTextColor="#9CA3AF"
            value={busqueda}
            onChangeText={setBusqueda}
          />
          <Pressable style={styles.clearBtn} onPress={() => setBusqueda('')}>
            <Ionicons name="close" size={12} color="#9CA3AF" />
          </Pressable>
        </View>

        <FilterPills options={categories} selected={categoria} onSelect={setCategoria} />
        <FilterPills options={ordenes} selected={orden} onSelect={setOrden} />

        <View style={styles.promptBanner}>
          <Text style={styles.promptTitle}>¿No encuentras tu curso de interés?</Text>
          <Text style={styles.promptSubtitle}>
            Solicita un servicio según tu nivel y presupuesto
          </Text>
          <Pressable style={styles.customRequestBtn} onPress={() => router.push('/solicitar-clase')}>
            <Text style={styles.customRequestBtnText}>Solicitar a medida</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Servicios Disponibles ({servicios.length})</Text>

        {servicios.length === 0 ? (
          <Text style={styles.promptSubtitle}>No se encontraron servicios con esa búsqueda.</Text>
        ) : null}

        <FlatList
          data={servicios}
          keyExtractor={(s) => s.id_servicio.toString()}
          extraData={favoritos}
          scrollEnabled={false}
          renderItem={({ item: s }) => (
            <ServiceCard
              authorName={s.oferente}
              authorRole={s.categoria}
              rating={s.promedio ? String(s.promedio) : 'Nuevo'}
              reviewsCount={`${s.total_resenas} reseñas`}
              title={s.titulo}
              description={s.descripcion}
              duration={`${s.horas_disponibles} Horas`}
              credits={`${s.horas_disponibles} créditos`}
              buttonText="Ver detalle"
              onActionPress={() => router.push({ pathname: '/detalle-servicio', params: { idServicio: s.id_servicio } })}
              isFavorite={favoritos.includes(s.id_servicio)}
              onFavoritePress={() => handleFavorito(s.id_servicio)}
            />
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
    paddingBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 10,
    marginVertical: 6,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 9,
    fontSize: 12,
    color: '#111827',
  },
  clearBtn: {
    padding: 4,
  },
  clearIcon: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  promptBanner: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 14,
    padding: 14,
    marginVertical: 10,
    alignItems: 'center',
  },
  promptTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#1E3A8A',
    marginBottom: 2,
    textAlign: 'center',
  },
  promptSubtitle: {
    fontSize: 10.5,
    color: '#3B82F6',
    textAlign: 'center',
    marginBottom: 8,
  },
  customRequestBtn: {
    backgroundColor: '#4338CA',
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 16,
  },
  customRequestBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
    marginTop: 10,
    marginBottom: 6,
  },
});
