/**
 * PDFPreviewScreen - Visualizar e compartilhar o PDF gerado
 */

import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Share, Alert, Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import RNFS from 'react-native-fs';

const { width, height } = Dimensions.get('window');

export default function PDFPreviewScreen({ navigation, route }) {
  const { pdfPath, entryData } = route.params;
  const fileName = pdfPath?.split('/').pop() || 'MirrorDiary.pdf';

  const sharePDF = async () => {
    try {
      await Share.share({
        title: 'Minha página do Mirror Diary',
        url: `file://${pdfPath}`,
        message: 'Compartilhando minha página do Mirror Diary 🌸',
      });
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível compartilhar o PDF.');
    }
  };

  const openFile = () => {
    Alert.alert(
      '📄 PDF Salvo!',
      `Seu PDF foi salvo em:\n\n${pdfPath}\n\nVocê pode acessá-lo pelo gerenciador de arquivos do celular ou compartilhá-lo.`,
      [{ text: 'OK' }]
    );
  };

  return (
    <LinearGradient colors={['#1a0a2e', '#2d1b4e', '#1a0a2e']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>PDF Gerado</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Success illustration */}
      <View style={styles.successContainer}>
        <LinearGradient
          colors={['rgba(232,160,191,0.15)', 'rgba(199,125,255,0.15)']}
          style={styles.successCircle}
        >
          <Text style={styles.successIcon}>📄</Text>
        </LinearGradient>

        <Text style={styles.successTitle}>PDF criado com sucesso!</Text>
        <Text style={styles.successSubtitle}>
          Sua página de diário foi transformada em um PDF elegante
        </Text>

        {/* File info */}
        <View style={styles.fileInfo}>
          <View style={styles.fileRow}>
            <Text style={styles.fileLabel}>📁 Arquivo:</Text>
            <Text style={styles.fileName} numberOfLines={1}>{fileName}</Text>
          </View>
          <View style={styles.fileRow}>
            <Text style={styles.fileLabel}>📍 Local:</Text>
            <Text style={styles.fileLocation}>Documentos do celular</Text>
          </View>
          {entryData?.hasPassword && (
            <View style={styles.protectedRow}>
              <Text style={styles.protectedText}>🔒 Esta página está protegida com senha</Text>
            </View>
          )}
        </View>

        {/* Buttons */}
        <TouchableOpacity style={styles.actionBtn} onPress={sharePDF} activeOpacity={0.85}>
          <LinearGradient colors={['#e8a0bf', '#c77dff']} style={styles.actionBtnGrad}>
            <Text style={styles.actionBtnIcon}>📤</Text>
            <Text style={styles.actionBtnText}>Compartilhar PDF</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={openFile} activeOpacity={0.85}>
          <LinearGradient
            colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.04)']}
            style={[styles.actionBtnGrad, styles.actionBtnSecondary]}
          >
            <Text style={styles.actionBtnIcon}>📂</Text>
            <Text style={[styles.actionBtnText, { color: '#f4c2c2' }]}>Ver local do arquivo</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Home')}
          style={styles.homeLink}
        >
          <Text style={styles.homeLinkText}>🏠 Ir para o início</Text>
        </TouchableOpacity>
      </View>

      {/* Decorative elements */}
      <View style={styles.decorBottom}>
        <Text style={styles.decorText}>✨ Mirror Diary ✨</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 50, paddingBottom: 16, paddingHorizontal: 20,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)', justifyContent: 'center', alignItems: 'center',
  },
  backBtnText: { color: '#f4c2c2', fontSize: 20 },
  headerTitle: { color: '#f4c2c2', fontSize: 18, fontWeight: '700' },
  successContainer: { flex: 1, alignItems: 'center', padding: 28, paddingTop: 40 },
  successCircle: {
    width: 120, height: 120, borderRadius: 60,
    justifyContent: 'center', alignItems: 'center', marginBottom: 28,
    borderWidth: 2, borderColor: 'rgba(199,125,255,0.3)',
  },
  successIcon: { fontSize: 56 },
  successTitle: {
    fontSize: 26, fontWeight: '800', color: '#f4c2c2',
    marginBottom: 10, textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 15, color: 'rgba(244,194,194,0.6)',
    textAlign: 'center', lineHeight: 22, marginBottom: 32,
  },
  fileInfo: {
    width: '100%', backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16, padding: 20, marginBottom: 28,
    borderWidth: 1, borderColor: 'rgba(199,125,255,0.15)',
  },
  fileRow: { flexDirection: 'row', marginBottom: 10, alignItems: 'center' },
  fileLabel: { color: 'rgba(244,194,194,0.5)', fontSize: 13, width: 80 },
  fileName: { color: '#f4c2c2', fontSize: 13, flex: 1, fontWeight: '500' },
  fileLocation: { color: '#f4c2c2', fontSize: 13, fontWeight: '500' },
  protectedRow: {
    marginTop: 8, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: 'rgba(199,125,255,0.15)',
  },
  protectedText: { color: '#c77dff', fontSize: 13, textAlign: 'center' },
  actionBtn: { width: '100%', borderRadius: 16, overflow: 'hidden', marginBottom: 14 },
  actionBtnGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 18,
  },
  actionBtnSecondary: { borderWidth: 1, borderColor: 'rgba(199,125,255,0.2)' },
  actionBtnIcon: { fontSize: 20, marginRight: 10 },
  actionBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  homeLink: { marginTop: 16 },
  homeLinkText: { color: 'rgba(244,194,194,0.5)', fontSize: 15 },
  decorBottom: { paddingBottom: 32, alignItems: 'center' },
  decorText: { color: 'rgba(244,194,194,0.2)', fontSize: 13, letterSpacing: 2 },
});
