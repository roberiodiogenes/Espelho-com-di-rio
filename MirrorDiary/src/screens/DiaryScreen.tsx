/**
 * DiaryScreen - Lista de todas as páginas do diário
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  Alert,
  TextInput,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const { width } = Dimensions.get('window');

export default function DiaryScreen({ navigation }) {
  const [entries, setEntries] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [])
  );

  const loadEntries = async () => {
    try {
      const data = await AsyncStorage.getItem('diary_entries');
      const parsed = data ? JSON.parse(data) : [];
      setEntries(parsed);
    } catch (e) {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteEntry = async (id) => {
    Alert.alert(
      'Excluir página',
      'Tem certeza que deseja excluir esta página do diário?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            const updated = entries.filter((e) => e.id !== id);
            setEntries(updated);
            await AsyncStorage.setItem('diary_entries', JSON.stringify(updated));
          },
        },
      ]
    );
  };

  const openEntry = (entry) => {
    if (entry.hasPassword) {
      // Prompt for password
      Alert.prompt(
        '🔒 Página protegida',
        'Digite a senha para abrir esta página:',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Abrir',
            onPress: (inputPassword) => {
              if (inputPassword === entry.password) {
                navigation.navigate('EntryDetail', { entry });
              } else {
                Alert.alert('Senha incorreta', 'A senha digitada está incorreta.');
              }
            },
          },
        ],
        'secure-text'
      );
    } else {
      navigation.navigate('EntryDetail', { entry });
    }
  };

  const filtered = entries.filter(
    (e) =>
      e.title?.toLowerCase().includes(search.toLowerCase()) ||
      e.note?.toLowerCase().includes(search.toLowerCase())
  );

  const renderEntry = ({ item }) => {
    const date = format(new Date(item.date), "dd 'de' MMM, yyyy", { locale: ptBR });

    return (
      <TouchableOpacity
        style={styles.entryCard}
        onPress={() => openEntry(item)}
        onLongPress={() => deleteEntry(item.id)}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.03)']}
          style={styles.entryCardGrad}
        >
          {/* Photo thumbnail */}
          {item.photo ? (
            <Image source={{ uri: item.photo }} style={styles.thumbnail} />
          ) : (
            <View style={styles.noPhotoThumb}>
              <Text style={styles.noPhotoIcon}>📷</Text>
            </View>
          )}

          {/* Entry info */}
          <View style={styles.entryInfo}>
            <View style={styles.entryTop}>
              <Text style={styles.entryMood}>{item.mood}</Text>
              <Text style={styles.entryDate}>{date}</Text>
              {item.hasPassword && <Text style={styles.lockIcon}>🔒</Text>}
            </View>
            <Text style={styles.entryTitle} numberOfLines={1}>
              {item.title || 'Sem título'}
            </Text>
            <Text style={styles.entryPreview} numberOfLines={2}>
              {item.hasPassword ? '• • • • • • • • •' : item.note || 'Sem nota'}
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  return (
    <LinearGradient colors={['#1a0a2e', '#2d1b4e', '#1a0a2e']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>📖 Meu Diário</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('NewEntry')}
          style={styles.addBtn}
        >
          <LinearGradient colors={['#e8a0bf', '#c77dff']} style={styles.addBtnGrad}>
            <Text style={styles.addBtnText}>+</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍  Buscar no diário..."
          placeholderTextColor="rgba(244,194,194,0.3)"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Stats bar */}
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          {entries.length} {entries.length === 1 ? 'página' : 'páginas'} · Segure para excluir
        </Text>
      </View>

      {/* Entries list */}
      {loading ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Carregando...</Text>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>{search ? '🔍' : '📖'}</Text>
          <Text style={styles.emptyTitle}>
            {search ? 'Nenhum resultado' : 'Diário vazio'}
          </Text>
          <Text style={styles.emptySubtext}>
            {search
              ? 'Tente buscar por outro termo'
              : 'Crie sua primeira página do diário!'}
          </Text>
          {!search && (
            <TouchableOpacity
              onPress={() => navigation.navigate('NewEntry')}
              style={styles.createFirstBtn}
            >
              <LinearGradient colors={['#e8a0bf', '#c77dff']} style={styles.createFirstBtnGrad}>
                <Text style={styles.createFirstBtnText}>✨ Criar primeira página</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderEntry}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center', alignItems: 'center',
  },
  backBtnText: { color: '#f4c2c2', fontSize: 20 },
  headerTitle: { color: '#f4c2c2', fontSize: 20, fontWeight: '700' },
  addBtn: { borderRadius: 20, overflow: 'hidden' },
  addBtnGrad: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  addBtnText: { color: '#fff', fontSize: 24, fontWeight: '300', lineHeight: 28 },
  searchContainer: { paddingHorizontal: 20, marginBottom: 12 },
  searchInput: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
    color: '#f4c2c2',
    fontSize: 15,
    borderWidth: 1,
    borderColor: 'rgba(199,125,255,0.2)',
  },
  statsBar: { paddingHorizontal: 24, marginBottom: 8 },
  statsText: { color: 'rgba(244,194,194,0.35)', fontSize: 12 },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  entryCard: {
    marginBottom: 14,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(199,125,255,0.15)',
  },
  entryCardGrad: { flexDirection: 'row', padding: 14, alignItems: 'center' },
  thumbnail: { width: 80, height: 80, borderRadius: 14, marginRight: 14 },
  noPhotoThumb: {
    width: 80, height: 80, borderRadius: 14,
    backgroundColor: 'rgba(199,125,255,0.1)',
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  noPhotoIcon: { fontSize: 30 },
  entryInfo: { flex: 1 },
  entryTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 6 },
  entryMood: { fontSize: 18 },
  entryDate: { fontSize: 12, color: 'rgba(244,194,194,0.5)', flex: 1 },
  lockIcon: { fontSize: 14 },
  entryTitle: { color: '#f4c2c2', fontSize: 16, fontWeight: '700', marginBottom: 4 },
  entryPreview: { color: 'rgba(244,194,194,0.5)', fontSize: 13, lineHeight: 19 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 20 },
  emptyTitle: { color: '#f4c2c2', fontSize: 22, fontWeight: '700', marginBottom: 8 },
  emptySubtext: { color: 'rgba(244,194,194,0.5)', fontSize: 15, textAlign: 'center' },
  createFirstBtn: { marginTop: 24, borderRadius: 16, overflow: 'hidden' },
  createFirstBtnGrad: { paddingVertical: 14, paddingHorizontal: 28 },
  createFirstBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
