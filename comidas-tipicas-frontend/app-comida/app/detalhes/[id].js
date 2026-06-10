import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView } from 'react-native';
import api from '../../src/services/api';

export default function DetalhesPrato() {
  const { id } = useLocalSearchParams(); // Pega o ID da URL
  const [prato, setPrato] = useState(null);

  useEffect(() => {
    async function carregarPrato() {
      try {
        const response = await api.get(`/comidas/${id}`);
        setPrato(response.data);
      } catch (error) {
        console.error(error);
      }
    }
    carregarPrato();
  }, [id]);

  if (!prato) return <Text>Carregando detalhes...</Text>;

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: prato.imagem }} style={styles.image} />
      <View style={styles.content}>
        <Text style={styles.title}>{prato.nome}</Text>
        <Text style={styles.regiao}>Origem: {prato.regiao}</Text>
        <Text style={styles.section}>Descrição / História</Text>
        <Text style={styles.texto}>{prato.descricao}</Text>
        
        <Text style={styles.section}>Ingredientes Principais</Text>
        {prato.ingredientes?.map((ing, index) => (
          <Text key={index} style={styles.texto}>• {ing}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  image: { width: '100%', height: 250 },
  content: { padding: 20 },
  title: { fontSize: 26, fontWeight: 'bold' },
  regiao: { fontSize: 16, color: '#FF6347', fontWeight: '600', marginVertical: 5 },
  section: { fontSize: 18, fontWeight: 'bold', marginTop: 20, marginBottom: 5 },
  texto: { fontSize: 16, color: '#444', lineHeight: 24 }
});