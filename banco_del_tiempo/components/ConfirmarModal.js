import React from 'react';
import { StyleSheet, View, Text, Pressable, Modal } from 'react-native';

// Modal de confirmación para acciones que no se pueden deshacer (como en la práctica de clase)
export default function ConfirmarModal({ visible, titulo, texto, textoConfirmar = 'Sí, eliminar', onCancelar, onConfirmar }) {
  return (
    <Modal visible={visible} transparent={true} animationType="fade" onRequestClose={onCancelar}>
      {/* FONDO OSCURO */}
      <View style={styles.modalFondo}>
        <View style={styles.modalContenido}>
          <Text style={styles.modalTitulo}>{titulo}</Text>
          <Text style={styles.modalTexto}>{texto}</Text>

          <View style={styles.modalBotones}>
            <Pressable style={styles.botonCancelar} onPress={onCancelar}>
              <Text style={styles.textoCancelar}>Cancelar</Text>
            </Pressable>
            <Pressable style={styles.botonConfirmar} onPress={onConfirmar}>
              <Text style={styles.textoConfirmar}>{textoConfirmar}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalFondo: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContenido: {
    width: '85%',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#DC2626',
    marginBottom: 12,
  },
  modalTexto: {
    fontSize: 15,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalBotones: {
    flexDirection: 'row',
    gap: 15,
  },
  botonCancelar: {
    backgroundColor: '#E5E7EB',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  textoCancelar: {
    color: '#1F2937',
    fontWeight: 'bold',
  },
  botonConfirmar: {
    backgroundColor: '#DC2626',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  textoConfirmar: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
