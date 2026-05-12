/**
 * EntryDetailScreen - Visualizar uma entrada do diário
 */

import React from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, Share, Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import RNFS from 'react-native-fs';

export default function EntryDetailScreen({ navigation, route }) {
  const { entry } = route.params;
  const date = format(new Date(entry.date), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR });

  const regeneratePDF = async () => {
    try {
      let photoBase64 = '';
      if (entry.photo) {
        const path = entry.photo.startsWith('file://') ? entry.photo.replace('file://', '') : entry.photo;
        photoBase64 = await RNFS.readFile(path, 'base64');
      }

      const photoHTML = photoBase64
        ? `<div class="photo-container"><img src="data:image/jpeg;base64,${photoBase64}" class="diary-photo"/></div>`
        : '<div class="no-photo">📷 Sem foto</div>';

      const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/>
        <style>
          body { font-family: Georgia, serif; background: #fdf8f5; padding: 0; color: #3a2a2a; }
          .page { min-height: 100vh; padding: 48px 40px; background: linear-gradient(135deg, #fdf8f5, #fef0f5); }
          .header { text-align: center; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 2px solid rgba(199,125,255,0.2); }
          .app-name { font-size: 28px; color: #9d4edd; letter-spacing: 3px; margin-bottom: 4px; }
          .date { font-size: 13px; color: rgba(58,42,42,0.6); font-style: italic; text-transform: capitalize; }
          .mood-line { font-size: 22px; margin-top: 6px; }
          .entry-title { font-size: 22px; font-style: italic; color: #2d1b4e; text-align: center; margin-bottom: 28px; }
          .photo-container { text-align: center; margin-bottom: 32px; }
          .diary-photo { width: 280px; height: 280px; object-fit: cover; border-radius: 16px; border: 4px solid rgba(199,125,255,0.3); }
          .no-photo { text-align: center; padding: 40px; color: rgba(58,42,42,0.4); background: rgba(232,160,191,0.1); border-radius: 12px; margin-bottom: 32px; }
          .note-section { background: rgba(255,255,255,0.7); border-radius: 16px; padding: 28px; border-left: 4px solid #e8a0bf; }
          .note-label { font-size: 11px; letter-spacing: 2px; color: #c77dff; text-transform: uppercase; margin-bottom: 12px; font-weight: 700; }
          .note-text { font-size: 15px; line-height: 1.9; white-space: pre-wrap; }
          .decorative-line { text-align: center; color: rgba(199,125,255,0.3); font-size: 20px; letter-spacing: 8px; margin: 28px 0; }
          .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px dashed rgba(199,125,255,0.3); font-size: 11px; color: rgba(58,42,42,0.4); font-style: italic; }
        </style></head><body>
        <div class="page">
          <div class="header">
            <div class="app-name">Mirror Diary</div>
            <div class="date">${date}</div>
            <div class="mood-line">${entry.mood}</div>
          </div>
          ${entry.title ? `<div class="entry-title">"${entry.title}"</div>` : ''}
          ${photoHTML}
          <div class="decorative-line">— ✦ —</div>
          ${entry.note ? `<div class="note-section"><div class="note-label">✍️ Minha nota</div><div class="note-text">${entry.note.replace(/\n/g, '<br/>')}</div></div>` : ''}
          <div class="footer">Criado com Mirror Diary • ${date}</div>
        </div></body></html>`;

      const timestamp = format(new Date(entry.date), 'dd-MM-yyyy_HH-mm');
      const file = await RNHTMLtoPDF.convert({
        html, fileName: `MirrorDiary_${timestamp}`, directory: 'Documents', base64: false,
      });

      navigation.navigate('PDFPreview', { pdfPath: file.filePath, entryData: entry });
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível gerar o PDF.');
    }
  };

  return (
    <LinearGradient colors={['#1a0a2e', '#2d1b4e', '#1a0a2e']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Página do Diário</Text>
        <TouchableOpacity onPress={regeneratePDF} style={styles.pdfBtn}>
          <LinearGradient colors={['#e8a0bf', '#c77dff']} style={styles.pdfBtnGrad}>
            <Text style={styles.pdfBtnText}>PDF</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Diary page style */}
        <View style={styles.diaryPage}>
          <View style={styles.diaryLines} />

          <Text style={styles.diaryDate}>{date}</Text>
          <Text style={styles.diaryMood}>{entry.mood}</Text>

          {entry.hasPassword && (
            <View style={styles.protectedBadge}>
              <Text style={styles.protectedText}>🔒 Página Confidencial</Text>
            </View>
          )}

          {entry.title ? <Text style={styles.diaryTitle}>"{entry.title}"</Text> : null}

          {entry.photo && (
            <Image source={{ uri: entry.photo }} style={styles.entryPhoto} />
          )}

          <View style={styles.divider}>
            <Text style={styles.dividerText}>— ✦ —</Text>
          </View>

          {entry.note ? (
            <View style={styles.noteContainer}>
              <Text style={styles.noteLabel}>✍️ MINHA NOTA</Text>
              <Text style={styles.noteText}>{entry.note}</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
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
  pdfBtn: { borderRadius: 12, overflow: 'hidden' },
  pdfBtnGrad: { paddingVertical: 8, paddingHorizontal: 16 },
  pdfBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  diaryPage: {
    backgroundColor: '#fdf8f5',
    borderRadius: 20,
    padding: 28,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 20, elevation: 12,
    position: 'relative', overflow: 'hidden',
  },
  diaryLines: {
    position: 'absolute', left: 52, top: 0, bottom: 0, width: 1,
    backgroundColor: 'rgba(232,160,191,0.4)',
  },
  diaryDate: {
    fontSize: 13, color: 'rgba(58,42,42,0.6)', fontStyle: 'italic',
    textAlign: 'center', marginBottom: 4, textTransform: 'capitalize',
  },
  diaryMood: { fontSize: 32, textAlign: 'center', marginBottom: 16 },
  protectedBadge: {
    alignSelf: 'center', backgroundColor: 'rgba(157,78,221,0.1)',
    borderWidth: 1, borderColor: 'rgba(199,125,255,0.3)',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 4, marginBottom: 12,
  },
  protectedText: { color: '#9d4edd', fontSize: 12 },
  diaryTitle: {
    fontSize: 20, fontStyle: 'italic', color: '#2d1b4e', textAlign: 'center',
    marginBottom: 20, fontFamily: 'serif',
  },
  entryPhoto: {
    width: '100%', height: 260, borderRadius: 14,
    borderWidth: 3, borderColor: 'rgba(199,125,255,0.3)', marginBottom: 16,
  },
  divider: { alignItems: 'center', marginVertical: 20 },
  dividerText: { color: 'rgba(199,125,255,0.4)', fontSize: 18, letterSpacing: 8 },
  noteContainer: {
    backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 14, padding: 20,
    borderLeftWidth: 3, borderLeftColor: '#e8a0bf',
  },
  noteLabel: {
    fontSize: 10, fontWeight: '700', letterSpacing: 2,
    color: '#c77dff', marginBottom: 10,
  },
  noteText: { fontSize: 15, lineHeight: 26, color: '#3a2a2a' },
});
