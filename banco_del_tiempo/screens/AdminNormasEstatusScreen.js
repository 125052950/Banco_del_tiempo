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
import {
  listarReportesUsuarios,
  listarNormas,
  guardarNorma,
  resumenEstatus,
  cambiarEstadoUsuario,
  atenderReporte,
} from '../services/adminService';
import { router, useFocusEffect } from 'expo-router';

export default function AdminNormasEstatusScreen() {
  const [selectedTab, setSelectedTab] = useState('reportes');
  const [busqueda, setBusqueda] = useState('');
  const [incidents, setIncidents] = useState([]);
  const [normas, setNormas] = useState([]);
  const [estatus, setEstatus] = useState([]);
  const [formVisible, setFormVisible] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargar = async () => {
    setIncidents(await listarReportesUsuarios(busqueda));
    setNormas(await listarNormas());
    setEstatus(await resumenEstatus());
  };

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [busqueda])
  );

  const abrirFormulario = (norma) => {
    setSelectedTab('todos');
    setEditandoId(norma ? norma.id_norma : null);
    setTitulo(norma ? norma.titulo : '');
    setDescripcion(norma ? norma.descripcion : '');
    setFormVisible(true);
  };

  const handleGuardarNorma = async () => {
    try {
      setMensaje(await guardarNorma(editandoId, titulo, descripcion));
      setFormVisible(false);
      cargar();
    } catch (error) {
      setMensaje(error.message);
    }
  };

  const handleSuspender = async (item) => {
    try {
      setMensaje(await cambiarEstadoUsuario(item.id_reportado, 'Suspendido', item.motivo));
      await atenderReporte(item.id_reporte);
      cargar();
    } catch (error) {
      setMensaje(error.message);
    }
  };


  const handleDescartar = async (item) => {
    await atenderReporte(item.id_reporte);
    setMensaje('Reporte revisado y descartado.');
    cargar();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Normas y Estatus"
        showBack={true}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageSubtitle}>
          Normas de la comunidad, estatus del sistema y usuarios reportados
        </Text>

        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={13} color="#4338CA" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar por usuario, reporte..."
              placeholderTextColor="#9CA3AF"
              value={busqueda}
              onChangeText={setBusqueda}
            />
          </View>
          <Pressable style={styles.newBtn} onPress={() => abrirFormulario(null)}>
            <Text style={styles.newBtnText}>+ Nueva</Text>
          </Pressable>
        </View>

        <View style={styles.tabsRow}>
          <Pressable
            style={[styles.tab, selectedTab === 'todos' && styles.tabActive]}
            onPress={() => setSelectedTab('todos')}
          >
            <Text style={[styles.tabText, selectedTab === 'todos' && styles.tabTextActive]}>
              Normas ({normas.length})
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tab, selectedTab === 'activas' && styles.tabActive]}
            onPress={() => setSelectedTab('activas')}
          >
            <Text style={[styles.tabText, selectedTab === 'activas' && styles.tabTextActive]}>
              Estatus
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tab, selectedTab === 'reportes' && styles.tabActive]}
            onPress={() => setSelectedTab('reportes')}
          >
            <Text style={[styles.tabText, selectedTab === 'reportes' && styles.tabTextActive]}>
              Con Reportes ({incidents.length})
            </Text>
          </Pressable>
        </View>

        {mensaje ? <Text style={styles.pageSubtitle}>{mensaje}</Text> : null}

        {selectedTab === 'todos' && formVisible ? (
          <View style={styles.incidentCard}>
            <Text style={styles.userName}>{editandoId ? 'Editar norma' : 'Nueva norma'}</Text>
            <TextInput style={[styles.searchBar, styles.formInput]} placeholder="Título" placeholderTextColor="#9CA3AF" value={titulo} onChangeText={setTitulo} />
            <TextInput style={[styles.searchBar, styles.formInput]} placeholder="Descripción" placeholderTextColor="#9CA3AF" value={descripcion} onChangeText={setDescripcion} multiline={true} />
            <View style={styles.actionsRow}>
              <Pressable style={styles.approveBtn} onPress={() => setFormVisible(false)}>
                <Text style={styles.approveBtnText}>Cancelar</Text>
              </Pressable>
              <Pressable style={styles.suspendBtn} onPress={handleGuardarNorma}>
                <Text style={styles.suspendBtnText}>Guardar</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {selectedTab === 'todos'
          ? <FlatList
            data={normas}
            keyExtractor={(n) => n.id_norma.toString()}
            scrollEnabled={false}
            renderItem={({ item: n }) => (
                <View style={styles.incidentCard}>
                  <Text style={styles.userName}>{n.titulo}</Text>
                  <Text style={styles.userCareer}>Actualizada: {n.fecha_actualizacion}</Text>
                  <View style={styles.quoteBox}>
                    <Text style={styles.quoteText}>{n.descripcion}</Text>
                  </View>
                  <View style={styles.actionsRow}>
                    <Pressable style={styles.historyBtn} onPress={() => abrirFormulario(n)}>
                      <Text style={styles.historyBtnText}>Editar</Text>
                    </Pressable>
                  </View>
                </View>
            )}
          />
          : null}

        {selectedTab === 'activas'
          ? <FlatList
            data={estatus}
            keyExtractor={(grupo) => grupo.titulo}
            scrollEnabled={false}
            renderItem={({ item: grupo }) => (
                <View style={styles.incidentCard}>
                  <Text style={styles.userName}>{grupo.titulo}</Text>
                  {grupo.estados.map((e) => (
                    <Text key={e.estado} style={styles.userCareer}>
                      {e.estado}: {e.total}
                    </Text>
                  ))}
                </View>
            )}
          />
          : null}

        {selectedTab === 'reportes'
          ? <FlatList
            data={incidents}
            keyExtractor={(item) => item.id_reporte.toString()}
            scrollEnabled={false}
            renderItem={({ item: item }) => (
                <View style={styles.incidentCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.avatarRow}>
                      <View style={styles.avatarCircle}>
                        <Ionicons name="person" size={15} color="#4338CA" />
                      </View>
                      <View>
                        <Text style={styles.userName}>{item.reportado}</Text>
                        <Text style={styles.userCareer}>Reportado por {item.reportante} • {item.fecha}</Text>
                      </View>
                    </View>

                    <View style={styles.badgeDanger}>
                      <Text style={styles.badgeDangerText}>{item.estado_usuario}</Text>
                    </View>
                  </View>

                  <View style={styles.quoteBox}>
                    <Text style={styles.quoteText}>"{item.motivo}"</Text>
                  </View>

                  <View style={styles.actionsRow}>
                    <Pressable style={styles.suspendBtn} onPress={() => handleSuspender(item)}>
                      <Text style={styles.suspendBtnText}>Suspender</Text>
                    </Pressable>

                    <Pressable style={styles.approveBtn} onPress={() => handleDescartar(item)}>
                      <Text style={styles.approveBtnText}>Descartar</Text>
                    </Pressable>

                    <Pressable style={styles.historyBtn} onPress={() => router.dismissTo('/usuarios')}>
                      <Text style={styles.historyBtnText}>Ver Historial</Text>
                    </Pressable>
                  </View>
                </View>
            )}
          />
          : null}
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
  newBtn: {
    backgroundColor: '#4338CA',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  newBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 8,
  },
  tab: {
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  tabActive: {
    backgroundColor: '#4338CA',
  },
  tabText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#4B5563',
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  incidentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 12,
    marginVertical: 6,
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
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  avatarIcon: {
    fontSize: 15,
  },
  userName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#111827',
  },
  userCareer: {
    fontSize: 9.5,
    color: '#6B7280',
    marginTop: 1,
  },
  badgeDanger: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  badgeDangerText: {
    color: '#DC2626',
    fontSize: 9.5,
    fontWeight: '700',
  },
  quoteBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    padding: 8,
    marginVertical: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#EF4444',
  },
  quoteText: {
    fontSize: 10,
    color: '#991B1B',
    lineHeight: 14,
    fontStyle: 'italic',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  suspendBtn: {
    flex: 1,
    backgroundColor: '#DC2626',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  suspendBtnText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  approveBtn: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  approveBtnText: {
    color: '#374151',
    fontSize: 10,
    fontWeight: '700',
  },
  historyBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  historyBtnText: {
    color: '#4338CA',
    fontSize: 10,
    fontWeight: '700',
  },
  formInput: {
    marginTop: 8,
    paddingVertical: 8,
    fontSize: 12,
    color: '#111827',
  },
});
