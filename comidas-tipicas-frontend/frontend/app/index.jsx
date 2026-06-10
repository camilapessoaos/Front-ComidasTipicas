import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, RefreshControl, TextInput, Image,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { comidasService, getImageUrl } from '../src/services/api';
import { COLORS, FONTS } from '../src/styles/theme';

const RatingStars = ({ nota }) => {
  const stars = Math.round(nota / 2);
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={i <= stars ? 'star' : 'star-outline'}
          size={12}
          color={COLORS.star}
        />
      ))}
    </View>
  );
};

const ComidaCard = ({ item, onPress, onDelete }) => {
  const imageUrl = getImageUrl(item.foto);
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.cardImageContainer}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.cardImage} />
        ) : (
          <View style={styles.cardImagePlaceholder}>
            <Text style={styles.cardImageEmoji}>🍽️</Text>
          </View>
        )}
        <View style={[styles.tipoBadge, { backgroundColor: item.tipo === 'doce' ? COLORS.doce : COLORS.salgado }]}>
          <Text style={styles.tipoBadgeText}>{item.tipo === 'doce' ? '🍬' : '🧂'} {item.tipo}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardNome} numberOfLines={1}>{item.nome}</Text>
        <View style={styles.cardLocal}>
          <Ionicons name="location-outline" size={13} color={COLORS.textMuted} />
          <Text style={styles.cardLocalText}>{item.estado} · {item.regiao}</Text>
        </View>
        <Text style={styles.cardDesc} numberOfLines={2}>{item.descricao}</Text>
        <View style={styles.cardFooter}>
          <RatingStars nota={item.nota} />
          <Text style={styles.cardNota}>{item.nota.toFixed(1)}</Text>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => onDelete(item.id, item.nome)}
          >
            <Ionicons name="trash-outline" size={16} color={COLORS.error} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function HomeScreen() {
  const router = useRouter();
  const [comidas, setComidas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busca, setBusca] = useState('');

  const carregarComidas = async () => {
    try {
      const res = await comidasService.listar();
      setComidas(res.data.dados);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível carregar as comidas. Verifique se o servidor está rodando.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      carregarComidas();
    }, [])
  );

  const handleDelete = (id, nome) => {
    Alert.alert(
      'Confirmar exclusão',
      `Deseja excluir "${nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await comidasService.deletar(id);
              setComidas((prev) => prev.filter((c) => c.id !== id));
            } catch {
              Alert.alert('Erro', 'Não foi possível excluir.');
            }
          },
        },
      ]
    );
  };

  const comidasFiltradas = comidas.filter((c) =>
    c.nome.toLowerCase().includes(busca.toLowerCase()) ||
    c.estado.toLowerCase().includes(busca.toLowerCase()) ||
    c.regiao.toLowerCase().includes(busca.toLowerCase())
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Carregando sabores...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Barra de busca */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color={COLORS.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nome, estado ou região..."
          placeholderTextColor={COLORS.textMuted}
          value={busca}
          onChangeText={setBusca}
        />
        {busca.length > 0 && (
          <TouchableOpacity onPress={() => setBusca('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Contador */}
      <Text style={styles.contador}>
        {comidasFiltradas.length} prato{comidasFiltradas.length !== 1 ? 's' : ''} encontrado{comidasFiltradas.length !== 1 ? 's' : ''}
      </Text>

      <FlatList
        data={comidasFiltradas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ComidaCard
            item={item}
            onPress={() => router.push(`/detalhe/${item.id}`)}
            onDelete={handleDelete}
          />
        )}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); carregarComidas(); }}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🍽️</Text>
            <Text style={styles.emptyTitle}>Nenhum prato encontrado</Text>
            <Text style={styles.emptySubtitle}>
              {busca ? 'Tente outra busca' : 'Toque no + para cadastrar uma comida típica'}
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/form')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: COLORS.textSecondary, fontSize: 15 },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    margin: 16,
    marginBottom: 8,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },

  contador: {
    marginHorizontal: 16,
    marginBottom: 8,
    fontSize: 12,
    color: COLORS.textMuted,
    ...FONTS.medium,
  },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    marginBottom: 14,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  cardImageContainer: { position: 'relative' },
  cardImage: { width: '100%', height: 160, resizeMode: 'cover' },
  cardImagePlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardImageEmoji: { fontSize: 40 },
  tipoBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  tipoBadgeText: { color: '#fff', fontSize: 11, ...FONTS.semiBold },

  cardBody: { padding: 14 },
  cardNome: { fontSize: 18, color: COLORS.text, ...FONTS.bold, marginBottom: 4 },
  cardLocal: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  cardLocalText: { fontSize: 12, color: COLORS.textMuted, marginLeft: 3 },
  cardDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18, marginBottom: 10 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardNota: { fontSize: 13, color: COLORS.star, ...FONTS.bold, flex: 1 },
  deleteBtn: { padding: 4 },

  empty: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 56, marginBottom: 12 },
  emptyTitle: { fontSize: 18, color: COLORS.text, ...FONTS.semiBold, marginBottom: 6 },
  emptySubtitle: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', paddingHorizontal: 32 },

  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
});
