import React, { useCallback, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Pressable,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HeaderBar from '../components/HeaderBar';
import WalletCard from '../components/WalletCard';
import FilterPills from '../components/FilterPills';
import { obtenerUsuario } from '../services/usuarioService';
import { listarFavoritos, alternarFavorito } from '../services/catalogoService';
import { router, useFocusEffect } from 'expo-router';
import { useSesion } from '../context/SesionContext';

export default function FavoritosScreen() {
  const { usuario } = useSesion();
  const [favoritesList, setFavoritesList] = useState([]);
  const [filtro, setFiltro] = useState('Todos');
  const [saldo, setSaldo] = useState(0);

  const cargar = async () => setFavoritesList(await listarFavoritos(usuario.id_usuario));

  // Se recarga cada vez que se abre la pestaña (por si se agregó un favorito en otra pantalla)
  useFocusEffect(
    useCallback(() => {
      cargar();
      obtenerUsuario(usuario.id_usuario).then((u) => setSaldo(u.disponibles));
    }, [])
  );


  // RF-06.1: filtro por categoría
  const categorias = [...new Set(favoritesList.map((f) => f.categoria))];
  const filterOptions = ['Todos', ...categorias];
  const lista = favoritesList.filter((f) => filtro === 'Todos' || f.categoria === filtro);

  const quitar = async (idServicio) => {
    await alternarFavorito(usuario.id_usuario, idServicio);
    cargar();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Favoritos"
        showBack={true}
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <WalletCard hours={saldo.toFixed(1)} equivalence="1 hr = 1 crédito" />

        <FilterPills options={filterOptions} selected={filtro} onSelect={setFiltro} />

        <View style={styles.listContainer}>
          {lista.length === 0 ? (
            <Text style={styles.courseDesc}>Aún no tienes favoritos. Agrégalos con el corazón en Explorar.</Text>
          ) : null}
          <FlatList
            data={lista}
            keyExtractor={(item) => item.id_servicio.toString()}
            scrollEnabled={false}
            renderItem={({ item }) => {
              // RF-06.2: aviso cuando el servicio ya no está disponible
              const disponible = item.estado === 'Disponible' && item.estado_oferente === 'Activo';
              return (
                <View style={styles.favoriteCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.categoryAndRating}>
                      <View style={styles.categoryBadge}>
                        <Text style={styles.categoryBadgeText}>{item.categoria}</Text>
                      </View>
                      <View style={styles.ratingBadge}>
                        <Ionicons name="star" size={11} color="#F59E0B" />
                        <Text style={styles.ratingText}>{item.promedio || 'Nuevo'}</Text>
                      </View>
                    </View>

                    <Pressable onPress={() => quitar(item.id_servicio)}>
                      <Ionicons name="heart" size={16} color="#4338CA" />
                    </Pressable>
                  </View>

                  <Text style={styles.courseTitle}>{item.titulo}</Text>
                  <Text style={styles.courseDesc} numberOfLines={2}>
                    {disponible ? item.descripcion : `No disponible: el servicio está ${item.estado.toLowerCase()} o el oferente está inactivo.`}
                  </Text>

                  <View style={styles.cardFooter}>
                    <View style={styles.durationPill}>
                      <Ionicons name="time-outline" size={10} color="#4338CA" />
                      <Text style={styles.durationText}>{item.horas_disponibles} hrs • {item.oferente}</Text>
                    </View>

                    <Pressable
                      style={[
                        styles.actionBtn,
                        disponible ? styles.solicitarBtn : styles.continueBtn,
                      ]}
                      onPress={() => (disponible ? router.push({ pathname: '/detalle-servicio', params: { idServicio: item.id_servicio } }) : quitar(item.id_servicio))}
                    >
                      <Text
                        style={[
                          styles.actionBtnText,
                          disponible ? styles.solicitarBtnText : styles.continueBtnText,
                        ]}
                      >
                        {disponible ? 'Solicitar' : 'Quitar'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            }}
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
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  listContainer: {
    marginTop: 8,
  },
  favoriteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryAndRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: '#EEF2FF',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginRight: 6,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4338CA',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    fontSize: 11,
    color: '#F59E0B',
    marginRight: 2,
  },
  ratingText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1F2937',
  },
  heartIcon: {
    fontSize: 16,
  },
  courseTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  courseDesc: {
    fontSize: 10.5,
    color: '#6B7280',
    lineHeight: 14,
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  durationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  clockIcon: {
    fontSize: 10,
    marginRight: 4,
  },
  durationText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#4B5563',
  },
  actionBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  continueBtn: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  continueBtnText: {
    color: '#4338CA',
    fontSize: 11,
    fontWeight: '700',
  },
  solicitarBtn: {
    backgroundColor: '#4338CA',
  },
  solicitarBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
