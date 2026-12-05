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
import BottomTabBar from '../components/BottomTabBar';

const CATEGORIES = [
  'Software',
  'Idiomas',
  'Diseño UX/UI',
  'Biología & Ciencias',
  'Mecatrónica',
  'Música & Arte',
];

const LEVELS = ['Básico', 'Intermedio', 'Avanzado', 'Experto'];

const MODALITIES = ['En línea', 'Presencial', 'Híbrida'];

const INITIAL_SKILLS = [
  {
    id: '1',
    name: 'Desarrollo Web con React & JavaScript',
    category: 'Software',
    level: 'Avanzado',
    modality: 'En línea',
    experience: '3 años desarrollando aplicaciones web y asesorando a estudiantes de primeros semestres.',
    status: 'Aprobada',
    createdAt: 'Hace 2 semanas',
  },
  {
    id: '2',
    name: 'Prototipado de Interfaces en Figma',
    category: 'Diseño UX/UI',
    level: 'Intermedio',
    modality: 'Híbrida',
    experience: 'Diseño de flujos móviles, wireframes y sistemas de componentes reutilizables.',
    status: 'Aprobada',
    createdAt: 'Hace 5 días',
  },
  {
    id: '3',
    name: 'Inglés Técnico para Entrevistas',
    category: 'Idiomas',
    level: 'Avanzado',
    modality: 'En línea',
    experience: 'Práctica conversacional enfocada en vocabulario de ingeniería y presentaciones.',
    status: 'Pendiente',
    createdAt: 'Hoy',
  },
];

const STATUS_FILTERS = ['Todas', 'Aprobadas', 'Pendientes', 'Observadas'];

