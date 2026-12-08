import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function HeaderBar({
  title = 'BANCO DE TIEMPO Y TALENTO',
  subtitle,
  showBack = false,
  onBackPress,
}) {
  // Si la pantalla no indica a dónde regresar, se regresa a la pantalla anterior del Stack
  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else if (router.canGoBack()) {
      router.back();
    }
  };


  return (
    <View style={styles.container}>
      <View style={styles.headerContent}>
        {showBack ? (
          <Pressable style={styles.backButton} onPress={handleBack} accessibilityLabel="Regresar">
            <Ionicons name="arrow-back" size={18} color="#1F2937" />
          </Pressable>
        ) : (
          <View style={styles.backPlaceholder} />
        )}

        <View style={styles.titlesWrapper}>
          <Text style={styles.superTitle}>{title}</Text>
          {subtitle ? <Text style={styles.subTitle}>{subtitle}</Text> : null}
        </View>

        <View style={styles.backPlaceholder} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  backPlaceholder: {
    width: 36,
  },
  titlesWrapper: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  superTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4338CA',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  subTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginTop: 2,
    textAlign: 'center',
  },
});