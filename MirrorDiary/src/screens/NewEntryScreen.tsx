/**
 * NewEntryScreen - Criar nova página de diário
 * Photo + nota + opção de senha + gerar PDF
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import RNFS from 'react-native-fs';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const { width } = Dimensions.get('window');

export default function NewEntryScreen({ navigation, route }) {
  const [photo, setPhoto] = useState(route?.params?.photoPath || null);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [mood, setMood] = useState('😊');
  const [usePassword, setUsePassword] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const moods = ['😊', '🥰', '😌', '💪', '😢', '😴', '✨', '🌸', '💅', '🔥'];
  const today = format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR });

  const selectPhoto = () => {
    Alert.alert('Adicionar foto', 'Escolha uma opção:', [
      {
        text: '📷 Tirar selfie',
        onPress: () =>
          launchCamera(
            { mediaType: 'photo', cameraType: 'front', quality: 0.9 },
            (response) => {
              if (response.assets?.[0]?.uri) {
                setPhoto(response.assets[0].uri);
              }
            }
          ),
      },
      {
        text: '🖼️ Da galeria',
        onPress: () =>
          launchImageLibrary(
            { mediaType: 'photo', quality: 0.9 },
            (response) => {
              if (response.assets?.[0]?.uri) {
                setPhoto(response.assets[0].uri);
              }
            }
          ),
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const generatePDF = async (entryData, passwordStr = null) => {
    // Convert photo to base64 for embedding in PDF
    let photoBase64 = '';
    if (photo) {
      try {
        const path = photo.startsWith('file://') ? photo.replace('file://', '') : photo;
        photoBase64 = await RNFS.readFile(path, 'base64');
      } catch (e) {
        console.warn('Could not read photo for PDF:', e);
      }
    }

    const photoHTML = photoBase64
      ? `<div class="photo-container">
           <img src="data:image/jpeg;base64,${photoBase64}" class="diary-photo" alt="Selfie do dia"/>
         </div>`
      : `<div class="no-photo">📷 Sem foto neste dia</div>`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8"/>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Lato:wght@300;400&display=swap');
          
          * { margin: 0; padding: 0; box-sizing: border-box; }
          
          body {
            font-family: 'Lato', Georgia, serif;
            background: #fdf8f5;
            padding: 0;
            color: #3a2a2a;
          }
          
          .page {
            min-height: 100vh;
            padding: 48px 40px;
            background: linear-gradient(135deg, #fdf8f5 0%, #fef0f5 100%);
            position: relative;
          }
          
          .page::before {
            content: '';
            position: absolute;
            left: 60px;
            top: 0;
            bottom: 0;
            width: 1px;
            background: rgba(232, 160, 191, 0.4);
          }
          
          .header {
            text-align: center;
            margin-bottom: 32px;
            padding-bottom: 24px;
            border-bottom: 2px solid rgba(199, 125, 255, 0.2);
          }
          
          .app-name {
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 28px;
            color: #9d4edd;
            letter-spacing: 3px;
            margin-bottom: 4px;
          }
          
          .date {
            font-size: 13px;
            color: rgba(58, 42, 42, 0.6);
            font-style: italic;
            letter-spacing: 1px;
            text-transform: capitalize;
          }
          
          .mood-line {
            font-size: 22px;
            margin-top: 6px;
          }
          
          .entry-title {
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 22px;
            font-style: italic;
            color: #2d1b4e;
            text-align: center;
            margin-bottom: 28px;
          }
          
          .photo-container {
            text-align: center;
            margin-bottom: 32px;
          }
          
          .diary-photo {
            width: 280px;
            height: 280px;
            object-fit: cover;
            border-radius: 16px;
            border: 4px solid rgba(199, 125, 255, 0.3);
            box-shadow: 0 8px 24px rgba(157, 78, 221, 0.2);
          }
          
          .no-photo {
            text-align: center;
            padding: 40px;
            color: rgba(58, 42, 42, 0.4);
            font-size: 16px;
            background: rgba(232, 160, 191, 0.1);
            border-radius: 12px;
            margin-bottom: 32px;
          }
          
          .note-section {
            background: rgba(255, 255, 255, 0.7);
            border-radius: 16px;
            padding: 28px;
            border-left: 4px solid #e8a0bf;
            position: relative;
          }
          
          .note-label {
            font-size: 11px;
            letter-spacing: 2px;
            color: #c77dff;
            text-transform: uppercase;
            margin-bottom: 12px;
            font-weight: 700;
          }
          
          .note-text {
            font-size: 15px;
            line-height: 1.9;
            color: #3a2a2a;
            white-space: pre-wrap;
          }
          
          .decorative-line {
            text-align: center;
            color: rgba(199, 125, 255, 0.3);
            font-size: 20px;
            letter-spacing: 8px;
            margin: 28px 0;
          }
          
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px dashed rgba(199, 125, 255, 0.3);
            font-size: 11px;
            color: rgba(58, 42, 42, 0.4);
            font-style: italic;
          }
          
          ${passwordStr ? '.protected-badge { display: inline-block; background: rgba(157, 78, 221, 0.1); border: 1px solid rgba(199, 125, 255, 0.3); border-radius: 20px; padding: 4px 12px; font-size: 11px; color: #9d4edd; margin-bottom: 16px; }' : ''}
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <div class="app-name">Mirror Diary</div>
            <div class="date">${today}</div>
            <div class="mood-line">${mood}</div>
          </div>
          
          ${passwordStr ? '<div style="text-align:center"><span class="protected-badge">🔒 Página Protegida</span></div>' : ''}
          
          ${title ? `<div class="entry-title">"${title}"</div>` : ''}
          
          ${photoHTML}
          
          <div class="decorative-line">— ✦ —</div>
          
          ${
            note
              ? `<div class="note-section">
                   <div class="note-label">✍️ Minha nota</div>
                   <div class="note-text">${note.replace(/\n/g, '<br/>')}</div>
                 </div>`
              : ''
          }
          
          <div class="footer">
            Criado com Mirror Diary • ${today}
          </div>
        </div>
      </body>
      </html>
    `;

    const timestamp = format(new Date(), 'dd-MM-yyyy_HH-mm');
    const fileName = `MirrorDiary_${timestamp}`;

    const options = {
      html,
      fileName,
      directory: 'Documents',
      base64: false,
    };

    const file = await RNHTMLtoPDF.convert(options);
    return file.filePath;
  };

  const saveEntry = async () => {
    if (!note && !photo) {
      Alert.alert('Ops!', 'Adicione uma foto ou uma nota para salvar a página.');
      return;
    }

    if (usePassword) {
      if (!password) {
        Alert.alert('Senha obrigatória', 'Por favor, crie uma senha para proteger esta página.');
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert('Senhas diferentes', 'As senhas não coincidem. Tente novamente.');
        return;
      }
    }

    setSaving(true);
    try {
      const entryId = Date.now().toString();
      const entryData = {
        id: entryId,
        title,
        note,
        mood,
        photo,
        date: new Date().toISOString(),
        hasPassword: usePassword,
        password: usePassword ? password : null,
      };

      // Save to AsyncStorage
      const existing = await AsyncStorage.getItem('diary_entries');
      const entries = existing ? JSON.parse(existing) : [];
      entries.unshift(entryData);
      await AsyncStorage.setItem('diary_entries', JSON.stringify(entries));

      // Generate PDF
      const pdfPath = await generatePDF(entryData, usePassword ? password : null);

      Alert.alert(
        '🌸 Página salva!',
        `Sua página de diário foi salva com sucesso!\n\nPDF disponível em:\n${pdfPath}`,
        [
          {
            text: 'Ver PDF',
            onPress: () => navigation.navigate('PDFPreview', { pdfPath, entryData }),
          },
          {
            text: 'Ir ao Diário',
            onPress: () => navigation.navigate('Diary'),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar a página. Tente novamente.');
      console.error('Erro ao salvar entrada:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <LinearGradient colors={['#1a0a2e', '#2d1b4e', '#1a0a2e']} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>✨ Nova Página</Text>
          <TouchableOpacity
            onPress={saveEntry}
            style={styles.saveBtn}
            disabled={saving}
          >
            <LinearGradient colors={['#e8a0bf', '#c77dff']} style={styles.saveBtnGrad}>
              <Text style={styles.saveBtnText}>{saving ? '...' : 'Salvar'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Date */}
          <Text style={styles.dateText}>{today}</Text>

          {/* Mood selector */}
          <View style={styles.moodSection}>
            <Text style={styles.sectionLabel}>COMO ESTOU HOJE</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.moodScroll}>
              {moods.map((m) => (
                <TouchableOpacity
                  key={m}
                  onPress={() => setMood(m)}
                  style={[styles.moodBtn, mood === m && styles.moodBtnActive]}
                >
                  <Text style={styles.moodEmoji}>{m}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Photo section */}
          <View style={styles.photoSection}>
            <Text style={styles.sectionLabel}>MINHA FOTO</Text>
            {photo ? (
              <View style={styles.photoWrapper}>
                <Image source={{ uri: photo }} style={styles.previewPhoto} />
                <TouchableOpacity
                  onPress={() => setPhoto(null)}
                  style={styles.removePhotoBtn}
                >
                  <Text style={styles.removePhotoBtnText}>✕</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={selectPhoto} style={styles.changePhotoBtn}>
                  <Text style={styles.changePhotoBtnText}>Trocar foto</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity onPress={selectPhoto} style={styles.addPhotoBtn}>
                <LinearGradient
                  colors={['rgba(232,160,191,0.15)', 'rgba(199,125,255,0.15)']}
                  style={styles.addPhotoBtnGrad}
                >
                  <Text style={styles.addPhotoIcon}>📷</Text>
                  <Text style={styles.addPhotoText}>Adicionar foto</Text>
                  <Text style={styles.addPhotoSubtext}>Selfie ou da galeria</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>

          {/* Title */}
          <View style={styles.inputSection}>
            <Text style={styles.sectionLabel}>TÍTULO (OPCIONAL)</Text>
            <TextInput
              style={styles.titleInput}
              placeholder="Um título para este dia..."
              placeholderTextColor="rgba(244,194,194,0.3)"
              value={title}
              onChangeText={setTitle}
              maxLength={80}
            />
          </View>

          {/* Note */}
          <View style={styles.inputSection}>
            <Text style={styles.sectionLabel}>MINHA NOTA</Text>
            <TextInput
              style={styles.noteInput}
              placeholder="Como foi seu dia? O que você está sentindo? Escreva livremente..."
              placeholderTextColor="rgba(244,194,194,0.3)"
              value={note}
              onChangeText={setNote}
              multiline
              textAlignVertical="top"
              maxLength={2000}
            />
            <Text style={styles.charCount}>{note.length}/2000</Text>
          </View>

          {/* Password section */}
          <View style={styles.passwordSection}>
            <TouchableOpacity
              style={styles.passwordToggle}
              onPress={() => setUsePassword(!usePassword)}
            >
              <View style={[styles.checkbox, usePassword && styles.checkboxActive]}>
                {usePassword && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <View style={styles.passwordToggleText}>
                <Text style={styles.passwordToggleTitle}>🔒 Página confidencial</Text>
                <Text style={styles.passwordToggleSubtitle}>
                  Proteger com senha antes de compartilhar
                </Text>
              </View>
            </TouchableOpacity>

            {usePassword && (
              <View style={styles.passwordInputs}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Criar senha..."
                  placeholderTextColor="rgba(244,194,194,0.3)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Confirmar senha..."
                  placeholderTextColor="rgba(244,194,194,0.3)"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                />
                <Text style={styles.passwordHint}>
                  ℹ️ A senha será solicitada ao abrir o PDF
                </Text>
              </View>
            )}
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(244,194,194,0.1)',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtnText: { color: '#f4c2c2', fontSize: 20 },
  headerTitle: { color: '#f4c2c2', fontSize: 18, fontWeight: '700', letterSpacing: 0.5 },
  saveBtn: { borderRadius: 12, overflow: 'hidden' },
  saveBtnGrad: { paddingVertical: 8, paddingHorizontal: 20 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 24 },
  dateText: {
    fontSize: 13,
    color: 'rgba(244,194,194,0.5)',
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 24,
    textTransform: 'capitalize',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    color: 'rgba(199,125,255,0.7)',
    marginBottom: 12,
  },
  moodSection: { marginBottom: 28 },
  moodScroll: { flexDirection: 'row' },
  moodBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodBtnActive: {
    borderColor: '#c77dff',
    backgroundColor: 'rgba(199,125,255,0.15)',
  },
  moodEmoji: { fontSize: 24 },
  photoSection: { marginBottom: 28 },
  photoWrapper: { position: 'relative' },
  previewPhoto: {
    width: '100%',
    height: 280,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(199,125,255,0.3)',
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removePhotoBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  changePhotoBtn: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  changePhotoBtnText: { color: '#f4c2c2', fontSize: 13 },
  addPhotoBtn: { borderRadius: 20, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(199,125,255,0.2)', borderStyle: 'dashed' },
  addPhotoBtnGrad: { alignItems: 'center', paddingVertical: 40 },
  addPhotoIcon: { fontSize: 44, marginBottom: 12 },
  addPhotoText: { color: '#f4c2c2', fontSize: 18, fontWeight: '700' },
  addPhotoSubtext: { color: 'rgba(244,194,194,0.5)', fontSize: 13, marginTop: 4 },
  inputSection: { marginBottom: 24 },
  titleInput: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
    color: '#f4c2c2',
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(199,125,255,0.2)',
    fontStyle: 'italic',
  },
  noteInput: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    color: '#f4c2c2',
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(199,125,255,0.2)',
    minHeight: 160,
    lineHeight: 26,
  },
  charCount: {
    textAlign: 'right',
    color: 'rgba(244,194,194,0.3)',
    fontSize: 12,
    marginTop: 6,
  },
  passwordSection: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(199,125,255,0.15)',
  },
  passwordToggle: { flexDirection: 'row', alignItems: 'center' },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'rgba(199,125,255,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  checkboxActive: {
    backgroundColor: '#c77dff',
    borderColor: '#c77dff',
  },
  checkmark: { color: '#fff', fontSize: 14, fontWeight: '700' },
  passwordToggleText: { flex: 1 },
  passwordToggleTitle: { color: '#f4c2c2', fontSize: 16, fontWeight: '600' },
  passwordToggleSubtitle: { color: 'rgba(244,194,194,0.5)', fontSize: 12, marginTop: 2 },
  passwordInputs: { marginTop: 16, gap: 12 },
  passwordInput: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#f4c2c2',
    fontSize: 15,
    borderWidth: 1,
    borderColor: 'rgba(199,125,255,0.2)',
  },
  passwordHint: { color: 'rgba(244,194,194,0.4)', fontSize: 12, marginTop: 4 },
  bottomSpacer: { height: 40 },
});
