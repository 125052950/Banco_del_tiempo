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
import { listarUsuariosAdmin, cambiarEstadoUsuario, asignarContrasena } from '../services/adminService';
import { useFocusEffect } from 'expo-router';

export default function AdminUsuariosScreen() {
  const [selectedTab, setSelectedTab] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [usuarios, setUsuarios] = useState([]);
  const [abierto, setAbierto] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [motivo, setMotivo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [abiertoContrasena, setAbiertoContrasena] = useState(null);
  const [nuevaContrasena, setNuevaContrasena] = useState('');

  const cargar = async () => setUsuarios(await listarUsuariosAdmin(busqueda, selectedTab));

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [busqueda, selectedTab])
  );

  // RF-12 / RF-12.2: activar, desactivar o suspender con motivo
  const handleEstado = async (u, estado) => {
    try {
      setMensaje(await cambiarEstadoUsuario(u.id_usuario, estado, motivo));
      setMotivo('');
      setAbierto(null);
      cargar();
    } catch (error) {
      setMensaje(error.message);
    }
  };

  // El administrador asigna una contraseña nueva al usuario que la olvidó
  const handleContrasena = async (u) => {
    try {
      setMensaje(await asignarContrasena(u.id_usuario, nuevaContrasena));
      setNuevaContrasena('');
      setAbiertoContrasena(null);
    } catch (error) {
      setMensaje(error.message);
    }
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Administración de Usuarios"
        showBack={false}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageSubtitle}>Auditoría general de usuarios</Text>

        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={13} color="#4338CA" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar por nombre, correo..."
              placeholderTextColor="#9CA3AF"
              value={busqueda}
              onChangeText={setBusqueda}
            />
          </View>
        </View>

        <View style={styles.filterTabsRow}>
          <Pressable
            style={[styles.filterTab, selectedTab === 'todos' && styles.filterTabActive]}
            onPress={() => setSelectedTab('todos')}
          >
            <Text style={[styles.filterTabText, selectedTab === 'todos' && styles.filterTabTextActive]}>
              Todos
            </Text>
          </Pressable>

          <Pressable
            style={[styles.filterTab, selectedTab === 'activos' && styles.filterTabActive]}
            onPress={() => setSelectedTab('activos')}
          >
            <Text style={[styles.filterTabText, selectedTab === 'activos' && styles.filterTabTextActive]}>
              Activos
            </Text>
          </Pressable>

          <Pressable
            style={[styles.filterTab, selectedTab === 'reportes' && styles.filterTabActive]}
            onPress={() => setSelectedTab('reportes')}
          >
            <Text style={[styles.filterTabText, selectedTab === 'reportes' && styles.filterTabTextActive]}>
              Con Reportes / Malas R.
            </Text>
          </Pressable>
        </View>

        {mensaje ? <Text style={styles.alertTitle}>{mensaje}</Text> : null}

        <FlatList
          data={usuarios}
          keyExtractor={(u) => u.id_usuario.toString()}
          extraData={[abierto, abiertoContrasena, detalle, motivo, nuevaContrasena]}
          scrollEnabled={false}
          renderItem={({ item: u }) => {
            const conAlerta = u.estado !== 'Activo' || u.reportes > 0 || u.malas > 0;
            return (
              <View key={u.id_usuario} style={[styles.userCard, conAlerta && styles.userCardWarning]}>
                <View style={styles.cardHeader}>
                  <View style={styles.avatarRow}>
                    <View style={styles.avatarCircle}>
                      <Ionicons name="person" size={16} color="#4338CA" />
                    </View>
                    <View>
                      <Text style={styles.userName}>{u.nombre}</Text>
                      <Text style={styles.userCareer}>{u.correo}</Text>
                    </View>
                  </View>
                  <View style={u.estado === 'Activo' ? styles.statusPillClean : styles.statusPillWarning}>
                    <Text style={u.estado === 'Activo' ? styles.statusPillCleanText : styles.statusPillWarningText}>
                      {u.estado}
                    </Text>
                  </View>
                </View>

                <View style={styles.metricsRow}>
                  <View style={styles.metricBadgePurple}>
                    <Text style={styles.metricLabel}>Créditos Actuales:</Text>
                    <Text style={styles.metricValue}>{u.creditos.toFixed(1)} hrs</Text>
                  </View>

                  <View style={styles.metricBadgeGray}>
                    <Text style={styles.metricLabel}>Servicios:</Text>
                    <Text style={styles.metricValueGray}>{u.publicados} Publ. • {u.solicitados} Solic.</Text>
                  </View>
                </View>

                {u.reportes > 0 || u.malas > 0 || u.motivo_estado ? (
                  <View style={styles.alertBox}>
                    <Text style={styles.alertTitle}><Ionicons name="warning-outline" size={12} /> {u.reportes} reportes • {u.malas} malas reseñas</Text>
                    {u.motivo_estado ? <Text style={styles.alertDesc}>Motivo: {u.motivo_estado}</Text> : null}
                  </View>
                ) : null}

                {detalle === u.id_usuario ? (
                  <View style={styles.alertBox}>
                    <Text style={styles.alertDesc}>Teléfono: {u.telefono || 'N/D'} • Registro: {u.fecha_registro}</Text>
                    <Text style={styles.alertDesc}>Intercambios completados: {u.intercambios}</Text>
                    <Text style={styles.alertDesc}>Créditos reservados: {u.creditos_reservados}</Text>
                    <Text style={styles.alertDesc}>Calificación promedio: {u.promedio || 'Sin reseñas'}</Text>
                  </View>
                ) : null}

                {abierto === u.id_usuario ? (
                  <View>
                    <TextInput
                      style={[styles.searchBar, styles.searchInput]}
                      placeholder="Motivo del cambio (obligatorio para suspender o desactivar)"
                      placeholderTextColor="#9CA3AF"
                      value={motivo}
                      onChangeText={setMotivo}
                    />
                    <View style={styles.actionsRow}>
                      <Pressable style={styles.editBtn} onPress={() => handleEstado(u, 'Activo')}>
                        <Text style={styles.editBtnText}>Activar</Text>
                      </Pressable>
                      <Pressable style={styles.editBtn} onPress={() => handleEstado(u, 'Inactivo')}>
                        <Text style={styles.editBtnText}>Desactivar</Text>
                      </Pressable>
                      <Pressable style={styles.dangerDetailBtn} onPress={() => handleEstado(u, 'Suspendido')}>
                        <Text style={styles.dangerDetailBtnText}>Suspender</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}

                {abiertoContrasena === u.id_usuario ? (
                  <View>
                    <TextInput
                      style={[styles.searchBar, styles.searchInput]}
                      placeholder="Nueva contraseña (mínimo 8 caracteres y un número)"
                      placeholderTextColor="#9CA3AF"
                      value={nuevaContrasena}
                      onChangeText={setNuevaContrasena}
                      autoCapitalize="none"
                    />
                    <View style={styles.actionsRow}>
                      <Pressable style={styles.editBtn} onPress={() => handleContrasena(u)}>
                        <Text style={styles.editBtnText}>Guardar Contraseña</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}

                <View style={styles.actionsRow}>
                  <Pressable style={styles.editBtn} onPress={() => setAbierto(abierto === u.id_usuario ? null : u.id_usuario)}>
                    <Text style={styles.editBtnText}>Cambiar Estatus</Text>
                  </Pressable>

                  <Pressable style={styles.historyBtn} onPress={() => setDetalle(detalle === u.id_usuario ? null : u.id_usuario)}>
                    <Text style={styles.historyBtnText}>Ver Historial</Text>
                  </Pressable>

                  <Pressable style={styles.editBtn} onPress={() => setAbiertoContrasena(abiertoContrasena === u.id_usuario ? null : u.id_usuario)}>
                    <Text style={styles.editBtnText}>Contraseña</Text>
                  </Pressable>
                </View>
              </View>
            );
          }}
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
    fontSize: 10.5,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 6,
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
  newUserBtn: {
    backgroundColor: '#4338CA',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  newUserBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  filterTabsRow: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 8,
  },
  filterTab: {
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  filterTabActive: {
    backgroundColor: '#4338CA',
  },
  filterTabText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#4B5563',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  userCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    marginVertical: 6,
  },
  userCardWarning: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FFFBFB',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  avatarIcon: {
    fontSize: 16,
  },
  userName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#111827',
  },
  userCareer: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 1,
  },
  statusPillClean: {
    backgroundColor: '#EFF6FF',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  statusPillCleanText: {
    color: '#2563EB',
    fontSize: 9.5,
    fontWeight: '700',
  },
  statusPillWarning: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  statusPillWarningText: {
    color: '#DC2626',
    fontSize: 9.5,
    fontWeight: '700',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 8,
  },
  metricBadgePurple: {
    flex: 1,
    backgroundColor: '#EEF2FF',
    padding: 6,
    borderRadius: 8,
  },
  metricBadgeDanger: {
    flex: 1,
    backgroundColor: '#FEE2E2',
    padding: 6,
    borderRadius: 8,
  },
  metricBadgeGray: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 6,
    borderRadius: 8,
  },
  metricLabel: {
    fontSize: 9,
    color: '#6B7280',
  },
  metricLabelDanger: {
    fontSize: 9,
    color: '#DC2626',
  },
  metricValue: {
    fontSize: 11,
    fontWeight: '800',
    color: '#4338CA',
    marginTop: 1,
  },
  metricValueDanger: {
    fontSize: 11,
    fontWeight: '800',
    color: '#DC2626',
    marginTop: 1,
  },
  metricValueGray: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#374151',
    marginTop: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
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
  historyBtn: {
    flex: 1,
    backgroundColor: '#4338CA',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  historyBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  alertBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 8,
    marginVertical: 6,
  },
  alertTitle: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#B91C1C',
  },
  alertDesc: {
    fontSize: 9.5,
    color: '#991B1B',
    marginTop: 2,
    lineHeight: 13,
  },
  dangerDetailBtn: {
    backgroundColor: '#991B1B',
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
    marginTop: 4,
  },
  dangerDetailBtnText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
  },
});