export default function HabilidadesScreen() {
  const [skills, setSkills] = useState(INITIAL_SKILLS);
  const [selectedFilter, setSelectedFilter] = useState('Todas');
  const [searchQuery, setSearchQuery] = useState('');

  const [formVisible, setFormVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState('Intermedio');
  const [modality, setModality] = useState('En línea');
  const [experience, setExperience] = useState('');
  const [formError, setFormError] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory(CATEGORIES[0]);
    setLevel('Intermedio');
    setModality('En línea');
    setExperience('');
    setFormError('');
  };

  const openCreateModal = () => {
    resetForm();
    setFormVisible(true);
  };

  const openEditModal = (skill) => {
    setEditingId(skill.id);
    setName(skill.name);
    setCategory(skill.category);
    setLevel(skill.level);
    setModality(skill.modality);
    setExperience(skill.experience);
    setFormError('');
    setFormVisible(true);
  };

  const handleSaveSkill = () => {
    const trimmedName = name.trim();
    const trimmedExp = experience.trim();

    if (!trimmedName) {
      setFormError('Ingresa el nombre de la habilidad.');
      return;
    }
    if (!trimmedExp) {
      setFormError('Describe brevemente tu experiencia o lo que puedes enseñar.');
      return;
    }

    if (editingId) {
      setSkills((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: trimmedName,
                category,
                level,
                modality,
                experience: trimmedExp,
                status: 'Pendiente',
              }
            : item
        )
      );
      setFeedbackMsg('Habilidad actualizada y enviada a revisión.');
    } else {
      const newSkill = {
        id: String(Date.now()),
        name: trimmedName,
        category,
        level,
        modality,
        experience: trimmedExp,
        status: 'Pendiente',
        createdAt: 'Recién agregada',
      };
      setSkills((prev) => [newSkill, ...prev]);
      setFeedbackMsg('Habilidad registrada correctamente. Queda pendiente de validación.');
    }

    setFormVisible(false);
    resetForm();
  };

  const handleDeleteSkill = (id) => {
    setSkills((prev) => prev.filter((item) => item.id !== id));
    setFeedbackMsg('Habilidad eliminada de tu perfil.');
  };

  const approvedCount = skills.filter((s) => s.status === 'Aprobada').length;
  const pendingCount = skills.filter((s) => s.status === 'Pendiente').length;

  const filteredSkills = skills.filter((skill) => {
    const matchesFilter =
      selectedFilter === 'Todas' ||
      (selectedFilter === 'Aprobadas' && skill.status === 'Aprobada') ||
      (selectedFilter === 'Pendientes' && skill.status === 'Pendiente') ||
      (selectedFilter === 'Observadas' && skill.status === 'Rechazada');

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      skill.name.toLowerCase().includes(q) ||
      skill.category.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  const getStatusStyle = (status) => {
    if (status === 'Aprobada') {
      return { pill: styles.statusApproved, text: styles.statusApprovedText, label: 'Verificada' };
    }
    if (status === 'Rechazada') {
      return { pill: styles.statusRejected, text: styles.statusRejectedText, label: 'Observada' };
    }
    return { pill: styles.statusPending, text: styles.statusPendingText, label: 'Pendiente' };
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBar
        title="BANCO DE TIEMPO Y TALENTO"
        subtitle="Mis Habilidades"
        showBack={true}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroBanner}>
          <View style={styles.heroTextCol}>
            <Text style={styles.heroPre}>TU PERFIL DE TALENTO</Text>
            <Text style={styles.heroTitle}>Comparte lo que sabes hacer</Text>
            <Text style={styles.heroDesc}>
              Registra tus habilidades para validarlas y ofrecer mentorías o servicios a la comunidad.
            </Text>
          </View>
          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatValue}>{skills.length}</Text>
              <Text style={styles.heroStatLabel}>Registradas</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatValue}>{approvedCount}</Text>
              <Text style={styles.heroStatLabel}>Verificadas</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatValue}>{pendingCount}</Text>
              <Text style={styles.heroStatLabel}>En revisión</Text>
            </View>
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
              placeholder="Buscar en mis habilidades..."
              placeholderTextColor="#9CA3AF"
            />
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={openCreateModal} activeOpacity={0.8}>
            <Text style={styles.addBtnText}>+ Registrar</Text>
          </TouchableOpacity>
        </View>

        <FilterPills
          options={STATUS_FILTERS}
          selected={selectedFilter}
          onSelect={setSelectedFilter}
        />

        <Text style={styles.sectionTitle}>
          Habilidades Registradas ({filteredSkills.length})
        </Text>

        {filteredSkills.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>✨</Text>
            <Text style={styles.emptyTitle}>Sin habilidades en esta vista</Text>
            <Text style={styles.emptyDesc}>
              Registra una nueva habilidad o cambia los filtros para ver tu catálogo personal.
            </Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={openCreateModal} activeOpacity={0.8}>
              <Text style={styles.emptyBtnText}>+ Registrar Habilidad</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredSkills.map((skill) => {
            const statusInfo = getStatusStyle(skill.status);
            return (
              <View key={skill.id} style={styles.skillCard}>
                <View style={styles.cardTopRow}>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryBadgeText}>{skill.category}</Text>
                  </View>
                  <View style={[styles.statusBadge, statusInfo.pill]}>
                    <Text style={[styles.statusBadgeText, statusInfo.text]}>
                      {statusInfo.label}
                    </Text>
                  </View>
                </View>

                <Text style={styles.skillName}>{skill.name}</Text>
                <Text style={styles.skillExperience}>{skill.experience}</Text>

                <View style={styles.metaRow}>
                  <View style={styles.metaChip}>
                    <Text style={styles.metaChipText}>🎯 Nivel: {skill.level}</Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Text style={styles.metaChipText}>📍 {skill.modality}</Text>
                  </View>
                  <Text style={styles.dateText}>{skill.createdAt}</Text>
                </View>

                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => openEditModal(skill)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.editBtnText}>✏️ Editar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDeleteSkill(skill.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.deleteBtnText}>🗑️ Eliminar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal
        visible={formVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setFormVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? 'Editar Habilidad' : 'Registrar Nueva Habilidad'}
              </Text>
              <TouchableOpacity onPress={() => setFormVisible(false)} activeOpacity={0.7}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>NOMBRE DE LA HABILIDAD</Text>
                  <Text style={styles.counter}>{name.length}/60</Text>
                </View>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    if (formError) setFormError('');
                  }}
                  maxLength={60}
                  placeholder="Ej. Python para análisis de datos"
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
                <Text style={styles.label}>NIVEL DE DOMINIO</Text>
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
                <Text style={styles.label}>MODALIDAD PREFERIDA</Text>
                <View style={styles.optionsWrap}>
                  {MODALITIES.map((mod) => {
                    const active = modality === mod;
                    return (
                      <TouchableOpacity
                        key={mod}
                        style={[styles.optionPill, active && styles.optionPillActive]}
                        onPress={() => setModality(mod)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.optionPillText, active && styles.optionPillTextActive]}>
                          {mod}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>EXPERIENCIA Y DESCRIPCIÓN</Text>
                  <Text style={styles.counter}>{experience.length}/250</Text>
                </View>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={experience}
                  onChangeText={(text) => {
                    setExperience(text);
                    if (formError) setFormError('');
                  }}
                  maxLength={250}
                  multiline={true}
                  numberOfLines={3}
                  placeholder="Describe tu experiencia, certificaciones o qué temas puedes enseñar..."
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

              <PrimaryButton
                title={editingId ? 'Guardar Cambios' : 'Registrar Habilidad'}
                icon="→"
                variant="primary"
                onPress={handleSaveSkill}
              />

              <TouchableOpacity
                style={styles.cancelModalBtn}
                onPress={() => setFormVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelModalBtnText}>Cancelar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <BottomTabBar activeTab="profile" />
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
  heroBanner: {
    backgroundColor: '#3730A3',
    borderRadius: 16,
    padding: 14,
    marginVertical: 10,
  },
  heroTextCol: {
    marginBottom: 10,
  },
  heroPre: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    marginTop: 2,
  },
  heroDesc: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 10.5,
    lineHeight: 15,
    marginTop: 3,
  },
  heroStatsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  heroStatLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 9,
    marginTop: 1,
  },
  heroStatDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  feedbackBanner: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feedbackText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: '#065F46',
    marginRight: 8,
  },
  feedbackClose: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065F46',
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
    paddingHorizontal: 10,
  },
  searchIcon: {
    fontSize: 13,
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 8,
    fontSize: 11.5,
    color: '#111827',
  },
  addBtn: {
    backgroundColor: '#4338CA',
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#111827',
    marginTop: 8,
    marginBottom: 4,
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
    marginBottom: 12,
    lineHeight: 15,
  },
  emptyBtn: {
    backgroundColor: '#4338CA',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  skillCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    marginVertical: 6,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryBadge: {
    backgroundColor: '#EEF2FF',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#4338CA',
  },
  statusBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  statusApproved: {
    backgroundColor: '#DCFCE7',
  },
  statusApprovedText: {
    color: '#15803D',
  },
  statusPending: {
    backgroundColor: '#FEF3C7',
  },
  statusPendingText: {
    color: '#B45309',
  },
  statusRejected: {
    backgroundColor: '#FEE2E2',
  },
  statusRejectedText: {
    color: '#DC2626',
  },
  skillName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#111827',
  },
  skillExperience: {
    fontSize: 10.5,
    color: '#6B7280',
    lineHeight: 15,
    marginTop: 4,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  metaChip: {
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    paddingVertical: 3,
    paddingHorizontal: 7,
  },
  metaChipText: {
    fontSize: 9.5,
    fontWeight: '600',
    color: '#374151',
  },
  dateText: {
    fontSize: 9.5,
    color: '#9CA3AF',
    marginLeft: 'auto',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 8,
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
  deleteBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
  },
  deleteBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#DC2626',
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
    marginVertical: 7,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#374151',
    letterSpacing: 0.5,
    marginBottom: 5,
  },
  counter: {
    fontSize: 9.5,
    color: '#9CA3AF',
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
    fontSize: 12,
    color: '#111827',
  },
  textArea: {
    minHeight: 74,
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
