import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
  ActivityIndicator, Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { comidasService, getImageUrl } from '../../src/services/api';
import { COLORS, FONTS } from '../../src/styles/theme';

const InfoRow = ({ icon, label, value }) => (
  <View style={styles.infoRow}>
    <View style={styles.infoIconContainer}>
      <Ionicons name={icon} size={18} color={COLORS.primary} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

const RatingBar = ({ nota }) => {
  const percent = (nota / 10) * 100;
  return (
    <View style={styles.ratingContainer}>
      <Text style={styles.ratingNumber}>{nota.toFixed(1)}</Text>
      <View style={styles.ratingBarBg}>
        <View style={[styles.ratingBarFill, { width: `${percent}%` }]} />
      </View>
      <Text style={styles.ratingLabel}>/10</Text>
    </View>
  );
};

export default function DetalheScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [comida, setComida] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    comidasService.buscarPorId(id)
      .then((res) => setComida(res.data.dados))
      .catch(() => Alert.alert('Erro', 'Não foi possível carregar os detalhes.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = () => {
    Alert.alert(
      'Confirmar exclusão',
      `Deseja excluir "${comida.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await comidasService.deletar(id);
              router.back();
            } catch {
              Alert.alert('Erro', 'Não foi possível excluir.');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!comida) return null;

  const imageUrl = getImageUrl(comida.foto);
  const dataFormatada = new Date(comida.criadoEm).toLocaleDateString('pt-BR');

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Imagem hero */}
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.heroImage} />
      ) : (
        <View style={styles.heroPlaceholder}>
          <Text style={styles.heroEmoji}>🍽️</Text>
        </View>
      )}

      {/* Badge tipo */}
      <View style={[styles.tipoBadge, { backgroundColor: comida.tipo === 'doce' ? COLORS.doce : COLORS.salgado }]}>
        <Text style={styles.tipoBadgeText}>
          {comida.tipo === 'doce' ? '🍬 Doce' : '🧂 Salgado'}
        </Text>
      </View>

      <View style={styles.content}>
        {/* Título e ações */}
        <View style={styles.header}>
          <Text style={styles.nome}>{comida.nome}</Text>
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#EBF5FB' }]}
              onPress={() => router.push({ pathname: '/form', params: { id: comida.id } })}
            >
              <Ionicons name="pencil" size={18} color={COLORS.salgado} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#FDEDEC' }]}
              onPress={handleDelete}
            >
              <Ionicons name="trash" size={18} color={COLORS.error} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Nota */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Avaliação</Text>
          <RatingBar nota={comida.nota} />
        </View>

        {/* Descrição */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sobre</Text>
          <Text style={styles.descricao}>{comida.descricao}</Text>
        </View>

        {/* Informações */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Origem</Text>
          <View style={styles.infoCard}>
            <InfoRow icon="map-outline" label="Região" value={comida.regiao} />
            <View style={styles.divider} />
            <InfoRow icon="location-outline" label="Estado" value={comida.estado} />
            <View style={styles.divider} />
            <InfoRow icon="calendar-outline" label="Cadastrado em" value={dataFormatada} />
          </View>
        </View>

        {/* Ingredientes */}
        {comida.ingredientes?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Ingredientes ({comida.ingredientes.length})
            </Text>
            <View style={styles.ingredientesList}>
              {comida.ingredientes.map((ing, i) => (
                <View key={i} style={styles.ingredienteTag}>
                  <Ionicons name="checkmark-circle" size={14} color={COLORS.secondary} />
                  <Text style={styles.ingredienteText}>{ing}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  heroImage: { width: '100%', height: 260, resizeMode: 'cover' },
  heroPlaceholder: {
    width: '100%', height: 200,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center', alignItems: 'center',
  },
  heroEmoji: { fontSize: 64 },

  tipoBadge: {
    alignSelf: 'flex-start', marginLeft: 20, marginTop: -14,
    paddingHorizontal: 16, paddingVertical: 6,
    borderRadius: 20, elevation: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2, shadowRadius: 4,
  },
  tipoBadgeText: { color: '#fff', ...FONTS.semiBold, fontSize: 13 },

  content: { padding: 20 },

  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20, marginTop: 10 },
  nome: { fontSize: 26, color: COLORS.text, ...FONTS.bold, flex: 1, marginRight: 12 },
  actions: { flexDirection: 'row', gap: 10 },
  actionBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },

  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 12, color: COLORS.textMuted, ...FONTS.bold, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 },

  ratingContainer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ratingNumber: { fontSize: 32, color: COLORS.primary, ...FONTS.bold },
  ratingBarBg: { flex: 1, height: 10, backgroundColor: COLORS.border, borderRadius: 5, overflow: 'hidden' },
  ratingBarFill: { height: '100%', backgroundColor: COLORS.star, borderRadius: 5 },
  ratingLabel: { fontSize: 14, color: COLORS.textMuted },

  descricao: { fontSize: 15, color: COLORS.textSecondary, lineHeight: 24 },

  infoCard: {
    backgroundColor: COLORS.surface, borderRadius: 16,
    borderWidth: 1, borderColor: COLORS.border,
    overflow: 'hidden',
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  infoIconContainer: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#FEE2E2', justifyContent: 'center', alignItems: 'center',
  },
  infoLabel: { fontSize: 11, color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue: { fontSize: 15, color: COLORS.text, ...FONTS.semiBold, marginTop: 1 },
  divider: { height: 1, backgroundColor: COLORS.border },

  ingredientesList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ingredienteTag: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.surface, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1, borderColor: COLORS.border,
  },
  ingredienteText: { fontSize: 13, color: COLORS.text },
});
