import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
} from 'react-native';
import HeaderBar from '../components/HeaderBar';
import FilterPills from '../components/FilterPills';
import PrimaryButton from '../components/PrimaryButton';
import AdminBottomTabBar from '../components/AdminBottomTabBar';

const CATEGORIES = [
  'Software',
  'Idiomas',
  'Diseño UX/UI',
  'Biología & Ciencias',
  'Mecatrónica',
  'Música & Arte',
];

const LEVELS = ['Básico', 'Intermedio', 'Avanzado', 'Experto'];

const STATUS_OPTIONS = ['Pendiente', 'Aprobada', 'Rechazada'];

const INITIAL_ADMIN_SKILLS = [
  {
    id: '1',
    name: 'Inglés Técnico para Entrevistas',
    category: 'Idiomas',
    level: 'Avanzado',
    modality: 'En línea',
    ownerName: 'Roberto Terán Cano',
    ownerCareer: 'Ing. en Software',
    experience: 'Práctica conversacional enfocada en vocabulario de ingeniería y presentaciones.',
    status: 'Pendiente',
    adminNote: '',
  },
  {
    id: '2',
    name: 'Fundamentos de Python y Pandas',
    category: 'Software',
    level: 'Experto',
    modality: 'Híbrida',
    ownerName: 'Jimena Torres',
    ownerCareer: 'Ing. Tecnologías de la Información',
    experience: 'Limpieza de datos, análisis exploratorio y automatización de reportes.',
    status: 'Aprobada',
    adminNote: 'Verificada con portafolio académico.',
  },
  {
    id: '3',
    name: 'Diseño de Circuitos con Arduino',
    category: 'Mecatrónica',
    level: 'Intermedio',
    modality: 'Presencial',
    ownerName: 'Carlos Méndez',
    ownerCareer: 'Ing. Mecatrónica',
    experience: 'Sensores básicos, actuadores y programación en C++ para prototipos.',
    status: 'Pendiente',
    adminNote: '',
  },
  {
    id: '4',
    name: 'Edición Rápida sin Herramientas',
    category: 'Diseño UX/UI',
    level: 'Básico',
    modality: 'En línea',
    ownerName: 'Bernardo Sánchez',
    ownerCareer: 'Diseñador Gráfico',
    experience: 'Descripción incompleta sin temario ni evidencia de proyectos.',
    status: 'Rechazada',
    adminNote: 'Falta detallar temario y ejemplos previos.',
  },
];

const FILTER_TABS = ['Todas', 'Pendientes', 'Aprobadas', 'Rechazadas'];

