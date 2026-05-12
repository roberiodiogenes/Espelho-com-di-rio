/**
 * HomeScreen - Tela Principal do MirrorDiary
 * Design: Luxuoso, feminino, com gradientes rosê e dourado
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  ImageBackground,
  StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <LinearGradient
      colors={['#1a0a2e', '#2d1b4e', '#1a0a2e']}
      style={styles.container}
    >
      {/* Decorative circles */}
      <View style={styles.decorCircle1} />
      <View style={styles.decorCircle2} />
      <View style={styles.decorCircle3} />

      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Mirror Icon */}
        <Animated.View
          style={[styles.mirrorIcon, { transform: [{ scale: scaleAnim }] }]}
        >
          <LinearGradient
            colors={['#f4c2c2', '#e8a0bf', '#c77dff']}
            style={styles.mirrorGradient}
          >
            <Text style={styles.mirrorEmoji}>🪞</Text>
          </LinearGradient>
        </Animated.View>

        <Text style={styles.appName}>Mirror Diary</Text>
        <Text style={styles.tagline}>Seu espelho. Sua história. Sua essência.</Text>
      </Animated.View>

      {/* Main Buttons */}
      <Animated.View
        style={[
          styles.buttonsContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Mirror Button */}
        <TouchableOpacity
          style={styles.mainButton}
          onPress={() => navigation.navigate('Mirror')}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={['#e8a0bf', '#c77dff', '#9d4edd']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonIcon}>🪞</Text>
            <View style={styles.buttonTextContainer}>
              <Text style={styles.buttonTitle}>Espelho</Text>
              <Text style={styles.buttonSubtitle}>Tire sua selfie do dia</Text>
            </View>
            <Text style={styles.buttonArrow}>›</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Diary Button */}
        <TouchableOpacity
          style={styles.mainButton}
          onPress={() => navigation.navigate('Diary')}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={['#f4c2c2', '#ffb347', '#e8a0bf']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonIcon}>📖</Text>
            <View style={styles.buttonTextContainer}>
              <Text style={styles.buttonTitle}>Meu Diário</Text>
              <Text style={styles.buttonSubtitle}>Suas memórias & notas</Text>
            </View>
            <Text style={styles.buttonArrow}>›</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* New Entry Button */}
        <TouchableOpacity
          style={styles.mainButton}
          onPress={() => navigation.navigate('NewEntry')}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={['#b5ead7', '#c7f2a4', '#a0c4ff']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonIcon}>✨</Text>
            <View style={styles.buttonTextContainer}>
              <Text style={[styles.buttonTitle, { color: '#1a0a2e' }]}>
                Nova Página
              </Text>
              <Text style={[styles.buttonSubtitle, { color: '#2d1b4e' }]}>
                Foto + nota do dia
              </Text>
            </View>
            <Text style={[styles.buttonArrow, { color: '#1a0a2e' }]}>›</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Footer Quote */}
      <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
        <Text style={styles.quoteText}>
          "Cada dia é uma nova página da sua história" 🌸
        </Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: StatusBar.currentHeight || 44,
  },
  decorCircle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(199, 125, 255, 0.08)',
    top: -80,
    right: -80,
  },
  decorCircle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(232, 160, 191, 0.06)',
    bottom: 100,
    left: -60,
  },
  decorCircle3: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(244, 194, 194, 0.05)',
    top: height * 0.3,
    right: -30,
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 24,
  },
  mirrorIcon: {
    marginBottom: 20,
    shadowColor: '#c77dff',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  },
  mirrorGradient: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mirrorEmoji: {
    fontSize: 44,
  },
  appName: {
    fontSize: 38,
    fontWeight: '800',
    color: '#f4c2c2',
    letterSpacing: 2,
    fontFamily: 'serif',
    textShadowColor: 'rgba(199, 125, 255, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(244, 194, 194, 0.7)',
    marginTop: 8,
    letterSpacing: 0.5,
    fontStyle: 'italic',
  },
  buttonsContainer: {
    flex: 1,
    paddingHorizontal: 24,
    gap: 16,
  },
  mainButton: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 22,
    paddingHorizontal: 24,
  },
  buttonIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  buttonTextContainer: {
    flex: 1,
  },
  buttonTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },
  buttonSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  buttonArrow: {
    fontSize: 28,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '300',
  },
  footer: {
    paddingHorizontal: 32,
    paddingBottom: 32,
    alignItems: 'center',
  },
  quoteText: {
    fontSize: 13,
    color: 'rgba(244, 194, 194, 0.5)',
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 20,
  },
});
