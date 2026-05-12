/**
 * MirrorScreen - Tela do Espelho com Câmera Frontal
 * Permite tirar selfies e salvar na galeria
 */

import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  Animated,
} from 'react-native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import RNFS from 'react-native-fs';
import LinearGradient from 'react-native-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function MirrorScreen({ navigation }) {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('front');
  const camera = useRef(null);
  const [flash, setFlash] = useState('off');
  const [photoTaken, setPhotoTaken] = useState(false);
  const [lastPhotoPath, setLastPhotoPath] = useState(null);
  const flashAnim = useRef(new Animated.Value(0)).current;

  const handleRequestPermission = async () => {
    const result = await requestPermission();
    if (!result) {
      Alert.alert(
        'Permissão necessária',
        'Por favor, permita acesso à câmera nas configurações do seu celular.',
        [{ text: 'OK' }]
      );
    }
  };

  const takeSelfie = async () => {
    if (!camera.current) return;

    try {
      // Flash animation effect
      Animated.sequence([
        Animated.timing(flashAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
        Animated.timing(flashAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();

      const photo = await camera.current.takePhoto({
        flash: flash,
        qualityPrioritization: 'quality',
      });

      // Save to Pictures/MirrorDiary folder
      const destDir = `${RNFS.PicturesDirectoryPath}/MirrorDiary`;
      await RNFS.mkdir(destDir);

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const destPath = `${destDir}/selfie_${timestamp}.jpg`;

      await RNFS.copyFile(photo.path, destPath);

      // Also add to gallery via MediaStore (Android)
      await RNFS.scanFile(destPath);

      setLastPhotoPath(destPath);
      setPhotoTaken(true);

      Alert.alert(
        '✨ Selfie salva!',
        'Sua foto foi salva na galeria em MirrorDiary. Deseja criar uma página de diário com ela?',
        [
          {
            text: 'Criar página',
            onPress: () =>
              navigation.navigate('NewEntry', { photoPath: destPath }),
          },
          { text: 'Apenas salvar', style: 'cancel' },
        ]
      );
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar a foto. Tente novamente.');
      console.error('Erro ao tirar foto:', error);
    }
  };

  if (!hasPermission) {
    return (
      <LinearGradient colors={['#1a0a2e', '#2d1b4e']} style={styles.permissionContainer}>
        <Text style={styles.permissionIcon}>📷</Text>
        <Text style={styles.permissionTitle}>Acesso à câmera</Text>
        <Text style={styles.permissionText}>
          Para usar o espelho, precisamos de acesso à câmera do seu celular.
        </Text>
        <TouchableOpacity style={styles.permissionButton} onPress={handleRequestPermission}>
          <LinearGradient colors={['#e8a0bf', '#c77dff']} style={styles.permButton}>
            <Text style={styles.permButtonText}>Permitir câmera</Text>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backLink}>
          <Text style={styles.backLinkText}>← Voltar</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  if (!device) {
    return (
      <LinearGradient colors={['#1a0a2e', '#2d1b4e']} style={styles.permissionContainer}>
        <Text style={styles.permissionText}>Câmera frontal não encontrada.</Text>
      </LinearGradient>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera */}
      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        photo={true}
      />

      {/* Flash overlay */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          styles.flashOverlay,
          { opacity: flashAnim },
        ]}
        pointerEvents="none"
      />

      {/* Top bar */}
      <LinearGradient
        colors={['rgba(26,10,46,0.9)', 'transparent']}
        style={styles.topBar}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>🪞 Espelho</Text>
        <TouchableOpacity
          onPress={() => setFlash(flash === 'off' ? 'on' : 'off')}
          style={styles.flashButton}
        >
          <Text style={styles.flashIcon}>{flash === 'off' ? '🔦' : '⚡'}</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Decorative mirror frame */}
      <View style={styles.mirrorFrame} pointerEvents="none">
        <View style={styles.frameCornerTL} />
        <View style={styles.frameCornerTR} />
        <View style={styles.frameCornerBL} />
        <View style={styles.frameCornerBR} />
      </View>

      {/* Bottom controls */}
      <LinearGradient
        colors={['transparent', 'rgba(26,10,46,0.95)']}
        style={styles.bottomBar}
      >
        <Text style={styles.tipText}>Você é linda! ✨</Text>

        {/* Shutter button */}
        <TouchableOpacity onPress={takeSelfie} style={styles.shutterOuter} activeOpacity={0.8}>
          <LinearGradient
            colors={['#f4c2c2', '#e8a0bf', '#c77dff']}
            style={styles.shutterButton}
          >
            <View style={styles.shutterInner} />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Diary')}
          style={styles.galleryButton}
        >
          <Text style={styles.galleryIcon}>📖</Text>
          <Text style={styles.galleryText}>Diário</Text>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  permissionIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  permissionTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#f4c2c2',
    marginBottom: 12,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 16,
    color: 'rgba(244,194,194,0.7)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  permissionButton: {
    borderRadius: 16,
    overflow: 'hidden',
    width: '80%',
  },
  permButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  permButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  backLink: {
    marginTop: 20,
  },
  backLinkText: {
    color: 'rgba(244,194,194,0.6)',
    fontSize: 16,
  },
  flashOverlay: {
    backgroundColor: '#fff',
    zIndex: 99,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 22,
  },
  topTitle: {
    color: '#f4c2c2',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 1,
  },
  flashButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flashIcon: {
    fontSize: 22,
  },
  mirrorFrame: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    bottom: 160,
    zIndex: 5,
  },
  frameCornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 40,
    height: 40,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: 'rgba(244, 194, 194, 0.5)',
    borderTopLeftRadius: 8,
  },
  frameCornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 40,
    height: 40,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: 'rgba(244, 194, 194, 0.5)',
    borderTopRightRadius: 8,
  },
  frameCornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: 'rgba(244, 194, 194, 0.5)',
    borderBottomLeftRadius: 8,
  },
  frameCornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: 'rgba(244, 194, 194, 0.5)',
    borderBottomRightRadius: 8,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 40,
    paddingTop: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    zIndex: 10,
  },
  tipText: {
    color: 'rgba(244,194,194,0.8)',
    fontSize: 13,
    fontStyle: 'italic',
    width: 70,
    textAlign: 'center',
  },
  shutterOuter: {
    borderRadius: 50,
    padding: 4,
    shadowColor: '#c77dff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 10,
  },
  shutterButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  galleryButton: {
    width: 70,
    alignItems: 'center',
  },
  galleryIcon: {
    fontSize: 26,
  },
  galleryText: {
    color: 'rgba(244,194,194,0.8)',
    fontSize: 12,
    marginTop: 4,
  },
});