export default function AdminHabilidadesScreen() {
  const [skills, setSkills] = useState(INITIAL_ADMIN_SKILLS);
  const [selectedFilter, setSelectedFilter] = useState('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerCareer, setOwnerCareer] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState('Intermedio');
  const [status, setStatus] = useState('Aprobada');
  const [experience, setExperience] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [formError, setFormError] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setOwnerName('');
    setOwnerCareer('');
    setCategory(CATEGORIES[0]);
    setLevel('Intermedio');
    setStatus('Aprobada');
    setExperience('');
    setAdminNote('');
    setFormError('');
  };

  const openCreateModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (skill) => {
    setEditingId(skill.id);
    setName(skill.name);
    setOwnerName(skill.ownerName);
    setOwnerCareer(skill.ownerCareer);
    setCategory(skill.category);
    setLevel(skill.level);
    setStatus(skill.status);
    setExperience(skill.experience);
    setAdminNote(skill.adminNote || '');
    setFormError('');
    setModalVisible(true);
  };

  const handleSaveSkill = () => {
    const trimmedName = name.trim();
    const trimmedOwner = ownerName.trim();
    const trimmedExp = experience.trim();

    if (!trimmedName) {
      setFormError('Ingresa el nombre de la habilidad.');
      return;
    }
    if (!trimmedOwner) {
      setFormError('Ingresa el nombre del usuario responsable.');
      return;
    }
    if (!trimmedExp) {
      setFormError('Ingresa la descripción de la habilidad.');
      return;
    }

    if (editingId) {
      setSkills((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: trimmedName,
                ownerName: trimmedOwner,
                ownerCareer: ownerCareer.trim() || 'Miembro de la comunidad',
                category,
                level,
                status,
                experience: trimmedExp,
                adminNote: adminNote.trim(),
              }
            : item
        )
      );
      setFeedbackMsg(`Habilidad "${trimmedName}" actualizada correctamente.`);
    } else {
      const newSkill = {
        id: String(Date.now()),
        name: trimmedName,
        category,
        level,
        modality: 'En línea',
        ownerName: trimmedOwner,
        ownerCareer: ownerCareer.trim() || 'Miembro de la comunidad',
        experience: trimmedExp,
        status,
        adminNote: adminNote.trim(),
      };
      setSkills((prev) => [newSkill, ...prev]);
      setFeedbackMsg(`Habilidad "${trimmedName}" agregada al catálogo.`);
    }

    setModalVisible(false);
    resetForm();
  };

  const handleUpdateStatus = (id, newStatus) => {
    setSkills((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: newStatus,
              adminNote:
                newStatus === 'Aprobada'
                  ? item.adminNote || 'Validada por administración.'
                  : newStatus === 'Rechazada'
                    ? item.adminNote || 'Requiere mayor detalle o evidencia.'
                    : item.adminNote,
            }
          : item
      )
    );
    setFeedbackMsg(
      newStatus === 'Aprobada'
        ? 'Habilidad aprobada y habilitada para publicación.'
        : 'Habilidad marcada como rechazada / observada.'
    );
  };

  const handleDeleteSkill = (id) => {
    setSkills((prev) => prev.filter((item) => item.id !== id));
    setFeedbackMsg('Habilidad eliminada del registro.');
  };

  const totalCount = skills.length;
  const pendingCount = skills.filter((s) => s.status === 'Pendiente').length;
  const approvedCount = skills.filter((s) => s.status === 'Aprobada').length;

  const filteredSkills = skills.filter((skill) => {
    const matchesTab =
      selectedFilter === 'Todas' ||
      (selectedFilter === 'Pendientes' && skill.status === 'Pendiente') ||
      (selectedFilter === 'Aprobadas' && skill.status === 'Aprobada') ||
      (selectedFilter === 'Rechazadas' && skill.status === 'Rechazada');

    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      skill.name.toLowerCase().includes(q) ||
      skill.ownerName.toLowerCase().includes(q) ||
      skill.category.toLowerCase().includes(q);

    return matchesTab && matchesQuery;
  });

  const getStatusBadge = (currentStatus) => {
    if (currentStatus === 'Aprobada') {
      return { pill: styles.badgeApproved, text: styles.badgeApprovedText };
    }
    if (currentStatus === 'Rechazada') {
      return { pill: styles.badgeRejected, text: styles.badgeRejectedText };
    }
    return { pill: styles.badgePending, text: styles.badgePendingText };
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Gestión de Habilidades"
        showBack={false}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageSubtitle}>
          Validación, moderación y administración de habilidades registradas por los usuarios.
        </Text>

        <View style={styles.summaryBanner}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryIcon}>✨</Text>
            <Text style={styles.summaryValue}>{totalCount}</Text>
            <Text style={styles.summaryLabel}>Total Habilidades</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryIcon}>⏳</Text>
            <Text style={styles.summaryValue}>{pendingCount}</Text>
            <Text style={styles.summaryLabel}>Por Validar</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryIcon}>✅</Text>
            <Text style={styles.summaryValue}>{approvedCount}</Text>
            <Text style={styles.summaryLabel}>Aprobadas</Text>
          </View>
        </View>

        {feedbackMsg ? (
          <View style={styles.feedbackBanner}>
            <Text style={styles.feedbackText}>{feedbackMsg}</Text>
            <TouchableOpacity onPress={() => setFeedbackMsg('')} activeOpacity={0.7}>
              <Text style={styles.feedbackClose}>✕</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Buscar habilidad, usuario, categoría..."
              placeholderTextColor="#9CA3AF"
            />
          </View>
          <TouchableOpacity style={styles.newSkillBtn} onPress={openCreateModal} activeOpacity={0.8}>
            <Text style={styles.newSkillBtnText}>+ Nueva</Text>
          </TouchableOpacity>
        </View>

        <FilterPills
          options={FILTER_TABS}
          selected={selectedFilter}
          onSelect={setSelectedFilter}
        />

        {filteredSkills.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>📁</Text>
            <Text style={styles.emptyTitle}>Sin resultados</Text>
            <Text style={styles.emptyDesc}>
              No hay habilidades registradas que coincidan con el filtro o búsqueda actual.
            </Text>
          </View>
        ) : (
          filteredSkills.map((item) => {
            const badgeStyle = getStatusBadge(item.status);
            return (
              <View
                key={item.id}
                style={[
                  styles.skillCard,
                  item.status === 'Rechazada' && styles.skillCardRejected,
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.ownerRow}>
                    <View style={styles.avatarCircle}>
                      <Text style={styles.avatarIcon}>👤</Text>
                    </View>
                    <View style={styles.ownerTextCol}>
                      <Text style={styles.ownerName}>{item.ownerName}</Text>
                      <Text style={styles.ownerCareer}>{item.ownerCareer}</Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, badgeStyle.pill]}>
                    <Text style={[styles.statusBadgeText, badgeStyle.text]}>
                      {item.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.skillTitle}>{item.name}</Text>

                <View style={styles.tagsRow}>
                  <View style={styles.categoryPill}>
                    <Text style={styles.categoryPillText}>📁 {item.category}</Text>
                  </View>
                  <View style={styles.levelPill}>
                    <Text style={styles.levelPillText}>🎯 {item.level}</Text>
                  </View>
                  <View style={styles.levelPill}>
                    <Text style={styles.levelPillText}>📍 {item.modality}</Text>
                  </View>
                </View>

                <View style={styles.descBox}>
                  <Text style={styles.descText}>{item.experience}</Text>
                  {item.adminNote ? (
                    <Text style={styles.adminNoteText}>Nota admin: {item.adminNote}</Text>
                  ) : null}
                </View>

                <View style={styles.actionsRow}>
                  {item.status !== 'Aprobada' ? (
                    <TouchableOpacity
                      style={styles.approveBtn}
                      onPress={() => handleUpdateStatus(item.id, 'Aprobada')}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.approveBtnText}>Aprobar</Text>
                    </TouchableOpacity>
                  ) : null}

                  {item.status !== 'Rechazada' ? (
                    <TouchableOpacity
                      style={styles.rejectBtn}
                      onPress={() => handleUpdateStatus(item.id, 'Rechazada')}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.rejectBtnText}>Rechazar</Text>
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => openEditModal(item)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.editBtnText}>Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDeleteSkill(item.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.deleteBtnText}>Eliminar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? 'Editar Habilidad' : 'Nueva Habilidad en Catálogo'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} activeOpacity={0.7}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>NOMBRE DE LA HABILIDAD</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    if (formError) setFormError('');
                  }}
                  placeholder="Ej. Desarrollo Móvil con React Native"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>USUARIO RESPONSABLE</Text>
                <TextInput
                  style={styles.input}
                  value={ownerName}
                  onChangeText={(text) => {
                    setOwnerName(text);
                    if (formError) setFormError('');
                  }}
                  placeholder="Nombre completo del usuario"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>CARRERA / PERFIL</Text>
                <TextInput
                  style={styles.input}
                  value={ownerCareer}
                  onChangeText={setOwnerCareer}
                  placeholder="Ej. Ing. en Software"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>CATEGORÍA</Text>
                <View style={styles.optionsWrap}>
                  {CATEGORIES.map((cat) => {
                    const active = category === cat;
                    return (
                      <TouchableOpacity
                        key={cat}
                        style={[styles.optionPill, active && styles.optionPillActive]}
                        onPress={() => setCategory(cat)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.optionPillText, active && styles.optionPillTextActive]}>
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>NIVEL</Text>
                <View style={styles.optionsWrap}>
                  {LEVELS.map((lvl) => {
                    const active = level === lvl;
                    return (
                      <TouchableOpacity
                        key={lvl}
                        style={[styles.optionPill, active && styles.optionPillActive]}
                        onPress={() => setLevel(lvl)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.optionPillText, active && styles.optionPillTextActive]}>
                          {lvl}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>ESTATUS DE VALIDACIÓN</Text>
                <View style={styles.optionsWrap}>
                  {STATUS_OPTIONS.map((st) => {
                    const active = status === st;
                    return (
                      <TouchableOpacity
                        key={st}
                        style={[styles.optionPill, active && styles.optionPillActive]}
                        onPress={() => setStatus(st)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.optionPillText, active && styles.optionPillTextActive]}>
                          {st}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>DESCRIPCIÓN</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={experience}
                  onChangeText={(text) => {
                    setExperience(text);
                    if (formError) setFormError('');
                  }}
                  multiline={true}
                  numberOfLines={3}
                  placeholder="Detalle de conocimientos y alcance..."
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>NOTA DE ADMINISTRACIÓN (OPCIONAL)</Text>
                <TextInput
                  style={styles.input}
                  value={adminNote}
                  onChangeText={setAdminNote}
                  placeholder="Observación o motivo de validación"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

              <PrimaryButton
                title={editingId ? 'Guardar Cambios' : 'Agregar Habilidad'}
                icon="→"
                variant="primary"
                onPress={handleSaveSkill}
              />

              <TouchableOpacity
                style={styles.cancelModalBtn}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelModalBtnText}>Cancelar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <AdminBottomTabBar activeTab="categories" />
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
  feedbackBanner: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feedbackText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: '#3730A3',
    marginRight: 8,
  },
  feedbackClose: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3730A3',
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
  newSkillBtn: {
    backgroundColor: '#4338CA',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  newSkillBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  emptyBox: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    marginTop: 8,
  },
  emptyIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
  emptyDesc: {
    fontSize: 10.5,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 15,
  },
  skillCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    marginVertical: 6,
  },
  skillCardRejected: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FFFBFB',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  avatarIcon: {
    fontSize: 15,
  },
  ownerTextCol: {
    flex: 1,
  },
  ownerName: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#111827',
  },
  ownerCareer: {
    fontSize: 9.5,
    color: '#6B7280',
    marginTop: 1,
  },
  statusBadge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  badgeApproved: {
    backgroundColor: '#DCFCE7',
  },
  badgeApprovedText: {
    color: '#15803D',
  },
  badgePending: {
    backgroundColor: '#FEF3C7',
  },
  badgePendingText: {
    color: '#B45309',
  },
  badgeRejected: {
    backgroundColor: '#FEE2E2',
  },
  badgeRejectedText: {
    color: '#DC2626',
  },
  skillTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 6,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginBottom: 8,
  },
  categoryPill: {
    backgroundColor: '#EEF2FF',
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: 6,
  },
  categoryPillText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#4338CA',
  },
  levelPill: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: 6,
  },
  levelPillText: {
    fontSize: 9.5,
    fontWeight: '600',
    color: '#374151',
  },
  descBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  descText: {
    fontSize: 10.5,
    color: '#4B5563',
    lineHeight: 14,
  },
  adminNoteText: {
    fontSize: 9.5,
    color: '#4338CA',
    fontWeight: '600',
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  approveBtn: {
    flex: 1,
    minWidth: 68,
    backgroundColor: '#4338CA',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  approveBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  rejectBtn: {
    flex: 1,
    minWidth: 68,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  rejectBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#DC2626',
  },
  editBtn: {
    flex: 1,
    minWidth: 62,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  editBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#374151',
  },
  deleteBtn: {
    flex: 1,
    minWidth: 62,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  deleteBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4B5563',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#111827',
  },
  modalClose: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '700',
    padding: 4,
  },
  fieldGroup: {
    marginVertical: 6,
  },
  label: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#374151',
    letterSpacing: 0.5,
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
    fontSize: 12,
    color: '#111827',
  },
  textArea: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  optionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  optionPill: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  optionPillActive: {
    backgroundColor: '#4338CA',
    borderColor: '#4338CA',
  },
  optionPillText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#4B5563',
  },
  optionPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  errorText: {
    fontSize: 11,
    color: '#DC2626',
    fontWeight: '600',
    marginTop: 4,
  },
  cancelModalBtn: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 2,
    backgroundColor: '#FFFFFF',
  },
  cancelModalBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
  },
});